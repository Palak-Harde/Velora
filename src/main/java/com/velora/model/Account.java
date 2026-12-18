package com.velora.model;

public record Account(
        long id,
        String name,
        String email,
        String phone,
        String passwordHash,
        String role,
        String licenceStatus
) {
    public record View(long id, String name, String email, String phone,
                       String role, String licenceStatus) {
    }

    public View view() {
        return new View(id, name, email, phone, role, licenceStatus);
    }
}
