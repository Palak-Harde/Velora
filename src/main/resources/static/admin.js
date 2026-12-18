const adminLinks = [
    ["admin", "◉", "Dashboard"], ["admin/fleet", "◇", "Fleet"],
    ["admin/bookings", "▤", "Bookings"], ["admin/customers", "♙", "Customers"],
    ["admin/payments", "₹", "Payments"], ["admin/calendar", "▦", "Calendar"],
    ["admin/reports", "▥", "Reports"]
];

function adminHeader(route) {
    header.innerHTML = "";
    footer.innerHTML = "";
    app.innerHTML = `<div class="admin-shell"><aside class="admin-side" id="adminSide">${logo()}
        <p class="eyebrow">Management</p><nav>${adminLinks.map(([to, icon, name]) =>
            '<a href="#' + to + '" class="' + (to === route ? "selected" : "") + '"><span>' + icon + '</span>' + name + '</a>').join("")}</nav>
        <div class="admin-bottom"><a href="#home">View customer website ↗</a><button class="button outline" id="adminLogout">Sign out</button></div></aside>
        <section class="admin-main"><div class="admin-top"><button id="adminMenu" class="menu-toggle" aria-label="Open admin navigation">☰</button>
        <span><small>Workspace</small> / ${esc(adminLinks.find(link => link[0] === route)?.[2] || "Dashboard")}</span>
        <span class="badge confirmed">Administrator</span></div><div class="admin-body" id="adminBody"></div></section></div>`;
    document.querySelector("#adminLogout").onclick = logout;
    document.querySelector("#adminMenu").onclick = () => document.querySelector("#adminSide").classList.toggle("open");
    return document.querySelector("#adminBody");
}

function kpi(label, value, icon, caption = "") {
    return `<div class="kpi"><div class="kpi-icon">${icon}</div><div><small>${esc(label)}</small><strong>${esc(value)}</strong><p>${esc(caption)}</p></div></div>`;
}

function bookingActions(booking) {
    let actions = [];
    if (booking.status === "PENDING") actions = [["APPROVE", "Approve"], ["CANCEL", "Cancel"]];
    if (booking.status === "CONFIRMED") actions = [["PICKUP", "Pickup"], ["CANCEL", "Cancel"]];
    if (booking.status === "ACTIVE") actions = [["RETURN", "Return"]];
    return actions.map(([action, label]) => '<button class="button mini ' + (action === "CANCEL" ? "outline" : "primary") +
        '" data-booking="' + booking.id + '" data-action="' + action + '">' + label + '</button>').join(" ");
}

function bookingTable(bookings, showActions = true) {
    return bookings.length ? `<div class="table-wrap"><table><thead><tr><th>Booking</th><th>Vehicle</th><th>Customer</th><th>Dates</th><th>Amount</th><th>State</th>${showActions ? "<th>Actions</th>" : ""}</tr></thead><tbody>
        ${bookings.map(b => '<tr><td>VL-' + b.id + '</td><td><strong>' + esc(b.carName) + '</strong><br><small>' + esc(b.city) + '</small></td><td>' + esc(b.customerName) +
        '</td><td>' + dateLabel(b.pickup) + '<br><small>→ ' + dateLabel(b.returnDate) + '</small></td><td>' + money(b.total) + '</td><td>' + statusBadge(b.status) +
        '</td>' + (showActions ? '<td>' + bookingActions(b) + '</td>' : "") + '</tr>').join("")}</tbody></table></div>` : empty("No reservations yet.");
}

function bindBookingActions() {
    document.querySelectorAll("[data-booking]").forEach(button => {
        button.onclick = async () => {
            if (button.dataset.action === "CANCEL" && !confirm("Cancel this demo reservation?")) return;
            button.disabled = true;
            try {
                await api("/admin/bookings/" + button.dataset.booking + "/" + button.dataset.action, "POST");
                notify("Booking updated");
                render();
            } catch (error) { notify(error.message, true); button.disabled = false; }
        };
    });
}

