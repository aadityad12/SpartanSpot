"""Reservation endpoints used by the mobile classroom demo."""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import DATABASE_PATH
from app.database.database import ParkingDatabase
from app.parking.status_store import read_status


router = APIRouter(prefix="/api/reservations", tags=["Reservations"])


class ReservationRequest(BaseModel):
    customer_id: int
    vehicle_id: int
    spot_id: str
    reserved_from: str | None = None
    hold_hours: int = 2


def _row_payload(row) -> dict:
    """Convert a SQLite reservation row to JSON-safe data."""
    return dict(row)


@router.get("")
def list_reservations(customer_id: int):
    database = ParkingDatabase(DATABASE_PATH)
    try:
        rows = database.connection.execute(
            """
            SELECT r.*, v.license_plate
            FROM reservations r
            JOIN vehicles v ON v.vehicle_id = r.vehicle_id
            WHERE r.customer_id = ?
            ORDER BY r.reserved_from DESC
            """,
            (customer_id,),
        ).fetchall()
        return {"reservations": [_row_payload(row) for row in rows]}
    finally:
        database.close()


@router.post("")
def create_reservation(request: ReservationRequest):
    """Reserve an available spot after checking the live camera status."""
    current = read_status()
    status = next(
        (space["status"] for space in current["spaces"] if space["spot_id"] == request.spot_id),
        "disconnected",
    )
    if status != "available":
        raise HTTPException(status_code=409, detail=f"Spot {request.spot_id} is {status}.")

    database = ParkingDatabase(DATABASE_PATH)
    try:
        start = request.reserved_from or datetime.now(timezone.utc).isoformat(timespec="seconds")
        reservation_id = database.create_reservation(
            customer_id=request.customer_id,
            vehicle_id=request.vehicle_id,
            spot_id=request.spot_id,
            reserved_from=start,
            hold_hours=request.hold_hours,
        )
        row = database.connection.execute(
            "SELECT r.*, v.license_plate FROM reservations r JOIN vehicles v ON v.vehicle_id = r.vehicle_id WHERE r.reservation_id = ?",
            (reservation_id,),
        ).fetchone()
        return {"reservation": _row_payload(row)}
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    finally:
        database.close()


@router.delete("/{reservation_id}")
def cancel_reservation(reservation_id: int, customer_id: int):
    database = ParkingDatabase(DATABASE_PATH)
    try:
        row = database.connection.execute(
            "SELECT status, customer_id FROM reservations WHERE reservation_id = ?",
            (reservation_id,),
        ).fetchone()
        if row is None or row["customer_id"] != customer_id:
            raise HTTPException(status_code=404, detail="Reservation not found.")
        if not database.cancel_reservation(reservation_id):
            raise HTTPException(status_code=409, detail="This reservation cannot be cancelled now.")
        return {"message": "Reservation cancelled.", "reservation_id": reservation_id}
    finally:
        database.close()
