package com.velora.model;

public record Car(
        long id,
        String name,
        String city,
        String category,
        String fuel,
        String transmission,
        int seats,
        int rate,
        int deposit,
        int kmLimit,
        String image,
        String sourceUrl,
        boolean active
) {
}
