<<<<<<< HEAD
"""Simple SJSU authentication endpoints for the classroom demo."""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
=======
"""Authentication endpoints for account registration and verification."""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, EmailStr
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

from app.accounts.auth_service import (
    login as authenticate_login,
    register_account,
    verify_account,
)
from app.config import DATABASE_PATH
from app.database.database import ParkingDatabase


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)


class SignupRequest(BaseModel):
    """Data submitted by a new customer."""

    first_name: str
    last_name: str
<<<<<<< HEAD
    email: str
    password: str
    license_plate: str
=======
    email: EmailStr
    password: str
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

class LoginRequest(BaseModel):
    """Data submitted by a customer logging in."""

<<<<<<< HEAD
    email: str
    password: str


def _customer_payload(database: ParkingDatabase, account: dict) -> dict:
    """Return safe account data, including the user's one registered vehicle."""
    vehicle = database.connection.execute(
        """
        SELECT vehicle_id, license_plate, state
        FROM vehicles WHERE customer_id = ?
        ORDER BY vehicle_id LIMIT 1
        """,
        (account["customer_id"],),
    ).fetchone()
    return {
        "customer_id": account["customer_id"],
        "first_name": account["first_name"],
        "last_name": account["last_name"],
        "email": account["email"],
        "role": account["role"],
        "vehicle": dict(vehicle) if vehicle else None,
    }


@router.post("/signup")
def signup(request: SignupRequest):
    """Create an immediately active account for an SJSU email address."""

    email = request.email.strip().lower()
    if not email.endswith("@sjsu.edu"):
        raise HTTPException(
            status_code=400,
            detail="Only email addresses ending with @sjsu.edu are allowed.",
        )
    if len(request.password) < 6:
        raise HTTPException(status_code=400, detail="Password must contain at least 6 characters.")
    plate = "".join(request.license_plate.upper().split())
    if not plate:
        raise HTTPException(status_code=400, detail="License plate is required.")
=======
    email: EmailStr
    password: str


@router.post("/signup")
def signup(request: SignupRequest):
    """Create an account and send an email-verification link."""
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

    database = ParkingDatabase(DATABASE_PATH)

    try:
        customer_id = register_account(
            database=database,
            first_name=request.first_name,
            last_name=request.last_name,
<<<<<<< HEAD
            email=email,
            password=request.password,
        )

        vehicle_id = database.register_vehicle(customer_id, plate, state="CA")
        # A current paid permit keeps the classroom demo simple: a newly
        # registered demo vehicle can immediately be checked as valid.
        database.add_paid_permit(vehicle_id, "2026-01-01", "2026-12-31")

        return {
            "message": "Account created successfully.",
            "customer_id": customer_id,
            "license_plate": plate,
=======
            email=str(request.email),
            password=request.password,
        )

        return {
            "message": (
                "Account created. "
                "Check your email to verify your account."
            ),
            "customer_id": customer_id,
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

<<<<<<< HEAD
=======
    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "Account was created, but the verification email "
                f"could not be sent: {error}"
            ),
        ) from error

>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
    finally:
        database.close()


@router.get("/verify")
def verify_email(
    token: str = Query(...),
):
    """Verify an account using the token from the email link."""

    database = ParkingDatabase(DATABASE_PATH)

    try:
        verified = verify_account(
            database,
            token,
        )

        if not verified:
            raise HTTPException(
                status_code=400,
                detail="The verification token is invalid or expired.",
            )

        return {
            "message": (
                "Email verified successfully. "
                "You can now log in."
            )
        }

    finally:
        database.close()

@router.post("/login")
def login(request: LoginRequest):
<<<<<<< HEAD
    """Check a customer's email and password against SQLite."""
=======
    """Check a verified customer's email and password."""
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4

    database = ParkingDatabase(DATABASE_PATH)

    try:
<<<<<<< HEAD
        email = request.email.strip().lower()
        # Seed predictable accounts for the live classroom demonstration. They
        # are still stored and checked by SQLite after the first login.
        demo_accounts = {
            "admin@sjsu.edu": ("admin123", "Parking", "Administrator", "admin", None),
            "sammy.spartan@sjsu.edu": ("password123", "Sammy", "Spartan", "user", "8ABC123"),
        }
        demo = demo_accounts.get(email)
        if demo and request.password == demo[0]:
            existing = database.connection.execute(
                "SELECT * FROM customers WHERE email = ?",
                (email,),
            ).fetchone()
            if existing is None:
                customer_id = database.register_customer(
                    first_name=demo[1], last_name=demo[2], email=email,
                    password=demo[0], role=demo[3],
                )
                if demo[4]:
                    vehicle_id = database.register_vehicle(customer_id, demo[4], state="CA")
                    database.add_paid_permit(vehicle_id, "2026-01-01", "2026-12-31")

        account = authenticate_login(
            database=database,
            email=email,
=======
        account = authenticate_login(
            database=database,
            email=str(request.email),
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
            password=request.password,
        )

        if account is None:
            raise HTTPException(
                status_code=401,
                detail=(
                    "Invalid email/password, "
                    "unverified email, or inactive account."
                ),
            )

<<<<<<< HEAD
        return {
            "message": "Login successful.",
            "customer": _customer_payload(database, account),
        }

    finally:
        database.close()
=======
        # Return only safe account information.
        # Never return password_hash to the client.
        return {
            "message": "Login successful.",
            "customer": {
                "customer_id": account["customer_id"],
                "first_name": account["first_name"],
                "last_name": account["last_name"],
                "email": account["email"],
                "role": account["role"],
            },
        }

    finally:
        database.close()
>>>>>>> ac3e2ba347a623e308998add9ceed70bdf7d09e4
