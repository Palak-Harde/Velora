# VELORA | The road is yours

Velora is a local full-stack self-drive car rental portfolio project. Its customer-facing site and admin workspace use a black, silver and electric-blue design.

## Stack

- Java 17+, Spring Boot 3.5.16
- Spring JDBC, MySQL (or H2 for local testing)
- HTML, CSS and vanilla JavaScript
- Maven Wrapper

## Features

- 21 sample vehicles across Delhi NCR, Mumbai, Bengaluru, Hyderabad and Indore; three fictional starter reservations.
- City and date search, filters, model details, favourites and rental estimates.
- Customer registration and sign-in with unique email, password hashing and sessions.
- Demo booking and simulated licence verification, payment and refunds.
- Admin dashboard, vehicle add/edit/archive, booking approval, pickup/return, customer review, booking calendar, receipts and CSV report.
- Server-side date, price and role checks; vehicle row locking prevents overlapping reservations.
- Responsive web interface with hover effects and transitions, with reduced-motion support.

## Run

See [START-HERE.md](START-HERE.md). Start with H2 if you want the simplest setup, or use the MySQL profile to see real database rows in MySQL Workbench.

## Design and scope

This is a fictional learning project, **not a live rental business**. No real payment, OTP, identity documents or vehicle inventory integration is implemented. The demo account passwords are public and the server binds to localhost by default. Never deploy this configuration publicly without production authentication, security assessment, verified identity and payment integrations, and appropriate business policies. Use fictional information only.

All car imagery is generated and illustrative, not provider inventory photographs. Vehicle model/colour details are examples. Daily rates are based on public reference tariffs; see [PRICING.md](PRICING.md). Deposits and mileage limits are illustrative settings except where specifically sourced. The demo total is rental × days plus the deposit; a real merchant would need its own verified tax and fee calculation.

## Source layout

```
src/main/java/com/velora/
    model/         Java records for car, account and booking
    repository/    SQL queries using JdbcTemplate
    service/       Authentication and booking rules
    controller/    REST endpoints
    Seed.java      Fictional starter data
    WebConfig.java Session CSRF checks
src/main/resources/
    schema.sql
    application.properties
    application-mysql.properties
    static/        Web pages, scripts, style and images
```

The front end has hash-based screens rather than repeating the layout in many HTML files. The public/customer screens include Home, Explore cars, Car detail, Booking, Checkout, My bookings, Sign in, Register, Profile and Rental Guide. The administrator workspace has seven screens: Dashboard, Fleet, Bookings, Customers, Payments, Calendar and Reports.

## Tests

See [TESTING.md](TESTING.md) and [INTERVIEW-GUIDE.md](INTERVIEW-GUIDE.md).
