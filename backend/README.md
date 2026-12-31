# FamilyGrid API

Kotlin and Spring Boot backend. `GET /api/health` runs `SELECT 1` against
PostgreSQL and returns `{"status":"UP","database":"UP"}`. When PostgreSQL is
unavailable, it returns HTTP `503` and an explicit `DOWN` response.

Start the database from the repository root:

```powershell
docker compose --env-file database/.env.example -f database/compose.yaml up -d
```

Then run or test the API from this directory:

```powershell
.\gradlew.bat bootRun
.\gradlew.bat test
```

The API listens on port `8082`. Set `DATABASE_URL`, `DATABASE_USER`,
`DATABASE_PASSWORD`, and `CORS_ALLOWED_ORIGINS` to override local defaults.
The defaults and credentials are for local development only.
