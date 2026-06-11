from datetime import date

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import AnyAuthenticated, ControllerOnly, UploaderOrController
from app.database import get_db
from app.models import ArrivalStatus, User, Vehicle, VehicleStatus
from app.schemas import (
    DashboardStats,
    ExcelUploadResult,
    VehicleCreate,
    VehicleResponse,
    VehicleUpdate,
)
from app.services.excel_import import import_excel
from app.services.vehicle_logic import (
    activate_replacement_on_departure,
    enrich_vehicle,
)

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


def _to_response(vehicle: Vehicle) -> VehicleResponse:
    extra = enrich_vehicle(vehicle)
    return VehicleResponse(
        id=vehicle.id,
        vehicle_number=vehicle.vehicle_number,
        model=vehicle.model,
        vin=vehicle.vin,
        status=vehicle.status,
        invoice_date=vehicle.invoice_date,
        replacement_vehicle_number=vehicle.replacement_vehicle_number,
        expected_arrival_date=vehicle.expected_arrival_date,
        arrival_status=vehicle.arrival_status,
        is_active=vehicle.is_active,
        notes=vehicle.notes,
        created_at=vehicle.created_at,
        updated_at=vehicle.updated_at,
        **extra,
    )


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    db: Session = Depends(get_db),
    _: User = Depends(AnyAuthenticated),
):
    today = date.today()
    active = db.query(Vehicle).filter(Vehicle.is_active == True).all()  # noqa: E712

    for v in active:
        enrich_vehicle(v)

    leaving_today = sum(
        1
        for v in active
        if v.invoice_date == today
        or v.status in (VehicleStatus.LEAVING_SOON, VehicleStatus.FINAL_CALL)
    )
    expected_today = sum(
        1 for v in active if v.expected_arrival_date == today
    )
    delayed = sum(
        1
        for v in active
        if v.arrival_status == ArrivalStatus.DELAYED
        or v.status == VehicleStatus.DELAYED
    )
    available = sum(1 for v in active if v.status == VehicleStatus.AVAILABLE)

    return DashboardStats(
        total_in_showroom=len(active),
        leaving_today=leaving_today,
        expected_arrivals_today=expected_today,
        delayed_arrivals=delayed,
        available_display=available,
    )


@router.get("", response_model=list[VehicleResponse])
def list_vehicles(
    vehicle_number: str | None = None,
    model: str | None = None,
    status: VehicleStatus | None = None,
    invoice_date: date | None = None,
    expected_arrival_date: date | None = None,
    active_only: bool = Query(True),
    db: Session = Depends(get_db),
    _: User = Depends(AnyAuthenticated),
):
    query = db.query(Vehicle)
    if active_only:
        query = query.filter(Vehicle.is_active == True)  # noqa: E712
    if vehicle_number:
        query = query.filter(Vehicle.vehicle_number.ilike(f"%{vehicle_number}%"))
    if model:
        query = query.filter(Vehicle.model.ilike(f"%{model}%"))
    if status:
        query = query.filter(Vehicle.status == status)
    if invoice_date:
        query = query.filter(Vehicle.invoice_date == invoice_date)
    if expected_arrival_date:
        query = query.filter(Vehicle.expected_arrival_date == expected_arrival_date)

    vehicles = query.order_by(Vehicle.vehicle_number).all()
    return [_to_response(v) for v in vehicles]


@router.post("", response_model=VehicleResponse, status_code=status.HTTP_201_CREATED)
def create_vehicle(
    payload: VehicleCreate,
    db: Session = Depends(get_db),
    _: User = Depends(UploaderOrController),
):
    existing = (
        db.query(Vehicle)
        .filter(Vehicle.vehicle_number == payload.vehicle_number)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Vehicle number already exists")

    vehicle = Vehicle(**payload.model_dump(exclude_unset=True))
    if vehicle.status is None:
        vehicle.status = VehicleStatus.AVAILABLE
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return _to_response(vehicle)


@router.patch("/{vehicle_id}", response_model=VehicleResponse)
def update_vehicle(
    vehicle_id: int,
    payload: VehicleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(AnyAuthenticated),
):
    from app.models import UserRole

    vehicle = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    if current_user.role == UserRole.DATA_UPLOADER:
        allowed = {"invoice_date", "expected_arrival_date"}
        updates = payload.model_dump(exclude_unset=True)
        if not set(updates.keys()).issubset(allowed):
            raise HTTPException(
                status_code=403,
                detail="Data uploader can only update invoice and arrival dates",
            )

    if current_user.role not in (
        UserRole.DATA_UPLOADER,
        UserRole.SHOWROOM_CONTROLLER,
    ):
        raise HTTPException(status_code=403, detail="Read-only access")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(vehicle, key, value)

    if payload.replacement_vehicle_number:
        replacement = (
            db.query(Vehicle)
            .filter(Vehicle.vehicle_number == payload.replacement_vehicle_number)
            .first()
        )
        if replacement:
            vehicle.replacement_vehicle_id = replacement.id

    enrich_vehicle(vehicle)
    if vehicle.status == VehicleStatus.DELIVERED:
        vehicle.is_active = False
        activate_replacement_on_departure(db, vehicle)

    db.commit()
    db.refresh(vehicle)
    return _to_response(vehicle)


@router.post("/upload", response_model=ExcelUploadResult)
async def upload_excel(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: User = Depends(UploaderOrController),
):
    if not file.filename or not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(status_code=400, detail="Only Excel files (.xlsx) are supported")

    content = await file.read()
    imported, updated, errors = import_excel(db, content)
    return ExcelUploadResult(imported=imported, updated=updated, errors=errors)
