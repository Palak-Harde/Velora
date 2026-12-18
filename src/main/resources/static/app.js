let rendering = false;
let needsRender = false;

async function render() {
    if (rendering) { needsRender = true; return; }
    rendering = true;
    try {
        const hash = location.hash.slice(1) || "home";
        const [route, query = ""] = hash.split("?");
        const params = new URLSearchParams(query);
        window.scrollTo({ top: 0, behavior: "instant" });
        if (route.startsWith("admin")) {
            await adminPage(route);
        } else {
            customerHeader(route);
            if (route === "home") await homePage();
            else if (route === "cars") await listingPage(params);
            else if (route.startsWith("car/")) await detailPage(Number(route.split("/")[1]));
            else if (route.startsWith("book/")) await bookingPage(Number(route.split("/")[1]));
            else if (route === "checkout") await checkoutPage();
            else if (route === "bookings") await bookingsPage();
            else if (route === "login") loginPage();
            else if (route === "register") loginPage(true);
            else if (route === "profile") await profilePage();
            else if (route === "guide") guidePage();
            else go("#home");
        }
    } catch (error) {
        const target = document.querySelector("#adminBody") || app;
        target.innerHTML = '<div class="container section"><div class="notice">' + esc(error.message) +
            '</div><a href="#home" class="button outline">Back to home</a></div>';
    } finally {
        rendering = false;
        if (needsRender) { needsRender = false; render(); }
    }
}

window.addEventListener("hashchange", render);
loadSession().then(render).catch(error => {
    app.innerHTML = '<div class="container section"><p>' + esc(error.message) + '</p><button class="button outline" onclick="location.reload()">Retry</button></div>';
});
