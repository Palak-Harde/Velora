# Run Velora in Windows (VS Code)

## 1. Extract the ZIP

Extract the downloaded ZIP to your Desktop. Open the **Velora-Java** folder in VS Code. Make sure `pom.xml`, `mvnw.cmd` and `src` are visible together in Explorer.

If Haven Lane or Stayford is running, stop its terminal with Ctrl+C first, because those projects also use port 8080.

## 2. Prepare MySQL (recommended for the full-stack project)

Open MySQL Workbench and run:

```sql
CREATE DATABASE IF NOT EXISTS velora;
```

The app creates its tables and fictional starter data. You do not need to create each table yourself.

## 3. Open the PowerShell terminal in VS Code

Run this command. When prompted, type your **own local MySQL password** (do not share it in chat or put it in a file).

```powershell
$env:DB_USER = 'root'
$env:DB_PASSWORD = (Read-Host 'MySQL password' -AsSecureString | ForEach-Object { [pscredential]::new('root', $_).GetNetworkCredential().Password })
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

Wait for `Started VeloraApplication`. Leave this terminal running.

## 4. Open the browser

http://localhost:8080

Click Sign in. Use the local demo accounts:

| Role | Email | Password |
|---|---|---|
| Customer | customer@velora.demo | Drive@123 |
| Admin | admin@velora.demo | Admin@123 |

Click the Customer demo or Admin demo button to fill the account. These are fictional sample credentials. Do not use them on a deployed site.

You can also create a new fictional customer account. After registration, request demo licence verification in Profile. Admin can approve it in Customers.

## Quick alternative: H2 without MySQL

If you only want to see the app quickly, run:

```powershell
.\mvnw.cmd spring-boot:run
```

This stores sample records in a local H2 file in `data/`, ignored by Git.

## Viewing MySQL records

```sql
USE velora;
SHOW TABLES;
SELECT id, name, city, rate, deposit, active FROM cars;
SELECT id, car_id, pickup_date, return_date, total, status, payment FROM bookings;
SELECT id, name, email, role, licence_status FROM accounts;
```

## Important

- The server must remain running for localhost to work.
- If you want to start Velora on a different port, use `"-Dspring-boot.run.arguments=--server.port=8081"` with the MySQL profile command.
- No live payment, car delivery, or actual ID verification happens. The dashboard will update when you create and manage demo bookings.
- Before uploading to GitHub, confirm Git's top level is **Velora-Java**, not your entire Desktop. Do not commit `target/`, `data/`, passwords or personal records.
