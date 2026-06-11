"""Generate sample Excel template for vehicle upload."""
from datetime import date, timedelta
from pathlib import Path

from openpyxl import Workbook

OUTPUT = Path(__file__).resolve().parent.parent / "frontend" / "public" / "sample-vehicles.xlsx"

def main():
    wb = Workbook()
    ws = wb.active
    ws.title = "Vehicles"
    headers = [
        "Vehicle Number",
        "Model",
        "VIN",
        "Invoice Date",
        "Replacement Vehicle",
        "Expected Arrival",
        "Status",
        "Arrival Status",
    ]
    ws.append(headers)

    today = date.today()
    rows = [
        ["SH-3001", "BMW 330i", "WBA8E9G50LNT12345", None, None, None, "Available", None],
        ["SH-3002", "Audi A4 Premium", "WAUENAF45LN012345", today.isoformat(), "SH-4001", (today + timedelta(days=5)).isoformat(), "Invoice Created", "Scheduled"],
        ["SH-4001", "Audi A4 Prestige", "WAUENAF46LN012346", None, None, (today + timedelta(days=5)).isoformat(), "Replacement Arriving", "In Transit"],
    ]
    for row in rows:
        ws.append(row)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUTPUT)
    print(f"Saved {OUTPUT}")


if __name__ == "__main__":
    main()
