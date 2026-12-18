const app = document.querySelector("#app");
const header = document.querySelector("#header");
const footer = document.querySelector("#footer");
const cities = ["Delhi NCR", "Mumbai", "Bengaluru", "Hyderabad", "Indore"];
const categories = ["Hatchback", "Sedan", "SUV", "Luxury"];
const photoNames = ["bmw", "fortuner", "thar", "creta", "swift", "seltos",
    "gle", "audi", "sclass", "m2"];

let session = { user: null, csrf: "" };
let savedCars = [];
let toastTimer;
let pendingBooking = null;
let afterLogin = "#bookings";

const money = value => "₹" + Number(value).toLocaleString("en-IN");
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const imageUrl = value => "images/" + (photoNames.includes(String(value).replace(".jpg", ""))
    || /^[a-z0-9-]+\.jpg$/.test(value) ? encodeURIComponent(value) : "bmw.jpg");
const today = () => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
}).format(new Date());
const datePlus = (days) => {
    const date = new Date(today() + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
};
const dateLabel = value => new Date(value + "T12:00:00").toLocaleDateString("en-IN",
    { day: "numeric", month: "short", year: "numeric" });
const options = (items, current = "") => items.map(item =>
    '<option value="' + esc(item) + '"' + (item === current ? " selected" : "") + '>' + esc(item) + '</option>'
).join("");

async function api(path, method = "GET", body = null) {
    const headers = { "Accept": "application/json" };
    if (method !== "GET") headers["X-CSRF-Token"] = session.csrf;
    if (body) headers["Content-Type"] = "application/json";
    const response = await fetch("/api" + path, {
        method, headers, body: body ? JSON.stringify(body) : undefined
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || "Request failed. Please try again.");
    return data;
}

function notify(message, error = false) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.toggle("error", error);
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3500);
}

function go(route) {
    if (location.hash === route) render();
    else location.hash = route;
}

function logo() {
    return '<a class="logo" href="#home"><span class="logo-mark"><i></i><i></i><i></i></span> VELORA</a>';
}

function statusBadge(status) {
    const names = {
        PENDING: "Pending", CONFIRMED: "Confirmed", ACTIVE: "On rental", COMPLETED: "Completed",
        CANCELLED: "Cancelled", VERIFIED: "Verified", REJECTED: "Rejected",
        NOT_REQUESTED: "Not requested", DEMO_PAID: "Demo paid", DEMO_REFUNDED: "Demo refunded",
        DEPOSIT_REFUNDED: "Deposit refunded"
    };
    return '<span class="badge ' + esc(status.toLowerCase()) + '">' + esc(names[status] || status) + '</span>';
}

function cityOptions(selected = "") {
    return '<option value="">All cities</option>' + options(cities, selected);
}

function searchForm(city = "", pickup = "", end = "") {
    return `<form class="search-bar" id="searchForm">
        <label><span>Pickup city</span><select name="city">${cityOptions(city)}</select></label>
        <label><span>Pickup date</span><input type="date" name="pickup" min="${today()}" value="${esc(pickup)}"></label>
        <label><span>Return date</span><input type="date" name="end" min="${datePlus(1)}" value="${esc(end)}"></label>
        <button class="button primary" type="submit">Search cars <span>→</span></button>
    </form>`;
}

function bindSearch(form = document.querySelector("#searchForm")) {
    if (!form) return;
    form.addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        if (Boolean(data.pickup) !== Boolean(data.end) || (data.pickup && data.end <= data.pickup)) {
            notify("Choose a return date after pickup.", true);
            return;
        }
        const params = new URLSearchParams();
        Object.entries(data).forEach(([key, val]) => { if (val) params.set(key, val); });
        go("#cars?" + params.toString());
    });
}

async function loadSession() {
    session = await api("/session");
    if (session.user?.role === "CUSTOMER") savedCars = await api("/favourites");
    else savedCars = [];
}

async function logout() {
    try {
        await api("/logout", "POST");
        await loadSession();
        pendingBooking = null;
        go("#home");
        notify("Signed out.");
    } catch (error) { notify(error.message, true); }
}

