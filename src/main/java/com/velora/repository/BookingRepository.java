package com.velora.repository;

import com.velora.model.Booking;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public class BookingRepository {
    private final JdbcTemplate jdbc;

    public BookingRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final String SELECT = """
            SELECT b.*, c.name AS car_name, c.city, c.image, a.name AS customer_name
            FROM bookings b JOIN cars c ON b.car_id=c.id
            JOIN accounts a ON b.account_id=a.id
            """;

    private final RowMapper<Booking> mapper = (rs, row) -> new Booking(
            rs.getLong("id"), rs.getLong("account_id"), rs.getLong("car_id"),
            rs.getString("car_name"), rs.getString("city"), rs.getString("image"),
            rs.getString("customer_name"), rs.getDate("pickup_date").toLocalDate(),
            rs.getDate("return_date").toLocalDate(), rs.getInt("days"),
            rs.getInt("daily_rate"), rs.getInt("deposit"), rs.getInt("total"),
            rs.getString("status"), rs.getString("payment")
    );

    public List<Booking> findAll() {
        return jdbc.query(SELECT + " ORDER BY b.id DESC", mapper);
    }

    public List<Booking> forCustomer(long accountId) {
        return jdbc.query(SELECT + " WHERE b.account_id=? ORDER BY b.id DESC",
                mapper, accountId);
    }

    public Optional<Booking> findById(long id) {
        return jdbc.query(SELECT + " WHERE b.id=?", mapper, id).stream().findFirst();
    }

    public boolean overlaps(long carId, LocalDate pickup, LocalDate end) {
        Integer count = jdbc.queryForObject("""
                SELECT COUNT(*) FROM bookings
                WHERE car_id=? AND status IN ('PENDING','CONFIRMED','ACTIVE')
                AND pickup_date < ? AND return_date > ?
                """, Integer.class, carId, end, pickup);
        return count != null && count > 0;
    }

    public long add(long accountId, long carId, LocalDate pickup, LocalDate end,
                    int days, int rate, int deposit, int total) {
        var key = new org.springframework.jdbc.support.GeneratedKeyHolder();
        jdbc.update(connection -> {
            var statement = connection.prepareStatement("""
                    INSERT INTO bookings(account_id,car_id,pickup_date,return_date,days,
                        daily_rate,deposit,total,status,payment)
                    VALUES (?,?,?,?,?,?,?,?, 'PENDING','DEMO_PAID')
                    """, new String[]{"id"});
            statement.setLong(1, accountId);
            statement.setLong(2, carId);
            statement.setDate(3, java.sql.Date.valueOf(pickup));
            statement.setDate(4, java.sql.Date.valueOf(end));
            statement.setInt(5, days);
            statement.setInt(6, rate);
            statement.setInt(7, deposit);
            statement.setInt(8, total);
            return statement;
        }, key);
        return key.getKey().longValue();
    }

    public boolean changeStatus(long id, String from, String to, String payment) {
        return jdbc.update("""
                UPDATE bookings SET status=?, payment=? WHERE id=? AND status=?
                """, to, payment, id, from) == 1;
    }
}
