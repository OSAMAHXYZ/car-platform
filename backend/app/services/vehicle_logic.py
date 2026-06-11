from datetime import date, datetime, timedelta

from app.models import ArrivalStatus, Vehicle, VehicleStatus


def compute_departure_at(invoice_date: date | None) -> datetime | None:
    if invoice_date is None:
        return None
    return datetime.combine(invoice_date, datetime.min.time()) + timedelta(hours=24)


def compute_time_remaining_seconds(departure_at: datetime | None) -> int | None:
    if departure_at is None:
        return None
    remaining = (departure_at - datetime.now()).total_seconds()
    return max(0, int(remaining))


def compute_row_color(status: VehicleStatus, time_remaining: int | None) -> str:
    if status == VehicleStatus.FINAL_CALL:
        return "red"
    if status in (VehicleStatus.LEAVING_SOON, VehicleStatus.INVOICE_CREATED):
        if time_remaining is not None and time_remaining <= 3600:
            return "red"
        if time_remaining is not None and time_remaining <= 6 * 3600:
            return "orange"
        return "yellow"
    if status == VehicleStatus.AVAILABLE:
        return "green"
    if status == VehicleStatus.DELAYED:
        return "red"
    if status == VehicleStatus.RESERVED:
        return "blue"
    return "default"


def auto_update_vehicle_status(vehicle: Vehicle) -> VehicleStatus:
    today = date.today()
    departure_at = compute_departure_at(vehicle.invoice_date)

    if vehicle.status == VehicleStatus.DELIVERED:
        return vehicle.status

    if vehicle.invoice_date:
        if vehicle.invoice_date == today or (
            departure_at and departure_at.date() >= today and vehicle.invoice_date <= today
        ):
            remaining = compute_time_remaining_seconds(departure_at)
            if remaining is not None and remaining <= 3600:
                return VehicleStatus.FINAL_CALL
            if remaining is not None and remaining <= 24 * 3600:
                return VehicleStatus.LEAVING_SOON
            return VehicleStatus.INVOICE_CREATED

    if (
        vehicle.expected_arrival_date
        and vehicle.expected_arrival_date <= today
        and vehicle.arrival_status == ArrivalStatus.DELAYED
    ):
        return VehicleStatus.DELAYED

    if vehicle.replacement_vehicle_number and vehicle.arrival_status in (
        ArrivalStatus.SCHEDULED,
        ArrivalStatus.IN_TRANSIT,
    ):
        return VehicleStatus.REPLACEMENT_ARRIVING

    if vehicle.status not in (
        VehicleStatus.RESERVED,
        VehicleStatus.DELIVERED,
        VehicleStatus.DELAYED,
    ):
        return VehicleStatus.AVAILABLE

    return vehicle.status


def enrich_vehicle(vehicle: Vehicle) -> dict:
    departure_at = compute_departure_at(vehicle.invoice_date)
    time_remaining = compute_time_remaining_seconds(departure_at)
    computed_status = auto_update_vehicle_status(vehicle)
    if vehicle.status not in (VehicleStatus.DELIVERED, VehicleStatus.RESERVED):
        vehicle.status = computed_status

    return {
        "time_remaining_seconds": time_remaining,
        "departure_at": departure_at,
        "row_color": compute_row_color(vehicle.status, time_remaining),
    }


def activate_replacement_on_departure(db, vehicle: Vehicle) -> None:
    if vehicle.status != VehicleStatus.DELIVERED:
        return
    if not vehicle.replacement_vehicle_id:
        return

    replacement = db.query(Vehicle).filter(Vehicle.id == vehicle.replacement_vehicle_id).first()
    if replacement:
        replacement.is_active = True
        replacement.status = VehicleStatus.AVAILABLE
        if replacement.arrival_status:
            replacement.arrival_status = ArrivalStatus.ARRIVED
