"""Application-level account operations.

This module connects the database functions with the API.

For the classroom demo, the API accepts only SJSU addresses and activates an
account immediately. The old token functions remain available for backwards
compatibility, but signup no longer sends email.

The future web UI can call these functions instead of writing SQL itself.
"""

import sqlite3

from app.database.database import ParkingDatabase

def register_account(
    database: ParkingDatabase,
    first_name: str,
    last_name: str,
    email: str,
    password: str,
) -> int:
    """Register a user for the simple classroom demo.

    Returns:
        The new customer's database ID.

    Raises:
        ValueError: If the email is already registered or input is invalid.
    """

    try:
        # The database creates this demo account as immediately active.
        customer_id = database.register_customer(
            first_name = first_name,
            last_name = last_name,
            email = email,
            password = password,
        )

    except sqlite3.IntegrityError as error:
        # This normally means the email is already exists.
        raise ValueError(
            "That email address is already registered."
        ) from error

    return customer_id

def verify_account(
    database: ParkingDatabase,
    token: str,
) -> bool:
    """Verify an account using the token from the email link."""

    if not token.strip():
        return False

    return database.verify_customer_email(token.strip())

def login(
    database: ParkingDatabase,
    email: str,
    password: str,
):
    """Return account information for a valid login.
    
    Returns None if:
        - The email does not exist
        - The password is incorrect
        - The email has not been verified
        - The account is inactive
    """

    return database.authenticate_customer(
        email,
        password,
    )
