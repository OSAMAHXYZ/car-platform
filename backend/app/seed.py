from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.auth import hash_password
from app.models import ArrivalStatus, User, UserRole, Vehicle, VehicleStatus


def seed_database(db: Session) -> None:
    if db.query(User).count() == 0:
        users = [
            User(
                username="uploader",
                email="uploader@showroom.local",
                hashed_password=hash_password("uploader123"),
                role=UserRole.DATA_UPLOADER,
            ),
            User(
                username="controller",
                email="controller@showroom.local",
                hashed_password=hash_password("controller123"),
                role=UserRole.SHOWROOM_CONTROLLER,
            ),
            User(
                username="dashboard",
                email="dashboard@showroom.local",
                hashed_password=hash_password("dashboard123"),
                role=UserRole.DASHBOARD_USER,
            ),
        ]
        db.add_all(users)
        db.commit()

    if db.query(Vehicle).count() == 0:
        today = date.today()
        vehicles = [
            Vehicle(
                vehicle_number="SH-1001",
                model="Toyota Camry LE",
                vin="1HGBH41JXMN109186",
                status=VehicleStatus.AVAILABLE,
            ),
            Vehicle(
                vehicle_number="SH-1002",
                model="Honda Accord Sport",
                vin="2HGFC2F59MH501234",
                status=VehicleStatus.RESERVED,
            ),
            Vehicle(
                vehicle_number="SH-1003",
                model="Ford F-150 XLT",
                vin="1FTEW1EP5MFA12345",
                status=VehicleStatus.INVOICE_CREATED,
                invoice_date=today,
                replacement_vehicle_number="SH-2001",
                expected_arrival_date=today + timedelta(days=3),
                arrival_status=ArrivalStatus.IN_TRANSIT,
            ),
            Vehicle(
                vehicle_number="SH-1004",
                model="Chevrolet Silverado LT",
                status=VehicleStatus.LEAVING_SOON,
                invoice_date=today - timedelta(days=1),
            ),
            Vehicle(
                vehicle_number="SH-2001",
                model="Ford F-150 Lariat",
                status=VehicleStatus.REPLACEMENT_ARRIVING,
                expected_arrival_date=today + timedelta(days=3),
                arrival_status=ArrivalStatus.IN_TRANSIT,
                is_active=False,
            ),
            Vehicle(
                vehicle_number="SH-2002",
                model="Nissan Altima SV",
                status=VehicleStatus.DELAYED,
                expected_arrival_date=today - timedelta(days=2),
                arrival_status=ArrivalStatus.DELAYED,
                is_active=False,
            ),
        ]
        db.add_all(vehicles)
        db.commit()

        outgoing = db.query(Vehicle).filter(Vehicle.vehicle_number == "SH-1003").first()
        incoming = db.query(Vehicle).filter(Vehicle.vehicle_number == "SH-2001").first()
        if outgoing and incoming:
            outgoing.replacement_vehicle_id = incoming.id
            db.commit()
