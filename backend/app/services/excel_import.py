from datetime import datetime
from io import BytesIO

from openpyxl import load_workbook
from sqlalchemy.orm import Session

from app.models import ArrivalStatus, Vehicle, VehicleStatus

COLUMN_MAP = {
    "vehicle number": "vehicle_number",
    "vehicle_number": "vehicle_number",
    "model": "model",
    "vin": "vin",
    "invoice date": "invoice_date",
    "invoice_date": "invoice_date",
    "replacement vehicle": "replacement_vehicle_number",
    "replacement_vehicle": "replacement_vehicle_number",
    "replacement vehicle number": "replacement_vehicle_number",
    "expected arrival": "expected_arrival_date",
    "expected_arrival": "expected_arrival_date",
    "expected arrival date": "expected_arrival_date",
    "status": "status",
    "arrival status": "arrival_status",
    "arrival_status": "arrival_status",
}


def _parse_date(value) -> datetime.date | None:
    if value is None or value == "":
        return None
    if isinstance(value, datetime):
        return value.date()
    if hasattr(value, "date"):
        return value.date()
    for fmt in ("%Y-%m-%d", "%m/%d/%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(str(value).strip(), fmt).date()
        except ValueError:
            continue
    return None


def _parse_status(value) -> VehicleStatus | None:
    if not value:
        return None
    text = str(value).strip()
    for status in VehicleStatus:
        if status.value.lower() == text.lower():
            return status
    return None


def _parse_arrival_status(value) -> ArrivalStatus | None:
    if not value:
        return None
    text = str(value).strip()
    for status in ArrivalStatus:
        if status.value.lower() == text.lower():
            return status
    return None


def import_excel(db: Session, file_bytes: bytes) -> tuple[int, int, list[str]]:
    wb = load_workbook(BytesIO(file_bytes), read_only=True, data_only=True)
    ws = wb.active
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return 0, 0, ["Empty spreadsheet"]

    headers = [str(h).strip().lower() if h else "" for h in rows[0]]
    field_indices: dict[str, int] = {}
    for idx, header in enumerate(headers):
        if header in COLUMN_MAP:
            field_indices[COLUMN_MAP[header]] = idx

    if "vehicle_number" not in field_indices or "model" not in field_indices:
        return 0, 0, ["Required columns missing: Vehicle Number, Model"]

    imported = 0
    updated = 0
    errors: list[str] = []

    for row_num, row in enumerate(rows[1:], start=2):
        if not row or all(cell is None or str(cell).strip() == "" for cell in row):
            continue

        def get_field(name: str):
            idx = field_indices.get(name)
            if idx is None or idx >= len(row):
                return None
            return row[idx]

        vehicle_number = str(get_field("vehicle_number") or "").strip()
        model = str(get_field("model") or "").strip()

        if not vehicle_number or not model:
            errors.append(f"Row {row_num}: Vehicle Number and Model are required")
            continue

        existing = (
            db.query(Vehicle).filter(Vehicle.vehicle_number == vehicle_number).first()
        )

        data = {
            "vehicle_number": vehicle_number,
            "model": model,
            "vin": str(get_field("vin") or "").strip() or None,
            "invoice_date": _parse_date(get_field("invoice_date")),
            "replacement_vehicle_number": str(
                get_field("replacement_vehicle_number") or ""
            ).strip()
            or None,
            "expected_arrival_date": _parse_date(get_field("expected_arrival_date")),
        }

        status = _parse_status(get_field("status"))
        if status:
            data["status"] = status

        arrival = _parse_arrival_status(get_field("arrival_status"))
        if arrival:
            data["arrival_status"] = arrival

        try:
            if existing:
                for key, value in data.items():
                    setattr(existing, key, value)
                updated += 1
            else:
                vehicle = Vehicle(**data)
                if "status" not in data:
                    vehicle.status = VehicleStatus.AVAILABLE
                db.add(vehicle)
                imported += 1
        except Exception as exc:
            errors.append(f"Row {row_num}: {exc}")

    db.commit()
    _link_replacements(db)
    return imported, updated, errors


def _link_replacements(db: Session) -> None:
    vehicles = db.query(Vehicle).all()
    by_number = {v.vehicle_number: v for v in vehicles}
    for vehicle in vehicles:
        if vehicle.replacement_vehicle_number:
            replacement = by_number.get(vehicle.replacement_vehicle_number)
            if replacement:
                vehicle.replacement_vehicle_id = replacement.id
                if not replacement.is_active and vehicle.status != VehicleStatus.DELIVERED:
                    replacement.is_active = False
    db.commit()
