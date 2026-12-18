package com.velora.service;

import com.velora.model.Account;
import com.velora.model.Booking;
import com.velora.model.Car;
import com.velora.repository.AccountRepository;
import com.velora.repository.BookingRepository;
import com.velora.repository.CarRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

@Service
public class BookingService {
    private final CarRepository cars;
    private final BookingRepository bookings;
    private final AccountRepository accounts;

    public BookingService(CarRepository cars, BookingRepository bookings,
                          AccountRepository accounts) {
        this.cars = cars;
        this.bookings = bookings;
        this.accounts = accounts;
    }

    public record Quote(long carId, LocalDate pickup, LocalDate returnDate,
                        int days, int rate, int rental, int deposit, int total) {
    }

    public static LocalDate today() {
        return LocalDate.now(ZoneId.of("Asia/Kolkata"));
    }

    public Car getCar(long id) {
        return cars.findById(id).filter(Car::active)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));
    }

    public Quote quote(long carId, LocalDate pickup, LocalDate end) {
        Car car = getCar(carId);
        return calculate(car, pickup, end);
    }

    private Quote calculate(Car car, LocalDate pickup, LocalDate end) {
        if (pickup == null || end == null || pickup.isBefore(today())
                || !end.isAfter(pickup) || ChronoUnit.DAYS.between(pickup, end) > 30) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Choose a future rental of 1 to 30 days.");
        }
        if (!car.active() || bookings.overlaps(car.id(), pickup, end)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This car is not available for these dates.");
        }
        int days = (int) ChronoUnit.DAYS.between(pickup, end);
        int rental = car.rate() * days;
        return new Quote(car.id(), pickup, end, days, car.rate(),
                rental, car.deposit(), rental + car.deposit());
    }

    @Transactional
    public Booking reserve(long accountId, long carId, LocalDate pickup, LocalDate end) {
        // Lock one vehicle before checking availability to prevent two simultaneous bookings.
        Car car = cars.lockById(carId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Car not found"));
        Quote quote = calculate(car, pickup, end);
        long id = bookings.add(accountId, carId, pickup, end, quote.days(),
                quote.rate(), quote.deposit(), quote.total());
        return find(id);
    }

    public Booking find(long id) {
        return bookings.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    public Booking forAccount(long id, Account account) {
        Booking booking = find(id);
        if (!account.role().equals("ADMIN") && booking.accountId() != account.id()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        return booking;
    }

    @Transactional
    public Booking cancel(long id, Account account) {
        Booking booking = forAccount(id, account);
        if (!booking.status().equals("PENDING") && !booking.status().equals("CONFIRMED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This booking cannot be cancelled.");
        }
        if (account.role().equals("CUSTOMER") && booking.pickup().isBefore(today())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Please contact the rental desk.");
        }
        change(booking, "CANCELLED", "DEMO_REFUNDED");
        return find(id);
    }

    @Transactional
    public Booking advance(long id, String action) {
        Booking booking = find(id);
        switch (action) {
            case "APPROVE" -> {
                Account account = accounts.findById(booking.accountId()).orElseThrow();
                if (!booking.status().equals("PENDING") || !account.licenceStatus().equals("VERIFIED")) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "A pending booking and verified customer are required.");
                }
                change(booking, "CONFIRMED", "DEMO_PAID");
            }
            case "PICKUP" -> {
                if (!booking.status().equals("CONFIRMED") || today().isBefore(booking.pickup())
                        || !today().isBefore(booking.returnDate())) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "Confirm the booking first; pickup must be within its booked dates.");
                }
                change(booking, "ACTIVE", "DEMO_PAID");
            }
            case "RETURN" -> {
                if (!booking.status().equals("ACTIVE")) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Only active rentals can be returned.");
                }
                change(booking, "COMPLETED", "DEPOSIT_REFUNDED");
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown action");
        }
        return find(id);
    }

    private void change(Booking booking, String status, String payment) {
        if (!bookings.changeStatus(booking.id(), booking.status(), status, payment)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Booking changed. Refresh and retry.");
        }
    }
}