function customerHeader(route) {
    const link = (name, to) => '<a class="' + (route === to ? "selected" : "") + '" href="#' + to + '">' + name + '</a>';
    header.innerHTML = `<div class="nav-wrap">${logo()}
        <button id="menuToggle" class="menu-toggle" aria-label="Open navigation">☰</button>
        <nav id="nav">${link("Home", "home")}${link("Explore cars", "cars")}
        ${link("Rental Guide", "guide")}${link("My bookings", "bookings")}
        ${session.user?.role === "CUSTOMER" ? link("Profile", "profile") : ""}</nav>
        <div class="nav-actions">${session.user ? '<button class="button outline" id="logout">Sign out</button>' :
            '<a class="button primary" href="#login">Sign in</a>'}</div></div>`;
    document.querySelector("#menuToggle").onclick = () => document.querySelector("#nav").classList.toggle("open");
    document.querySelector("#logout")?.addEventListener("click", logout);
    footer.innerHTML = `<div class="footer-inner"><div>${logo()}<p>Premium self-drive rentals across India.</p></div>
        <div><a href="#guide">Rental Guide</a> · <a href="#cars">Explore cars</a> · <a href="#bookings">My bookings</a>
        <p> © 2026 VELORA. All rights reserved. </p></div></div>`;
}

function carCard(car) {
    return `<article class="car-card">
        <div class="car-photo"><img src="${imageUrl(car.image)}" alt="${esc(car.name)}">
            <button class="heart ${savedCars.includes(car.id) ? "saved" : ""}" data-fav="${car.id}" aria-label="Save ${esc(car.name)}" aria-pressed="${savedCars.includes(car.id)}">${savedCars.includes(car.id) ? "♥" : "♡"}</button>
            <span class="photo-tag">${esc(car.category)}</span>
        </div>
        <div class="car-content">
            <h3>${esc(car.name)}</h3>
            <div class="car-specs"><span>◉ ${car.seats} seats</span><span>◈ ${esc(car.fuel)}</span><span>▤ ${esc(car.transmission)}</span></div>
            <div class="car-bottom"><div><small>${esc(car.city)}</small><strong>${money(car.rate)} <small>/ day</small></strong></div>
                <a class="button outline" href="#car/${car.id}">View details →</a></div>
        </div>
    </article>`;
}

function bindFavourites() {
    document.querySelectorAll("[data-fav]").forEach(button => button.onclick = async () => {
        if (session.user?.role !== "CUSTOMER") {
            afterLogin = location.hash || "#cars";
            go("#login");
            return;
        }
        const id = Number(button.dataset.fav);
        try {
            const result = await api("/favourites/" + id, "POST");
            if (result.saved) savedCars.push(id);
            else savedCars = savedCars.filter(value => value !== id);
            button.classList.toggle("saved", result.saved);
            button.textContent = result.saved ? "♥" : "♡";
            button.setAttribute("aria-pressed", result.saved);
            notify(result.saved ? "Saved to your favourites" : "Removed from favourites");
        } catch (error) { notify(error.message, true); }
    });
}

function customerRequired(destination) {
    if (session.user?.role === "CUSTOMER") return true;
    afterLogin = destination;
    go("#login");
    return false;
}

function heading(label, title, description) {
    return `<div class="page-heading"><div class="eyebrow">${esc(label)}</div>
        <h1>${esc(title)}</h1><p>${esc(description)}</p></div>`;
}

function empty(message) {
    return '<div class="empty">' + esc(message) + '</div>';
}

function attachForm(id, callback) {
    document.querySelector("#" + id)?.addEventListener("submit", async event => {
        event.preventDefault();
        const button = event.target.querySelector('button[type="submit"]');
        if (button) button.disabled = true;
        try {
            await callback(Object.fromEntries(new FormData(event.target)));
        } catch (error) {
            notify(error.message, true);
        } finally {
            if (button) button.disabled = false;
        }
    });
}
