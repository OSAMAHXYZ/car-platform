import enum
from datetime import date, datetime

from sqlalchemy import Date, DateTime, Enum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class UserRole(str, enum.Enum):
    DATA_UPLOADER = "data_uploader"
    SHOWROOM_CONTROLLER = "showroom_controller"
    DASHBOARD_USER = "dashboard_user"


class VehicleStatus(str, enum.Enum):
    AVAILABLE = "Available"
    RESERVED = "Reserved"
    INVOICE_CREATED = "Invoice Created"
    LEAVING_SOON = "Leaving Soon"
    DELIVERED = "Delivered"
    REPLACEMENT_ARRIVING = "Replacement Arriving"
    DELAYED = "Delayed"
    FINAL_CALL = "Final Call"


class ArrivalStatus(str, enum.Enum):
    SCHEDULED = "Scheduled"
    IN_TRANSIT = "In Transit"
    ARRIVED = "Arrived"
    DELAYED = "Delayed"
    CANCELLED = "Cancelled"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.DASHBOARD_USER)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Vehicle(Base):
    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    vehicle_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    model: Mapped[str] = mapped_column(String(200))
    vin: Mapped[str | None] = mapped_column(String(17), nullable=True)
    status: Mapped[VehicleStatus] = mapped_column(
        Enum(VehicleStatus), default=VehicleStatus.AVAILABLE
    )
    invoice_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    replacement_vehicle_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    expected_arrival_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    arrival_status: Mapped[ArrivalStatus | None] = mapped_column(
        Enum(ArrivalStatus), nullable=True
    )
    is_active: Mapped[bool] = mapped_column(default=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    replacement_vehicle_id: Mapped[int | None] = mapped_column(
        ForeignKey("vehicles.id"), nullable=True
    )
    replacement_vehicle: Mapped["Vehicle | None"] = relationship(
        "Vehicle", remote_side="Vehicle.id", foreign_keys=[replacement_vehicle_id]
    )
