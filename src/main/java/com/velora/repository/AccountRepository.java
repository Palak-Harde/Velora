package com.velora.repository;

import com.velora.model.Account;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class AccountRepository {
    private final JdbcTemplate jdbc;

    public AccountRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private final RowMapper<Account> mapper = (rs, row) -> new Account(
            rs.getLong("id"), rs.getString("name"), rs.getString("email"),
            rs.getString("phone"), rs.getString("password_hash"),
            rs.getString("role"), rs.getString("licence_status")
    );

    public Optional<Account> findByEmail(String email) {
        return jdbc.query("SELECT * FROM accounts WHERE email=?", mapper, email)
                .stream().findFirst();
    }

    public Optional<Account> findById(long id) {
        return jdbc.query("SELECT * FROM accounts WHERE id=?", mapper, id)
                .stream().findFirst();
    }

    public List<Account.View> customers() {
        return jdbc.query("SELECT * FROM accounts WHERE role='CUSTOMER' ORDER BY id DESC", mapper)
                .stream().map(Account::view).toList();
    }

    public void add(String name, String email, String phone, String hash,
                    String role, String licenceStatus) {
        jdbc.update("""
                INSERT INTO accounts(name,email,phone,password_hash,role,licence_status)
                VALUES (?, ?, ?, ?, ?, ?)
                """, name, email, phone, hash, role, licenceStatus);
    }

    public void updateProfile(long id, String name, String phone) {
        jdbc.update("UPDATE accounts SET name=?, phone=? WHERE id=?", name, phone, id);
    }

    public void licenceStatus(long id, String status) {
        jdbc.update("UPDATE accounts SET licence_status=? WHERE id=?", status, id);
    }
}
