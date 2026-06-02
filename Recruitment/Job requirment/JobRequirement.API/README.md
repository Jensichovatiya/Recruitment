# JobRequirement.API

A .NET 8 Web API for interview/event management.

## Setup

### Connection String Configuration

The connection string should be stored securely using User Secrets (not in appsettings.json):

```bash
# Initialize user secrets (run once)
dotnet user-secrets init

# Set the connection string
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=CASSOWARY10-PC;Database=JobRequirement;User Id=sa;Password=sys@123;TrustServerCertificate=True;"
```

Or use environment variables:
```bash
set ConnectionStrings__DefaultConnection=Server=CASSOWARY10-PC;Database=JobRequirement;User Id=sa;Password=sys@123;TrustServerCertificate=True;
```

## Database Setup

1. Run `01_Tables.sql` to create tables
2. Run `02_StoredProcedures.sql` to create stored procedures

## API Endpoints

- `POST /api/interview` - Create/Update interview
- `GET /api/interview` - Get all interviews
- `GET /api/interview/{id}` - Get interview by ID
- `DELETE /api/interview/{id}?userId={userId}` - Soft delete interview

## Features

- Input validation using DataAnnotations
- Global exception handling
- Proper SQL parameterization (no SQL injection risk)
- Soft delete pattern
- Consistent API response format
