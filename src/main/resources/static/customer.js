async function homePage() {
    const cars = await api("/cars");
    app.innerHTML = `
        <section class="hero"><div class="hero-content">
            <div class="eyebrow">Premium self-drive rentals</div>
            <h1>THE ROAD<br>IS YOURS<span>.</span></h1>
            <p>Find your perfect drive across India's favourite cities.</p>
            <a href="#cars" class="button primary large">Explore cars →</a>
        </div></section>
        <div class="container search-overlap">${searchForm()}</div>
        <section class="container section">
            <div class="section-heading"><div><span class="eyebrow">Our curated fleet</span><h2>Choose your next drive.</h2></div>
                <a href="#cars" class="text-link">Explore all cars →</a></div>
            <div class="car-grid">${cars.slice(0, 3).map(carCard).join("")}</div>
            <p class="fine-print">Illustrative vehicle photos · Market-reference daily rates · Demo bookings only</p>
        </section>
        <section class="container section"><div class="section-heading"><div><span class="eyebrow">Available in</span><h2>Five cities. Endless roads.</h2></div></div>
            <div class="city-grid">${cities.map((city, i) => '<a class="city-card" href="#cars?city=' + encodeURIComponent(city) + '"><small>0' + (i + 1) + '</small><h3>' + esc(city) + '</h3><span>Discover fleet →</span></a>').join("")}</div>
        </section>
        <section class="container feature-strip"><div><h3>Transparent rates</h3><p>Know your rental and deposit before booking.</p></div>
            <div><h3>Flexible dates</h3><p>Find cars available for your journey.</p></div><div><h3>Simple reservations</h3><p>Manage your bookings from one account.</p></div></section>
        <section class="container section guide-banner"><div><span class="eyebrow">Ride with confidence</span><h2>Every great drive starts here.</h2><p>Learn about pickup, deposits and returning your car.</p></div><a class="button outline" href="#guide">Rental Guide →</a></section>`;
    bindSearch();
    bindFavourites();
}

async function listingPage(params) {
    const query = new URLSearchParams();
    ["city", "pickup", "end"].forEach(key => {
        if (params.get(key)) query.set(key, params.get(key));
    });
    const cars = await api("/cars?" + query.toString());
    app.innerHTML = `<section class="mini-hero">${heading("The Velora fleet", "Find your next drive.", "Explore premium self-drive cars across India.")}</section>
        <div class="container">${searchForm(params.get("city") || "", params.get("pickup") || "", params.get("end") || "")}
            <div class="catalog-layout">
            <aside class="filters"><h3>Filters</h3>
                <label>Vehicle type<select id="filterCategory"><option value="">All types</option>${options(categories)}</select></label>
                <label>Transmission<select id="filterTransmission"><option value="">Any</option>${options(["Automatic","Manual"])}</select></label>
                <label>Fuel type<select id="filterFuel"><option value="">Any</option>${options(["Petrol","Diesel","Electric"])}</select></label>
                <label>Maximum price <strong id="maxLabel">${money(50000)}</strong><input type="range" id="filterPrice" min="1000" max="50000" step="500" value="50000"></label>
                <label class="check"><input type="checkbox" id="savedOnly"> Saved cars only</label>
                <button class="button outline full" id="clearFilters">Reset filters</button>
            </aside><section class="catalog-results">
                <div class="results-toolbar"><strong id="carCount"></strong><div><input id="searchName" placeholder="Search model" aria-label="Search car model">
                <select id="sortCars" aria-label="Sort cars"><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div></div>
                <div class="car-grid" id="carGrid"></div><p class="fine-print">Rates are market-reference examples. No real rental availability or payments.</p>
            </section></div></div>`;
    bindSearch();
    function update() {
        const category = document.querySelector("#filterCategory").value;
        const transmission = document.querySelector("#filterTransmission").value;
        const fuel = document.querySelector("#filterFuel").value;
        const max = Number(document.querySelector("#filterPrice").value);
        const term = document.querySelector("#searchName").value.toLowerCase();
        const saved = document.querySelector("#savedOnly").checked;
        const sort = document.querySelector("#sortCars").value;
        document.querySelector("#maxLabel").textContent = money(max);
        const result = cars.filter(car => (!category || car.category === category)
            && (!transmission || car.transmission === transmission)
            && (!fuel || car.fuel === fuel) && car.rate <= max
            && car.name.toLowerCase().includes(term) && (!saved || savedCars.includes(car.id)));
        if (sort === "low") result.sort((a,b) => a.rate - b.rate);
        if (sort === "high") result.sort((a,b) => b.rate - a.rate);
        document.querySelector("#carCount").textContent = result.length + " cars found";
        document.querySelector("#carGrid").innerHTML = result.length ? result.map(carCard).join("") : empty("No cars match your filters.");
        bindFavourites();
    }
    document.querySelectorAll("#filterCategory,#filterTransmission,#filterFuel,#filterPrice,#searchName,#savedOnly,#sortCars")
        .forEach(element => element.addEventListener("input", update));
    document.querySelector("#clearFilters").onclick = () => go("#cars");
    update();
}

