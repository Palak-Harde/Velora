"""Smoke-test the running Velora demo with an isolated test database."""
import datetime
import json
import urllib.request
import urllib.error
import http.cookiejar

BASE = "http://127.0.0.1:8090/api"
TODAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date()
END = TODAY + datetime.timedelta(days=2)

class Client:
    def __init__(self):
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        self.token = self.request("/session")["csrf"]

    def request(self, path, method="GET", body=None, expected=200, csrf=True):
        headers = {"Accept": "application/json"}
        if method != "GET" and csrf:
            headers["X-CSRF-Token"] = self.token
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode()
        request = urllib.request.Request(BASE + path, data=data, method=method, headers=headers)
        try:
            with self.opener.open(request) as response:
                code, raw = response.status, response.read()
        except urllib.error.HTTPError as response:
            code, raw = response.code, response.read()
        assert code == expected, (path, code, raw[:300])
        try:
            return json.loads(raw)
        except ValueError:
            return raw.decode()

    def login(self, email, password):
        result = self.request("/login", "POST", {"email": email, "password": password})
        self.token = result["csrf"]
        return result["user"]

guest = Client()
cars = guest.request("/cars")
assert len(cars) == 21, len(cars)
assert len(set(c["city"] for c in cars)) == 5
assert all(c["sourceUrl"].startswith("https://") for c in cars)
guest.request("/admin/cars", expected=401)
guest.request("/register", "POST", {}, expected=403, csrf=False)
user = Client()
new_account = {"name": "Test Driver", "email": "test@example.demo",
               "phone": "9000000123", "password": "Test@12345"}
user.request("/register", "POST", new_account)
user.request("/register", "POST", new_account, expected=409)
account = user.login(new_account["email"], new_account["password"])
assert account["role"] == "CUSTOMER"
user.request("/admin/cars", expected=403)
user.request("/favourites/1", "POST")
assert 1 in user.request("/favourites")
user.request("/favourites/1", "POST")
assert not user.request("/favourites")
assert user.request("/licence-request", "POST")["licenceStatus"] == "PENDING"

admin = Client()
assert admin.login("admin@velora.demo", "Admin@123")["role"] == "ADMIN"
admin.request("/admin/customers/" + str(account["id"]) + "/licence", "PUT", {"status": "VERIFIED"})
car = cars[0]
quote = guest.request(f"/quote?carId={car['id']}&pickup={TODAY}&end={END}")
assert quote["total"] == car["rate"] * 2 + car["deposit"]
form = {"carId": car["id"], "pickup": str(TODAY), "returnDate": str(END)}
booking = user.request("/bookings", "POST", form)
assert booking["status"] == "PENDING"
bid = booking["id"]
user.request("/bookings", "POST", form, expected=409)
assert not [c for c in guest.request(f"/cars?pickup={TODAY}&end={END}") if c["id"] == car["id"]]
assert "DEMO" in user.request(f"/bookings/{bid}/receipt")
another = Client()
another.login("customer@velora.demo", "Drive@123")
another.request(f"/bookings/{bid}/receipt", expected=403)
assert admin.request(f"/admin/bookings/{bid}/APPROVE", "POST")["status"] == "CONFIRMED"
assert admin.request(f"/admin/bookings/{bid}/PICKUP", "POST")["status"] == "ACTIVE"
assert admin.request(f"/admin/bookings/{bid}/RETURN", "POST")["payment"] == "DEPOSIT_REFUNDED"
booking2 = user.request("/bookings", "POST", form)
assert user.request(f"/bookings/{booking2['id']}/cancel", "POST")["payment"] == "DEMO_REFUNDED"
vehicle = dict(car, name="Test car", active=True)
admin.request("/admin/cars", "POST", vehicle)
new_car = admin.request("/admin/cars")[-1]
admin.request(f"/admin/cars/{new_car['id']}", "PUT", dict(vehicle, rate=3210))
assert admin.request("/admin/cars")[-1]["rate"] == 3210
admin.request(f"/admin/cars/{new_car['id']}", "DELETE")
assert not admin.request("/admin/cars")[-1]["active"]
print("PASS: 21 fleet entries, 5 cities, CSRF, registration, access control, favourites, "
      "licence verification, quotes, availability and overlap prevention, receipt privacy, "
      "admin approval/pickup/return, cancellation, fleet add/edit/archive.")
