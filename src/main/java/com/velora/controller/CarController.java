package com.velora.controller;

import com.velora.model.Car;
import com.velora.repository.BookingRepository;
import com.velora.repository.CarRepository;
import com.velora.service.AuthService;
import com.velora.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CarController {
    private final CarRepository cars;
    private final BookingRepository bookings;
    private final BookingService service;
    private final AuthService auth;

    public CarController(CarRepository cars, BookingRepository bookings,
                         BookingService service, AuthService auth) {
        this.cars = cars;
        this.bookings = bookings;
        this.service = service;
        this.auth = auth;
    }

    @GetMapping("/cars")
    public List<Car> list(@RequestParam(required = false) String city,
                          @RequestParam(required = false) String category,
                          @RequestParam(required = false) LocalDate pickup,
                          @RequestParam(required = false) LocalDate end) {
        if ((pickup == null) != (end == null) || (pickup != null && !end.isAfter(pickup))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose valid dates.");
        }
        return cars.findAll().stream().filter(Car::active)
                .filter(c -> city == null || city.isBlank() || c.city().equals(city))
                .filter(c -> category == null || category.isBlank() || c.category().equals(category))
                .filter(c -> pickup == null || !bookings.overlaps(c.id(), pickup, end))
                .toList();
    }

    @GetMapping("/cars/{id}")
    public Car detail(@PathVariable long id) {
        return service.getCar(id);
    }

    @GetMapping("/favourites")
    public List<Long> favourites(HttpServletRequest request) {
        return cars.favourites(auth.require(request, "CUSTOMER").id());
    }

    @PostMapping("/favourites/{id}")
    public Map<String, Boolean> favourite(@PathVariable long id, HttpServletRequest request) {
        var user = auth.require(request, "CUSTOMER");
        service.getCar(id);
        return Map.of("saved", cars.toggleFavourite(user.id(), id));
    }
}
