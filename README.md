# FamilyGrid

FamilyGrid is a starter monorepo with separate Flutter mobile, Kotlin backend,
React Native web, and PostgreSQL projects. The first vertical slice checks that
both clients can reach the API and that the API can reach the database.

## Projects

| Directory | Stack | Purpose |
| --- | --- | --- |
| `Source-Code/` | Flutter / Dart | Android mobile app with Home, Family, and Activity tabs |
| `backend/` | Kotlin / Spring Boot | REST API and PostgreSQL health check |
| `web/` | React Native Web / Expo / TypeScript | Browser client with Home and Family tabs |
| `database/` | PostgreSQL / Docker Compose | Local development database |

## Run locally

Prerequisites: Flutter SDK and Android SDK for mobile, Node.js/npm for web,
Java 17 or newer for the API, and Docker Compose for PostgreSQL.

1. Start PostgreSQL from the repository root:

   ```powershell
   docker compose --env-file database/.env.example -f database/compose.yaml up -d
   ```

2. Start the API in a second terminal:

   ```powershell
   cd backend
   .\gradlew.bat bootRun
   ```

   The API is available at `http://localhost:8082`. Its
   `GET /api/health` endpoint checks PostgreSQL with `SELECT 1`.

3. Start the web app in another terminal:

   ```powershell
   cd web
   npm ci
   npm run web
   ```

   Expo web defaults to the API at `http://localhost:8082`. Override it with
   `EXPO_PUBLIC_API_BASE_URL` when the API is hosted elsewhere.

4. Run the Flutter app on an Android emulator:

   ```powershell
   cd Source-Code
   flutter pub get
   flutter run
   ```

   The emulator uses `http://10.0.2.2:8082`. For a physical device, pass the
   development computer's LAN address with
   `--dart-define=API_BASE_URL=http://<computer-lan-ip>:8082`.

The Compose credentials in `database/.env.example` are local-development
defaults only. Configure private credentials and HTTPS endpoints before any
deployment.

## Verify

```powershell
cd backend
.\gradlew.bat test

cd ..\web
npm run typecheck
npm run lint
npm run build

cd ..\Source-Code
flutter analyze
flutter test
```

The initial scope is infrastructure and connectivity only; authentication,
family data, and production deployment are not implemented yet.