async function adminDashboard(body) {
    const [cars, bookings] = await Promise.all([api("/admin/cars"), api("/admin/bookings")]);
    const active = bookings.filter(b => b.status === "ACTIVE");
    const upcoming = bookings.filter(b => ["PENDING", "CONFIRMED"].includes(b.status));
    const revenue = bookings.filter(b => ["CONFIRMED", "ACTIVE", "COMPLETED"].includes(b.status))
        .reduce((sum, b) => sum + b.dailyRate * b.days, 0);
    const available = cars.filter(c => c.active && !active.some(b => b.carId === c.id));
    body.innerHTML = `<section class="admin-hero"><div><span class="eyebrow">Velora / management</span><h1>Fleet overview.</h1><p>Manage vehicles, rentals and revenue in one place.</p></div></section>
        <div class="kpi-grid">${kpi("Available cars", available.length, "◇", "Not currently on rental")}${kpi("Active rentals", active.length, "◉", "On the road")}
        ${kpi("Upcoming bookings", upcoming.length, "▦", "Pending or confirmed")}${kpi("Rental revenue", money(revenue), "₹", "Demo confirmed rentals")}</div>
        <div class="section-heading"><div><h2>Fleet</h2><p class="muted">Your premium vehicles</p></div><a class="text-link" href="#admin/fleet">View all fleet →</a></div>
        <div class="car-grid">${cars.filter(c => c.active).slice(0,3).map(c => `<article class="car-card"><div class="car-photo">
        <img src="${imageUrl(c.image)}" alt="${esc(c.name)}"><span class="photo-tag">${active.some(b => b.carId === c.id) ? "On rental" : "Available"}</span></div>
        <div class="car-content"><h3>${esc(c.name)}</h3><div class="car-specs">${esc(c.city)} · ${esc(c.transmission)} · ${c.seats} seats</div>
        <div class="car-bottom"><strong>${money(c.rate)} / day</strong><a href="#admin/fleet">Manage →</a></div></div></article>`).join("")}</div>
        <div class="section-heading"><h2>Booking schedule</h2><a class="text-link" href="#admin/calendar">View calendar →</a></div>
        <div class="panel table-wrap"><table class="calendar-table"><thead><tr><th>Vehicle</th>
        ${Array.from({length:7},(_,i)=>'<th>'+dateLabel(datePlus(i))+'</th>').join("")}</tr></thead><tbody>
        ${cars.filter(c=>bookings.some(b=>b.carId===c.id && ["PENDING","CONFIRMED","ACTIVE"].includes(b.status))).slice(0,5).map(c=>
            '<tr><td><strong>'+esc(c.name)+'</strong><br><small>'+esc(c.city)+'</small></td>'+
            Array.from({length:7},(_,i)=>{
                const day=datePlus(i);
                const b=bookings.find(b=>b.carId===c.id && ["PENDING","CONFIRMED","ACTIVE"].includes(b.status) && b.pickup<=day && b.returnDate>day);
                return b?'<td><span class="cal-slot '+(b.status==="ACTIVE"?"slot-active":"")+'">VL-'+b.id+'</span></td>':'<td><span class="free">Free</span></td>';
            }).join("")+'</tr>').join("") || '<tr><td colspan="8">No upcoming rentals yet.</td></tr>'}</tbody></table></div>
        <div class="section-heading"><h2>Recent bookings</h2><a class="text-link" href="#admin/bookings">View all →</a></div><div class="panel">${bookingTable(bookings.slice(0,5), false)}</div>`;
}

