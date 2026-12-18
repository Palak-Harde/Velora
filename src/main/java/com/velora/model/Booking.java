package com.velora.model;

import java.time.LocalDate;

public record Booking(
        long id,
        long accountId,
        long carId,
        String carName,
        String city,
        String image,
        String customerName,
        LocalDate pickup,
        LocalDate returnDate,
        int days,
        int dailyRate,
        int deposit,
        int total,
        String status,
        String payment
) {
}