async function detailPage(id) {
    const car = await api("/cars/" + id);
    app.innerHTML = `<div class="container section"><a class="text-link" href="#cars">← Explore all cars</a>
        <div class="detail-layout"><div><div class="detail-photo"><img src="${imageUrl(car.image)}" alt="${esc(car.name)}"></div>
        <p class="fine-print">Illustrative vehicle image. Model, colour and variant are examples.</p>
        <div class="panel"><h2>About the drive</h2><div class="spec-grid">
        <div><small>Seats</small><strong>${car.seats}</strong></div>
        <div><small>Fuel</small><strong>${esc(car.fuel)}</strong></div>
        <div><small>Transmission</small><strong>${esc(car.transmission)}</strong></div>
        <div><small>Included distance</small><strong>${car.kmLimit ? car.kmLimit + " km/day" : "Unlimited (demo)"}</strong></div></div></div></div>
        <div><div class="eyebrow">${esc(car.city)} · ${esc(car.category)}</div><h1>${esc(car.name)}</h1>
        <p class="muted">Comfort, freedom and the perfect drive.</p>
        <div class="panel"><div class="price-heading">${money(car.rate)} <small>/ day</small></div>
            <p>Refundable deposit: <strong>${money(car.deposit)}</strong></p>
            <p class="fine-print">Base market-reference rate; other terms are demo settings. Fuel, tolls and parking excluded.</p>
            <a class="button primary full" href="#book/${car.id}">Reserve this car →</a>
            <button class="button outline full mt" data-fav="${car.id}">${savedCars.includes(car.id) ? "♥ Saved" : "♡ Save car"}</button>
            ${car.sourceUrl ? '<p class="fine-print">Rate reference: <a target="_blank" rel="noopener noreferrer" href="' + esc(car.sourceUrl) + '">Source tariff ↗</a></p>' : ""}
        </div><a href="#guide" class="text-link">Read the rental guide →</a></div></div></div>`;
    bindFavourites();
}

async function bookingPage(id) {
    const car = await api("/cars/" + id);
    app.innerHTML = `<div class="container section">${heading("Step 01 · Rental dates", "Plan your drive.", "Choose the dates and confirm the rental estimate.")}
        <div class="detail-layout"><div class="panel"><form id="bookingForm">
        <label>Pickup date<input type="date" name="pickup" required min="${today()}" value="${today()}"></label>
        <label>Return date<input type="date" name="returnDate" required min="${datePlus(1)}" value="${datePlus(2)}"></label>
        <p class="fine-print">24-hour daily booking; pickup and return at the same city location. Maximum 30 days.</p>
        <button type="submit" class="button primary full">Check availability & continue →</button>
        </form></div><div>${carCard(car)}</div></div></div>`;
    bindFavourites();
    attachForm("bookingForm", async data => {
        const quote = await api("/quote?" + new URLSearchParams({carId: id, pickup: data.pickup, end: data.returnDate}));
        pendingBooking = { car, quote };
        if (customerRequired("#checkout")) go("#checkout");
    });
}

