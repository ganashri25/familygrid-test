# FamilyGrid Mobile

The Flutter Android app is in this directory. It has Home, Family, and Activity
navigation and checks the backend API and PostgreSQL connection on its Home tab.

## Run on Android

Start PostgreSQL and the backend using the commands in the repository root
README, then run:

```powershell
flutter pub get
flutter analyze
flutter test
flutter run
```

The Android emulator uses `http://10.0.2.2:8082` by default. For a physical
device, set the API host to the development computer's LAN address:

```powershell
flutter run --dart-define=API_BASE_URL=http://<computer-lan-ip>:8082
```

Use an HTTPS API URL for non-local deployments.