async function fleetPage(body) {
    const cars = await api("/admin/cars");
    body.innerHTML = `${heading("Operations", "Fleet management.", "Add vehicles, change pricing and archive unavailable cars.")}
        <button class="button primary" id="addVehicle">+ Add vehicle</button>
        <div id="carEditor"></div><div class="table-wrap panel mt"><table><thead><tr><th>Vehicle</th><th>City</th><th>Category</th><th>Daily rate</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${cars.map(c => '<tr><td class="table-car"><img src="' + imageUrl(c.image) + '" alt=""><div><strong>' + esc(c.name) + '</strong><br><small>' + esc(c.fuel) + ' · ' + esc(c.transmission) + '</small></div></td><td>' + esc(c.city) + '</td><td>' + esc(c.category) + '</td><td>' + money(c.rate) + '</td><td>' + (c.active ? statusBadge("CONFIRMED") : '<span class="badge cancelled">Archived</span>') + '</td><td><button class="button outline mini" data-edit="' + c.id + '">Edit</button> ' + (c.active ? '<button class="button subtle mini" data-archive="' + c.id + '">Archive</button>' : "") + '</td></tr>').join("")}</tbody></table></div>`;
    const editor = document.querySelector("#carEditor");
    function edit(car = null) {
        const c = car || {name:"",city:"Indore",category:"SUV",fuel:"Petrol",transmission:"Manual",seats:5,rate:3000,deposit:5000,kmLimit:250,image:"creta.jpg",sourceUrl:"",active:true};
        editor.innerHTML = `<form class="panel mt" id="fleetForm"><div class="section-heading"><h2>${car ? "Edit vehicle" : "New vehicle"}</h2><button id="closeEditor" class="button outline" type="button">Close</button></div>
        <div class="form-grid"><label>Model name<input name="name" value="${esc(c.name)}" required maxlength="100"></label>
        <label>City<select name="city">${options(cities, c.city)}</select></label><label>Category<select name="category">${options(categories,c.category)}</select></label>
        <label>Fuel<select name="fuel">${options(["Petrol","Diesel","Electric"],c.fuel)}</select></label><label>Transmission<select name="transmission">${options(["Manual","Automatic"],c.transmission)}</select></label>
        <label>Seats<input type="number" name="seats" value="${c.seats}" min="2" max="9" required></label><label>Daily rate (₹)<input name="rate" type="number" value="${c.rate}" min="100" max="200000" required></label>
        <label>Deposit (₹)<input name="deposit" type="number" min="0" max="1000000" value="${c.deposit}" required></label><label>Daily km (0 = unlimited)<input name="kmLimit" type="number" min="0" max="1000" value="${c.kmLimit}" required></label>
        <label>Catalog photo<select name="image">${options(photoNames.map(n => n + ".jpg"),c.image)}</select></label>
        <label>Rate source URL<input type="url" name="sourceUrl" value="${esc(c.sourceUrl)}" placeholder="https://..."></label>
        <label class="check"><input type="checkbox" name="active" ${c.active ? "checked" : ""}> Active listing</label></div>
        <button class="button primary" type="submit">Save vehicle</button></form>`;
        document.querySelector("#closeEditor").onclick = () => editor.innerHTML = "";
        editor.scrollIntoView({behavior:"smooth", block:"start"});
        attachForm("fleetForm", async data => {
            ["seats","rate","deposit","kmLimit"].forEach(k => data[k] = Number(data[k]));
            data.active = Boolean(data.active);
            await api("/admin/cars" + (car ? "/" + car.id : ""), car ? "PUT" : "POST", data);
            notify("Vehicle saved"); render();
        });
    }
    document.querySelector("#addVehicle").onclick = () => edit();
    document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => edit(cars.find(c => c.id === Number(b.dataset.edit))));
    document.querySelectorAll("[data-archive]").forEach(b => b.onclick = async () => {
        if (!confirm("Archive this listing? Historical bookings remain.")) return;
        try { await api("/admin/cars/" + b.dataset.archive, "DELETE"); notify("Vehicle archived"); render(); }
        catch (error) { notify(error.message, true); }
    });
}