async function checkoutPage() {
    if (!customerRequired("#checkout")) return;
    if (!pendingBooking) { go("#cars"); return; }
    const { car, quote } = pendingBooking;
    app.innerHTML = `<div class="container section">${heading("Step 02 · Checkout", "Review your reservation.", "Confirm the demo rental. No real payment will be collected.")}
        <div class="detail-layout"><div class="panel"><h2>${esc(car.name)}</h2><p>${esc(car.city)}</p>
        <img class="checkout-photo" src="${imageUrl(car.image)}" alt="${esc(car.name)}">
        <div class="spec-grid"><div><small>Pickup</small><strong>${dateLabel(quote.pickup)}</strong></div><div><small>Return</small><strong>${dateLabel(quote.returnDate)}</strong></div></div>
        <p>Booking is pending until an administrator approves it. Licence verification is simulated.</p></div>
        <div class="panel"><h2>Payment summary</h2><div class="total-row"><span>${quote.days} day(s) × ${money(quote.rate)}</span><strong>${money(quote.rental)}</strong></div>
        <div class="total-row"><span>Refundable deposit (demo)</span><strong>${money(quote.deposit)}</strong></div>
        <div class="total-row"><span>Additional fee in this demo</span><strong>₹0</strong></div>
        <div class="total-row grand"><span>Total demo payment</span><strong>${money(quote.total)}</strong></div>
        <form id="checkoutForm"><label class="check"><input required type="checkbox"> I understand this is a simulated booking and payment.</label>
        <button class="button primary full" type="submit">Confirm demo booking →</button></form>
        <p class="fine-print">No card, UPI details or real personal documents required.</p></div></div></div>`;
    attachForm("checkoutForm", async () => {
        const booking = await api("/bookings", "POST", { carId: car.id, pickup: quote.pickup, returnDate: quote.returnDate });
        pendingBooking = null;
        notify("Booking VL-" + booking.id + " created.");
        go("#bookings");
    });
}

async function bookingsPage() {
    if (!customerRequired("#bookings")) return;
    const bookings = await api("/bookings");
    app.innerHTML = `<div class="container section">${heading("Your garage", "My bookings.", "Track reservations, pickups, returns and demo receipts.")}
        ${session.user.licenceStatus !== "VERIFIED" ? '<div class="notice">Your demo licence verification is not complete. <a href="#profile">Open profile →</a></div>' : ""}
        <div class="booking-list">${bookings.length ? bookings.map(booking =>
            `<article class="booking-card"><img src="${imageUrl(booking.image)}" alt="${esc(booking.carName)}"><div>
            <small>VL-${booking.id} · ${esc(booking.city)}</small><h3>${esc(booking.carName)}</h3><p>${dateLabel(booking.pickup)} → ${dateLabel(booking.returnDate)}</p>
            <p>${statusBadge(booking.status)} ${statusBadge(booking.payment)}</p></div><div><strong class="amount">${money(booking.total)}</strong>
            ${booking.status === "CONFIRMED" && booking.pickup >= today() && booking.pickup <= datePlus(1) ? '<p class="muted">Your pickup is approaching.</p>' : ""}
            <a class="button outline" href="/api/bookings/${booking.id}/receipt">Receipt ↓</a>
            ${["PENDING","CONFIRMED"].includes(booking.status) ? '<button class="button subtle" data-cancel="' + booking.id + '">Cancel booking</button>' : ""}
            </div></article>`).join("") : empty("No bookings yet. Explore the fleet to plan your first drive.")}</div>
        <a class="button primary mt" href="#cars">Explore cars →</a></div>`;
    document.querySelectorAll("[data-cancel]").forEach(button => button.onclick = async () => {
        if (!confirm("Cancel this demo booking?")) return;
        try { await api("/bookings/" + button.dataset.cancel + "/cancel", "POST"); notify("Booking cancelled; demo refund recorded."); render(); }
        catch (error) { notify(error.message, true); }
    });
}

