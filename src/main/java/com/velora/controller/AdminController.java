package com.velora.controller;

import com.velora.model.Account;
import com.velora.model.Booking;
import com.velora.model.Car;
import com.velora.repository.AccountRepository;
import com.velora.repository.BookingRepository;
import com.velora.repository.CarRepository;
import com.velora.service.AuthService;
import com.velora.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final CarRepository cars;
    private final BookingRepository bookings;
    private final AccountRepository accounts;
    private final BookingService service;
    private final AuthService auth;

    public AdminController(CarRepository cars, BookingRepository bookings, AccountRepository accounts,
                           BookingService service, AuthService auth) {
        this.cars = cars;
        this.bookings = bookings;
        this.accounts = accounts;
        this.service = service;
        this.auth = auth;
    }

    @GetMapping("/cars")
    public List<Car> fleet(HttpServletRequest request) {
        auth.require(request, "ADMIN");
        return cars.findAll();
    }

    @PostMapping("/cars")
    public Map<String, String> add(@RequestBody Car car, HttpServletRequest request) {
        auth.require(request, "ADMIN");
        validate(car);
        cars.add(car);
        return Map.of("message", "Vehicle added");
    }

    @PutMapping("/cars/{id}")
    public Map<String, String> update(@PathVariable long id, @RequestBody Car car,
                                      HttpServletRequest request) {
        auth.require(request, "ADMIN");
        validate(car);
        if (!cars.update(id, car)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found");
        }
        return Map.of("message", "Vehicle updated");
    }

    @DeleteMapping("/cars/{id}")
    public Map<String, String> archive(@PathVariable long id, HttpServletRequest request) {
        auth.require(request, "ADMIN");
        if (!cars.archive(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found");
        }
        return Map.of("message", "Vehicle archived");
    }

    @GetMapping("/bookings")
    public List<Booking> allBookings(HttpServletRequest request) {
        auth.require(request, "ADMIN");
        return bookings.findAll();
    }

    @PostMapping("/bookings/{id}/{action}")
    public Booking advance(@PathVariable long id, @PathVariable String action,
                           HttpServletRequest request) {
        Account admin = auth.require(request, "ADMIN");
        return action.equals("CANCEL") ? service.cancel(id, admin) : service.advance(id, action);
    }

    @GetMapping("/customers")
    public List<Account.View> customers(HttpServletRequest request) {
        auth.require(request, "ADMIN");
        return accounts.customers();
    }

    @PutMapping("/customers/{id}/licence")
    public Account.View verify(@PathVariable long id, @RequestBody Map<String, String> body,
                               HttpServletRequest request) {
        auth.require(request, "ADMIN");
        Account customer = accounts.findById(id).filter(a -> a.role().equals("CUSTOMER"))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        String status = body.get("status");
        if (status == null || !Set.of("VERIFIED", "REJECTED").contains(status)
                || !customer.licenceStatus().equals("PENDING")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending demo requests can be reviewed.");
        }
        accounts.licenceStatus(id, status);
        return accounts.findById(id).orElseThrow().view();
    }

    private void validate(Car car) {
        if (car.name() == null || car.name().isBlank() || car.name().length() > 100
                || car.city() == null || !Set.of("Delhi NCR", "Mumbai", "Bengaluru", "Hyderabad", "Indore").contains(car.city())
                || car.category() == null || !Set.of("Hatchback", "SUV", "Luxury", "Sedan").contains(car.category())
                || car.fuel() == null || !Set.of("Petrol", "Diesel", "Electric").contains(car.fuel())
                || car.transmission() == null || !Set.of("Manual", "Automatic").contains(car.transmission())
                || car.seats() < 2 || car.seats() > 9 || car.rate() < 100 || car.rate() > 200000
                || car.deposit() < 0 || car.deposit() > 1000000 || car.kmLimit() < 0 || car.kmLimit() > 1000
                || car.image() == null || !car.image().matches("[a-z0-9-]+\\.jpg")
                || car.sourceUrl() == null || car.sourceUrl().length() > 500
                || (!car.sourceUrl().isBlank() && !car.sourceUrl().startsWith("https://"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please check all vehicle fields.");
        }
    }
}
