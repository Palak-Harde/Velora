package com.velora;

import com.velora.model.Car;
import com.velora.repository.AccountRepository;
import com.velora.repository.CarRepository;
import com.velora.repository.BookingRepository;
import com.velora.service.BookingService;
import java.time.LocalDate;
import com.velora.service.AuthService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class Seed implements CommandLineRunner {
    private final CarRepository cars;
    private final AccountRepository accounts;
    private final AuthService auth;
    private final BookingRepository bookings;

    public Seed(CarRepository cars, AccountRepository accounts, AuthService auth, BookingRepository bookings) {
        this.cars = cars;
        this.accounts = accounts;
        this.auth = auth;
        this.bookings = bookings;
    }

    @Override
    public void run(String... args) {
        if (accounts.findByEmail("admin@velora.demo").isEmpty()) {
            accounts.add("Demo Administrator", "admin@velora.demo", "9000000001",
                    auth.hashPassword("Admin@123"), "ADMIN", "NOT_REQUESTED");
        }
        if (accounts.findByEmail("customer@velora.demo").isEmpty()) {
            accounts.add("Demo Customer", "customer@velora.demo", "9000000002",
                    auth.hashPassword("Drive@123"), "CUSTOMER", "VERIFIED");
        }
        if (!cars.findAll().isEmpty()) {
            return;
        }

        String indore = "https://indoredealsonwheels.com/fleet";
        String delhi = "https://selfdrivedelhi.in/pricing/";
        String mumbai = "https://friendscar.in/";
        String bengaluru = "https://onroadz.com/bangalore-cars-tariff/";
        String hyderabad = "https://onroadz.com/telangana-weekday-tariff/";

        add("BMW 5 Series", "Hyderabad", "Luxury", "Diesel", "Automatic", 5, 16000, 50000, 120,
                "bmw.jpg", "https://ridehire.in/explore-vehicles/bmw-5-series-g30/self-drive");
        add("Toyota Fortuner", "Indore", "SUV", "Diesel", "Automatic", 7, 15000, 25000, 250,
                "fortuner.jpg", indore);
        add("Mahindra Thar", "Indore", "SUV", "Diesel", "Manual", 4, 4500, 12000, 250,
                "thar.jpg", indore);
        add("Hyundai Creta", "Indore", "SUV", "Diesel", "Manual", 5, 3499, 10000, 250,
                "creta.jpg", "https://www.rivocars.in/car-rental/indore");
        add("Maruti Suzuki Swift", "Indore", "Hatchback", "Petrol", "Manual", 5, 2500, 10000, 250,
                "swift.jpg", indore);
        add("Kia Seltos", "Indore", "SUV", "Diesel", "Manual", 5, 4000, 12000, 250,
                "seltos.jpg", indore);
        add("Maruti Suzuki Swift", "Delhi NCR", "Hatchback", "Petrol", "Manual", 5, 1799, 5000, 0,
                "swift.jpg", delhi);
        add("Hyundai Creta", "Delhi NCR", "SUV", "Petrol", "Automatic", 5, 4000, 10000, 0,
                "creta.jpg", delhi);
        add("Mahindra Thar", "Delhi NCR", "SUV", "Diesel", "Manual", 4, 4299, 12000, 0,
                "thar.jpg", "https://selfdrivedelhi.in/cars/mahindra-thar/");
        add("BMW 520d", "Mumbai", "Luxury", "Diesel", "Automatic", 5, 12000, 40000, 300,
                "bmw.jpg", mumbai);
        add("Mercedes-Benz GLE", "Mumbai", "Luxury", "Diesel", "Automatic", 5, 16000, 50000, 300,
                "gle.jpg", mumbai);
        add("Audi A4", "Mumbai", "Luxury", "Petrol", "Automatic", 5, 15000, 40000, 300,
                "audi.jpg", mumbai);
        add("Toyota Fortuner", "Mumbai", "SUV", "Diesel", "Automatic", 7, 12000, 25000, 300,
                "fortuner.jpg", mumbai);
        add("Hyundai Creta", "Mumbai", "SUV", "Petrol", "Manual", 5, 3500, 10000, 300,
                "creta.jpg", mumbai);
        add("Maruti Suzuki Swift", "Mumbai", "Hatchback", "Petrol", "Manual", 5, 2500, 5000, 300,
                "swift.jpg", mumbai);
        add("Maruti Suzuki Swift", "Bengaluru", "Hatchback", "Petrol", "Manual", 5, 2500, 5000, 300,
                "swift.jpg", bengaluru);
        add("Hyundai Creta", "Bengaluru", "SUV", "Diesel", "Manual", 5, 4000, 10000, 300,
                "creta.jpg", bengaluru);
        add("Mahindra Thar", "Bengaluru", "SUV", "Diesel", "Manual", 4, 7000, 15000, 200,
                "thar.jpg", bengaluru);
        add("Maruti Suzuki Swift", "Hyderabad", "Hatchback", "Petrol", "Manual", 5, 1800, 5000, 300,
                "swift.jpg", hyderabad);
        add("Mercedes-Benz S-Class", "Hyderabad", "Luxury", "Petrol", "Automatic", 5, 30000, 75000, 120,
                "sclass.jpg", "https://ridehire.in/explore-vehicles/mercedes-benz-s-class-w222/self-drive");
        add("BMW M2 Competition", "Hyderabad", "Luxury", "Petrol", "Automatic", 4, 45000, 100000, 120,
                "m2.jpg", "https://ridehire.in/explore-vehicles/bmw-m2-comp/self-drive");

        // A few fictional reservations make the initial dashboard useful.
        long customer = accounts.findByEmail("customer@velora.demo").orElseThrow().id();
        LocalDate today = BookingService.today();
        seedBooking(customer, cars.findAll().get(18), today.minusDays(10), 3, "COMPLETED");
        seedBooking(customer, cars.findAll().get(19), today.plusDays(3), 2, "CONFIRMED");
        seedBooking(customer, cars.findAll().get(20), today, 2, "ACTIVE");
    }

    private void seedBooking(long customer, Car car, LocalDate pickup, int days, String status) {
        long id = bookings.add(customer, car.id(), pickup, pickup.plusDays(days),
                days, car.rate(), car.deposit(), car.rate() * days + car.deposit());
        bookings.changeStatus(id, "PENDING", status,
                status.equals("COMPLETED") ? "DEPOSIT_REFUNDED" : "DEMO_PAID");
    }

    private void add(String name, String city, String category, String fuel, String transmission,
                     int seats, int rate, int deposit, int kmLimit, String image, String source) {
        cars.add(new Car(0, name, city, category, fuel, transmission, seats,
                rate, deposit, kmLimit, image, source, true));
    }
}