function loginPage(register = false) {
    app.innerHTML = `<section class="auth-layout"><div class="auth-image"><span class="eyebrow">Welcome to Velora</span><h1>Make the<br>road yours.</h1></div>
        <div class="auth-content"><span class="eyebrow">Your account</span><h1>${register ? "Create an account." : "Welcome back."}</h1>
        <p class="muted">${register ? "Register to save cars and manage bookings." : "Sign in to your customer or admin workspace."}</p>
        <form id="authForm">
            ${register ? '<label>Full name<input name="name" required minlength="2" maxlength="100"></label><label>Mobile number<input name="phone" required pattern="[0-9]{10}" maxlength="10"></label>' : ""}
            <label>Email<input type="email" name="email" autocomplete="username" required></label>
            <label>Password<input type="password" name="password" autocomplete="${register ? "new-password" : "current-password"}" required minlength="8" maxlength="128"></label>
            <button class="button primary full" type="submit">${register ? "Create account" : "Sign in"} →</button>
        </form><p>${register ? 'Already registered? <a href="#login">Sign in</a>' : 'New to Velora? <a href="#register">Create an account</a>'}</p>
        ${register ? "" : '<div class="demo-box"><small>Local demo accounts only</small><div><button class="button outline" id="demoCustomer">Customer demo</button><button class="button outline" id="demoAdmin">Admin demo</button></div><p class="fine-print">Click to fill demo credentials. Do not reuse these passwords elsewhere.</p></div>'}
        </div></section>`;
    function fill(email, password) {
        document.querySelector('[name="email"]').value = email;
        document.querySelector('[name="password"]').value = password;
    }
    document.querySelector("#demoCustomer")?.addEventListener("click", () => fill("customer@velora.demo", "Drive@123"));
    document.querySelector("#demoAdmin")?.addEventListener("click", () => fill("admin@velora.demo", "Admin@123"));
    attachForm("authForm", async data => {
        if (register) await api("/register", "POST", data);
        session = await api("/login", "POST", {email: data.email, password: data.password});
        await loadSession();
        notify(register ? "Account created" : "Signed in");
        if (session.user.role === "ADMIN") go("#admin");
        else go(afterLogin);
    });
}

async function profilePage() {
    if (!customerRequired("#profile")) return;
    const user = session.user;
    app.innerHTML = `<div class="container section">${heading("Your account", "Profile.", "Update your contact details and manage verification.")}
        <div class="detail-layout"><div class="panel"><h2>Personal details</h2><form id="profileForm">
        <label>Full name<input name="name" value="${esc(user.name)}" required maxlength="100"></label><label>Email<input value="${esc(user.email)}" disabled></label>
        <label>Phone<input name="phone" value="${esc(user.phone)}" required pattern="[0-9]{10}"></label><button class="button primary" type="submit">Save changes</button></form></div>
        <div class="panel"><h2>Licence verification</h2><p>${statusBadge(user.licenceStatus)}</p>
        <p>For this learning project, submit a verification request. The admin can review it without collecting a real driving licence or identity document.</p>
        ${["NOT_REQUESTED","REJECTED"].includes(user.licenceStatus) ? '<button class="button primary" id="requestLicence">Request demo verification</button>' : ""}
        <a class="button outline mt" href="#cars">Explore cars</a></div></div></div>`;
    attachForm("profileForm", async data => {
        session.user = await api("/profile", "PUT", data);
        notify("Profile updated");
        render();
    });
    document.querySelector("#requestLicence")?.addEventListener("click", async () => {
        try { session.user = await api("/licence-request", "POST"); notify("Verification request submitted."); render(); }
        catch (error) { notify(error.message, true); }
    });
}

function guidePage() {
    const steps = [
        ["01", "Find your car", "Choose your city and convenient pickup and return dates."],
        ["02", "Reserve your ride", "Review rental rates, deposits and availability. Confirm the demo payment."],
        ["03", "Get verified", "Request demo licence verification from your profile. Admin reviews your request."],
        ["04", "Pick up & drive", "Once confirmed, collect the vehicle in the selected city during your booked dates."],
        ["05", "Return the car", "Return as scheduled. The admin completes the booking and records a simulated deposit refund."]
    ];
    app.innerHTML = `<div class="container section">${heading("The experience", "Rental Guide.", "Everything you need to know before taking the road.")}
        <div class="steps">${steps.map(s => '<div class="step"><span>' + s[0] + '</span><div><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div></div>').join("")}</div>
        <div class="section-heading"><h2>Good to know.</h2></div><div class="faq">
        <details open><summary>What is included?</summary><p>Rent is calculated by 24-hour days. Fuel, tolls and parking are excluded. The listed deposit is refundable in our demo when the car is returned.</p></details>
        <details><summary>Can I cancel?</summary><p>Pending and confirmed demo bookings can be cancelled before pickup. A simulated refund is recorded.</p></details>
        <details><summary>Are these real prices and availability?</summary><p>Daily rates refer to public car rental tariffs. The fleet and bookings are fictional examples; live provider rates may vary. All images are illustrative generated photographs.</p></details>
        <details><summary>Will my card or driving licence be collected?</summary><p>No. This is a local portfolio prototype with fake payments and verification. Never enter real payment details or identification documents.</p></details>
        </div><a class="button primary mt" href="#cars">Find your car →</a></div>`;
}
