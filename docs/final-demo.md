# SpartanSpot final demo checklist

## Start-up order

1. Activate `.venv` in the project root and install `requirements.txt`.
2. Set `PLATE_API_TOKEN` if license-plate recognition will be shown.
3. Start the camera: `python -m app.main`.
4. Start the API: `python -m uvicorn app.api.main:app --host 0.0.0.0 --port 8000`.
5. Start Expo from `mobile` with `npx expo start`.
6. Set the app server address to `http://COMPUTER_IPV4:8000`.

## Presentation flow

1. Sign up using an address ending in `@sjsu.edu`, a password of at least six characters, and one license plate.
2. Or sign in with `sammy.spartan@sjsu.edu` / `password123`.
3. Open Find parking and select **SpartanSpot Demo Garage**.
4. Show A1, A2, A3, and A4. The colors come from the real camera model.
5. Change the tabletop scene or wait for detection, then refresh the app.
6. Demonstrate a reservation and cancellation using a green sample spot.
7. Open the admin area and search the registered license plate.
8. Open Reports and press **Export PDF**.

## Troubleshooting

```powershell
Test-Path .\models\best_combined.pt
Invoke-WebRequest http://127.0.0.1:8000/api/health
Invoke-WebRequest http://127.0.0.1:8000/api/spaces
```

If the app cannot connect, use the computer's current IPv4 address rather than
`127.0.0.1`, keep both devices on the same Wi-Fi, and allow Python through the
Windows firewall on the trusted private network. If the demo lot says the
camera is disconnected, start the camera and wait for its first status update.
