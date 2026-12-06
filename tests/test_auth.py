"""Practice program for testing SpartanSpot authentication.

Run from the project root with:

    python -m tests.test_auth

The final classroom demo does not send email. It checks the SJSU domain and
activates the account immediately.
"""

from pathlib import Path
from tempfile import TemporaryDirectory

import app.accounts.auth_service as auth_service
from app.database.database import ParkingDatabase

def main():
    """Run the account registration and login test."""

    # Use a temporary datbase so the real database is not changed
    with TemporaryDirectory() as temporary_folder:
        database_path = Path(temporary_folder) / "test_auth.db"
        database = ParkingDatabase(database_path)

        customer_id = auth_service.register_account(
            database = database,
            first_name = "Test",
            last_name = "User",
            email = "test@sjsu.edu",
            password = "password123",
        )

        print(f"Created customer ID: {customer_id}")

        print("SJSU account activated without email verification.")

        account = auth_service.login(
            database = database,
            email = "test@sjsu.edu",
            password = "password123",
        )

        if account is None:
            print("Login failed")
        else:
            print("Login successful!")
            print(f"Welcome, {account['first_name']}!")
            print(f"Role: {account['role']}")
        
        database.close()

if __name__ == "__main__":
    main()