async function adminBookings(body) {
    const bookings = await api("/admin/bookings");
    body.innerHTML = `${heading("Operations", "Booking management.", "Approve, cancel, release and return vehicles.")}
        <div class="panel"><label>Filter by status<select id="adminStatus"><option value="">All statuses</option>${options(["PENDING","CONFIRMED","ACTIVE","COMPLETED","CANCELLED"])}</select></label><div id="bookingTable"></div></div>`;
    function refresh() {
        const filter = document.querySelector("#adminStatus").value;
        document.querySelector("#bookingTable").innerHTML = bookingTable(bookings.filter(b => !filter || b.status === filter));
        bindBookingActions();
    }
    document.querySelector("#adminStatus").onchange = refresh;
    refresh();
}

async function customersPage(body) {
    const customers = await api("/admin/customers");
    body.innerHTML = `${heading("Accounts", "Customers.", "Review profiles and demo licence verification requests.")}
        <div class="panel table-wrap"><table><thead><tr><th>Customer</th><th>Email</th><th>Mobile</th><th>Verification</th><th>Action</th></tr></thead><tbody>
        ${customers.map(c => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.email) + '</td><td>' + esc(c.phone) + '</td><td>' + statusBadge(c.licenceStatus) + '</td><td>' + (c.licenceStatus === "PENDING" ?
        '<button class="button primary mini" data-customer="' + c.id + '" data-verify="VERIFIED">Verify demo</button> <button class="button outline mini" data-customer="' + c.id + '" data-verify="REJECTED">Reject</button>' : "—") + '</td></tr>').join("")}</tbody></table></div>
        <p class="fine-print">Demo review only — no actual documents are collected or verified.</p>`;
    document.querySelectorAll("[data-verify]").forEach(b => b.onclick = async () => {
        try { await api("/admin/customers/" + b.dataset.customer + "/licence", "PUT", {status: b.dataset.verify}); notify("Verification updated"); render(); }
        catch (error) { notify(error.message, true); }
    });
}

async function paymentsPage(body) {
    const bookings = await api("/admin/bookings");
    body.innerHTML = `${heading("Finance", "Payments & invoices.", "Review demo collections, deposits and refunds.")}
        <div class="notice">All payments and refunds are simulated. No real money is handled.</div>
        <div class="panel table-wrap">${bookings.length ? '<table><thead><tr><th>Booking</th><th>Customer</th><th>Rent</th><th>Deposit</th><th>Total</th><th>Payment</th><th>Receipt</th></tr></thead><tbody>' +
        bookings.map(b => '<tr><td>VL-' + b.id + '</td><td>' + esc(b.customerName) + '</td><td>' + money(b.dailyRate*b.days) + '</td><td>' + money(b.deposit) + '</td><td>' + money(b.total) + '</td><td>' + statusBadge(b.payment) + '</td><td><a href="/api/bookings/' + b.id + '/receipt">Download ↓</a></td></tr>').join("") + '</tbody></table>' : empty("Payments appear after a customer books.")}</div>`;
}

async function calendarPage(body) {
    const [cars, bookings] = await Promise.all([api("/admin/cars"), api("/admin/bookings")]);
    body.innerHTML = `${heading("Operations", "Rental calendar.", "View reservations over seven days.")}
        <div class="panel"><label>Week starting <input type="date" id="calendarStart" value="${today()}"></label>
        <div class="table-wrap" id="calendarGrid"></div><p class="fine-print">Blue cells represent pending or confirmed bookings; green represents active rentals.</p></div>`;
    function draw() {
        const start = document.querySelector("#calendarStart").value;
        if (!start) return;
        const dates = Array.from({length:7}, (_,i) => {
            const date = new Date(start + "T12:00:00Z");
            date.setUTCDate(date.getUTCDate() + i); return date.toISOString().slice(0,10);
        });
        document.querySelector("#calendarGrid").innerHTML = '<table class="calendar-table"><thead><tr><th>Vehicle</th>' +
            dates.map(day => '<th>' + dateLabel(day) + '</th>').join("") + '</tr></thead><tbody>' + cars.filter(c => c.active).map(c =>
            '<tr><td><strong>' + esc(c.name) + '</strong><br><small>' + esc(c.city) + '</small></td>' + dates.map(day => {
                const b = bookings.find(b => b.carId === c.id && ["PENDING","CONFIRMED","ACTIVE"].includes(b.status) && b.pickup <= day && b.returnDate > day);
                return b ? '<td><span class="cal-slot ' + (b.status === "ACTIVE" ? "slot-active" : "") + '">VL-' + b.id + '</span></td>' : '<td><span class="free">Free</span></td>';
            }).join("") + '</tr>').join("") + '</tbody></table>';
    }
    document.querySelector("#calendarStart").onchange = draw;
    draw();
}

