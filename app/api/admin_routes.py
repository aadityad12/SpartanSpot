"""Small administrator endpoints used by the final classroom demo."""

from io import BytesIO

from fastapi import APIRouter, Query
from fastapi.responses import Response
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.config import DATABASE_PATH
from app.database.database import ParkingDatabase


router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/plates/{plate}")
def search_plate(plate: str):
    """Search a plate's registered owner, permit, and camera events."""
    database = ParkingDatabase(DATABASE_PATH)
    try:
        return database.find_plate(plate)
    finally:
        database.close()


@router.get("/reports/occupancy.pdf")
def occupancy_report(limit: int = Query(default=100, ge=1, le=1000)):
    """Download a simple PDF made from real local SQLite records."""
    database = ParkingDatabase(DATABASE_PATH)
    try:
        data = database.report_data()
    finally:
        database.close()

    output = BytesIO()
    document = SimpleDocTemplate(
        output, pagesize=letter, rightMargin=0.5 * inch,
        leftMargin=0.5 * inch, topMargin=0.5 * inch, bottomMargin=0.5 * inch,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph("SpartanSpot Occupancy Report", styles["Title"]),
        Paragraph("Generated from the local SQLite parking database.", styles["Normal"]),
        Spacer(1, 12),
    ]

    snapshots = data["snapshots"][:limit]
    snapshot_rows = [["Recorded", "Occupied", "Available", "Reserved", "Disconnected", "Occupancy"]]
    snapshot_rows.extend([
        [str(row["recorded_at"]), row["occupied_spaces"], row["available_spaces"],
         row["reserved_spaces"], row["disconnected_spaces"], f'{row["occupancy_percent"]:.1f}%']
        for row in snapshots
    ])
    if len(snapshot_rows) == 1:
        snapshot_rows.append(["No snapshots recorded", "", "", "", "", ""])
    snapshot_table = Table(snapshot_rows, repeatRows=1)
    snapshot_table.setStyle(_table_style(7))
    story.extend([Paragraph("Occupancy snapshots", styles["Heading2"]), snapshot_table, Spacer(1, 14)])

    events = data["events"][:limit]
    event_rows = [["Spot", "Occupied at", "Plate", "Validation"]]
    event_rows.extend([
        [row["spot_id"], str(row["occupied_at"]), row["plate_text"] or "UNREADABLE", row["validation_status"] or "pending"]
        for row in events
    ])
    if len(event_rows) == 1:
        event_rows.append(["No parking events recorded", "", "", ""])
    event_table = Table(event_rows, repeatRows=1)
    event_table.setStyle(_table_style(8))
    story.extend([Paragraph("Parking events", styles["Heading2"]), event_table])
    document.build(story)

    return Response(
        content=output.getvalue(), media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=spartanspot_report.pdf"},
    )


def _table_style(font_size: int) -> TableStyle:
    """Keep PDF table formatting in one readable place."""
    return TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#17324D")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
        ("FONTSIZE", (0, 0), (-1, -1), font_size),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#EEF3F7")]),
    ])
