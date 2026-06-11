from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models import ArrivalStatus, UserRole, VehicleStatus


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserLogin(BaseModel):
    username: str
    password: str


class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: UserRole = UserRole.DASHBOARD_USER


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: str
    role: UserRole
    is_active: bool


class VehicleBase(BaseModel):
    vehicle_number: str
    model: str
    vin: str | None = None
    status: VehicleStatus | None = None
    invoice_date: date | None = None
    replacement_vehicle_number: str | None = None
    expected_arrival_date: date | None = None
    arrival_status: ArrivalStatus | None = None
    notes: str | None = None


class VehicleCreate(VehicleBase):
    pass


class VehicleUpdate(BaseModel):
    vehicle_number: str | None = None
    model: str | None = None
    vin: str | None = None
    status: VehicleStatus | None = None
    invoice_date: date | None = None
    replacement_vehicle_number: str | None = None
    expected_arrival_date: date | None = None
    arrival_status: ArrivalStatus | None = None
    notes: str | None = None
    is_active: bool | None = None


class VehicleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    vehicle_number: str
    model: str
    vin: str | None
    status: VehicleStatus
    invoice_date: date | None
    replacement_vehicle_number: str | None
    expected_arrival_date: date | None
    arrival_status: ArrivalStatus | None
    is_active: bool
    notes: str | None
    time_remaining_seconds: int | None = None
    departure_at: datetime | None = None
    row_color: str = "green"
    created_at: datetime
    updated_at: datetime


class DashboardStats(BaseModel):
    total_in_showroom: int
    leaving_today: int
    expected_arrivals_today: int
    delayed_arrivals: int
    available_display: int


class VehicleFilters(BaseModel):
    vehicle_number: str | None = None
    model: str | None = None
    status: VehicleStatus | None = None
    invoice_date: date | None = None
    expected_arrival_date: date | None = None


class ExcelUploadResult(BaseModel):
    imported: int
    updated: int
    errors: list[str] = Field(default_factory=list)
