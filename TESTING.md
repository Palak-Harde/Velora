# Test Velora

## Manual checks

1. Open the homepage; verify images and date/city search.
2. Explore cars and choose a city, price filter, fuel, category and sort.
3. Sign in as demo customer; save a car to favourites, open details and create a simulated booking.
4. Confirm the same car is unavailable on the same dates. Try a different range.
5. Sign in as demo admin; view the booking, approve it and view the calendar.
6. Pickup is allowed during its booked dates, then Return records the demo deposit refund.
7. Create another booking as customer, cancel it and download a receipt.
8. Register a fictional new customer and request demo licence verification. Review it in admin Customers.
9. Add, edit and archive a sample car in Fleet; check the public listing updates.
10. Verify Reports and Payments show booking results. Download the CSV.
11. Resize the browser to mobile width; test navigation.

## Automated API smoke test (optional)

Run only against a **fresh isolated demo database**; this script creates sample test accounts and bookings. From a separate terminal, you can start the application on port 8090 with an in-memory database:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--server.port=8090 --spring.datasource.url=jdbc:h2:mem:velora_test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1"
```

Then run (Python 3, standard library only):

```powershell
python scripts/test_api.py
```

Checks session/CSRF, duplicate registration, role checks, favourites, mock verification, quotes, collision prevention, receipt access, admin workflow and fleet creation/edit/archive.
