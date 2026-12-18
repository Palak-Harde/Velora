package com.velora.repository;

import com.velora.model.Car;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class CarRepository {
    private final JdbcTemplate jdbc;

    public CarRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private final RowMapper<Car> mapper = (rs, row) -> new Car(
            rs.getLong("id"), rs.getString("name"), rs.getString("city"),
            rs.getString("category"), rs.getString("fuel"),
            rs.getString("transmission"), rs.getInt("seats"),
            rs.getInt("rate"), rs.getInt("deposit"), rs.getInt("km_limit"),
            rs.getString("image"), rs.getString("source_url"), rs.getBoolean("active")
    );

    public List<Car> findAll() {
        return jdbc.query("SELECT * FROM cars ORDER BY id", mapper);
    }

    public Optional<Car> findById(long id) {
        return jdbc.query("SELECT * FROM cars WHERE id = ?", mapper, id)
                .stream().findFirst();
    }

    public Optional<Car> lockById(long id) {
        return jdbc.query("SELECT * FROM cars WHERE id = ? FOR UPDATE", mapper, id)
                .stream().findFirst();
    }

    public void add(Car car) {
        jdbc.update("""
                INSERT INTO cars (name, city, category, fuel, transmission, seats,
                                  rate, deposit, km_limit, image, source_url, active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, car.name(), car.city(), car.category(), car.fuel(),
                car.transmission(), car.seats(), car.rate(), car.deposit(),
                car.kmLimit(), car.image(), car.sourceUrl(), car.active());
    }

    public boolean update(long id, Car car) {
        return jdbc.update("""
                UPDATE cars SET name=?, city=?, category=?, fuel=?, transmission=?,
                    seats=?, rate=?, deposit=?, km_limit=?, image=?, source_url=?, active=?
                WHERE id=?
                """, car.name(), car.city(), car.category(), car.fuel(),
                car.transmission(), car.seats(), car.rate(), car.deposit(),
                car.kmLimit(), car.image(), car.sourceUrl(), car.active(), id) == 1;
    }

    // Archive rather than remove a vehicle with historical bookings.
    public boolean archive(long id) {
        return jdbc.update("UPDATE cars SET active=false WHERE id=?", id) == 1;
    }

    public List<Long> favourites(long accountId) {
        return jdbc.queryForList("SELECT car_id FROM favourites WHERE account_id=?",
                Long.class, accountId);
    }

    public boolean toggleFavourite(long accountId, long carId) {
        if (jdbc.update("DELETE FROM favourites WHERE account_id=? AND car_id=?",
                accountId, carId) == 1) {
            return false;
        }
        jdbc.update("INSERT INTO favourites(account_id, car_id) VALUES (?, ?)",
                accountId, carId);
        return true;
    }
}