async function reportsPage(body, month = "") {
    const [cars, bookings] = await Promise.all([api("/admin/cars"), api("/admin/bookings")]);
    const selected = bookings.filter(b => !month || b.pickup.startsWith(month));
    const real = selected.filter(b => ["CONFIRMED","ACTIVE","COMPLETED"].includes(b.status));
    const completed = selected.filter(b => b.status === "COMPLETED");
    const revenue = real.reduce((sum,b) => sum + b.dailyRate*b.days,0);
    const activeCars = cars.filter(c => c.active).length;
    const utilisation = activeCars ? Math.round(bookings.filter(b => b.status === "ACTIVE").length / activeCars * 100) : 0;
    const byCity = cities.map(city => ({city, count: real.filter(b => b.city === city).length,
        revenue: real.filter(b => b.city === city).reduce((sum,b) => sum + b.dailyRate*b.days,0)}));
    const popular = cars.map(c => ({name: c.name + " · " + c.city,count: real.filter(b => b.carId === c.id).length}))
        .sort((a,b) => b.count-a.count).slice(0,5);
    const peak = Math.max(1,...byCity.map(c => c.revenue));
    body.innerHTML = `${heading("Analytics", "Fleet performance.", "Booking and revenue reports calculated from stored demo records.")}
        <label class="month-filter">Pickup month (optional)<input type="month" id="reportMonth" value="${esc(month)}"></label>
        <div class="kpi-grid">${kpi("Bookings",selected.length,"▤")}${kpi("Completed",completed.length,"✓")}${kpi("Rent revenue",money(revenue),"₹")}${kpi("Live utilisation",utilisation+"%","◉")}</div>
        <div class="report-grid"><div class="panel"><h2>Revenue by city</h2>${byCity.map(c => '<div class="bar-row"><div><span>' + esc(c.city) + '</span><strong>' + money(c.revenue) + '</strong></div><progress value="' + c.revenue + '" max="' + peak + '"></progress></div>').join("")}</div>
        <div class="panel"><h2>Popular vehicles</h2>${popular.map(c => '<div class="total-row"><span>' + esc(c.name) + '</span><strong>' + c.count + '</strong></div>').join("")}</div></div>
        <button class="button primary mt" id="exportReport">Download city report (CSV)</button>`;
    document.querySelector("#reportMonth").onchange = event => reportsPage(body, event.target.value);
    document.querySelector("#exportReport").onclick = () => {
        const csv = "City,Bookings,Rental revenue INR\n" + byCity.map(c => c.city+","+c.count+","+c.revenue).join("\n");
        const url = URL.createObjectURL(new Blob([csv], {type:"text/csv"}));
        const a = document.createElement("a"); a.href = url; a.download = "velora-report.csv"; a.click(); URL.revokeObjectURL(url);
    };
}

async function adminPage(route) {
    if (session.user?.role !== "ADMIN") { go("#login"); return; }
    const body = adminHeader(route);
    const pages = {
        "admin": adminDashboard, "admin/fleet": fleetPage, "admin/bookings": adminBookings,
        "admin/customers": customersPage, "admin/payments": paymentsPage,
        "admin/calendar": calendarPage, "admin/reports": reportsPage
    };
    await (pages[route] || adminDashboard)(body);
}
