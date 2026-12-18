package com.velora.controller;

import com.velora.model.Booking;
import com.velora.repository.BookingRepository;
import com.velora.service.AuthService;
import com.velora.service.BookingService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class BookingController {
    private final BookingRepository bookings;
    private final BookingService service;
    private final AuthService auth;

    public BookingController(BookingRepository bookings, BookingService service, AuthService auth) {
        this.bookings = bookings;
        this.service = service;
        this.auth = auth;
    }

    public record Form(long carId, LocalDate pickup, LocalDate returnDate) {}

    @GetMapping("/quote")
    public BookingService.Quote quote(@RequestParam long carId, @RequestParam LocalDate pickup,
                                      @RequestParam LocalDate end) {
        return service.quote(carId, pickup, end);
    }

    @PostMapping("/bookings")
    public Booking reserve(@RequestBody Form form, HttpServletRequest request) {
        var account = auth.require(request, "CUSTOMER");
        return service.reserve(account.id(), form.carId(), form.pickup(), form.returnDate());
    }

    @GetMapping("/bookings")
    public List<Booking> mine(HttpServletRequest request) {
        return bookings.forCustomer(auth.require(request, "CUSTOMER").id());
    }

    @PostMapping("/bookings/{id}/cancel")
    public Booking cancel(@PathVariable long id, HttpServletRequest request) {
        return service.cancel(id, auth.require(request, null));
    }

    @GetMapping("/bookings/{id}/receipt")
    public ResponseEntity<String> receipt(@PathVariable long id, HttpServletRequest request) {
        Booking b = service.forAccount(id, auth.require(request, null));
        String content = """
                VELORA RENTAL SUMMARY (DEMO)
                Reference: VL-%06d
                Vehicle: %s
                Location: %s
                Pickup: %s
                Return: %s
                Rental: INR %d
                Refundable deposit: INR %d
                Total: INR %d
                Booking: %s
                Payment: %s
                No actual payment has been collected.
                """.formatted(b.id(), b.carName(), b.city(), b.pickup(), b.returnDate(),
                b.days() * b.dailyRate(), b.deposit(), b.total(), b.status(), b.payment());
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=velora-receipt-" + id + ".txt")
                .contentType(MediaType.TEXT_PLAIN).body(content);
    }
}
