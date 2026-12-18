# Velora: interview preparation

**Short introduction:** Velora is a Java Spring Boot and MySQL-based self-drive car rental learning project. Customers can search cars by city and date, view prices, save favourites and create demo bookings. The administrator can manage vehicles, approve bookings, review demo licence requests and track rental status. The front end uses HTML, CSS and JavaScript and interacts with REST APIs.

## Expected questions and short answers

1. **Why Spring Boot?** It provides a ready web server and simplifies configuring a Java backend and REST APIs.
2. **Why JDBC instead of JPA?** I chose JDBC to practise SQL directly. JdbcTemplate makes parameterised SQL queries and maps results to Java objects.
3. **What is MVC/layered architecture?** The controller handles HTTP requests, service contains business logic, repository performs database operations, and the model represents records.
4. **How does the frontend communicate with Java?** JavaScript uses fetch() to call REST endpoints, receives JSON and updates the page.
5. **What is CRUD?** Create, read, update, delete. The admin creates cars, lists them, updates details and archives them rather than deleting records needed for historical bookings.
6. **How do you avoid double booking?** The service acquires a database row lock for the car in a transaction. It checks if its requested range intersects a pending, confirmed or active reservation before creating it. A conflicting request receives HTTP 409.
7. **How do you calculate rental price?** The backend multiplies the database rate by the number of days, adds the deposit, and saves these values in the booking. It never trusts a total supplied by the browser.
8. **How do you ensure unique emails?** The accounts table has a unique email constraint; registration handles duplicate email errors.
9. **How do you handle passwords?** Passwords are salted and hashed with PBKDF2. Login hashes the submitted password using the stored salt and compares results; passwords are not stored as plain text.
10. **Authentication vs authorisation?** Authentication establishes identity. Authorisation checks whether the logged-in account is a CUSTOMER or ADMIN and whether a requested booking belongs to that customer.
11. **What is a session?** The server stores an account ID in an HTTP session. The browser receives a session cookie. Sign-out invalidates the session.
12. **What is CSRF?** An attacker tricks a browser into submitting a request under a logged-in session. This demo requires a session token on modifying API requests and uses same-site cookies.
13. **Why use two database profiles?** H2 helps run a local demonstration without external setup. MySQL stores real project test data in a relational database accessible through Workbench.
14. **What foreign keys are used?** A booking refers to an account and car, and favourites reference both. This protects relationships between records.
15. **Are payments and verification real?** No. This is a simulation with no live money or identity document collection. A real service would need secure provider integration and additional compliance/security work.

## Explain the booking flow in order

1. Customer selects city and dates.
2. Controller requests availability from the service/repository.
3. The server returns a price quote based on stored car data.
4. Checkout confirms a demo reservation.
5. Service validates dates, checks for conflicts inside a transaction, then inserts the booking.
6. Admin checks the customer's demo verification and approves the booking.
7. Rental progresses from PENDING to CONFIRMED to ACTIVE to COMPLETED, or to CANCELLED before pickup.
8. Dashboard reads the database to update reports.

Practise explaining one endpoint and its matching repository query without reading this guide verbatim.
