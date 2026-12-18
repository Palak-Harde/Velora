package com.velora.controller;

import com.velora.model.Account;
import com.velora.repository.AccountRepository;
import com.velora.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AccountController {
    private final AccountRepository accounts;
    private final AuthService auth;

    public AccountController(AccountRepository accounts, AuthService auth) {
        this.accounts = accounts;
        this.auth = auth;
    }

    public record Credentials(String email, String password) {}
    public record Registration(String name, String email, String phone, String password) {}
    public record Profile(String name, String phone) {}

    @GetMapping("/session")
    public Map<String, Object> session(HttpServletRequest request) {
        Account account = auth.current(request);
        Map<String, Object> response = new HashMap<>();
        response.put("user", account == null ? null : account.view());
        response.put("csrf", auth.csrfToken(request));
        return response;
    }

    @PostMapping("/register")
    public Account.View register(@RequestBody Registration form, HttpServletRequest request) {
        validateProfile(form.name(), form.phone());
        String email = email(form.email());
        if (form.password() == null || form.password().length() < 8 || form.password().length() > 128) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must contain 8-128 characters.");
        }
        try {
            accounts.add(form.name().trim(), email, form.phone().trim(),
                    auth.hashPassword(form.password()), "CUSTOMER", "NOT_REQUESTED");
        } catch (DuplicateKeyException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email is already registered.");
        }
        return accounts.findByEmail(email).orElseThrow().view();
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Credentials form, HttpServletRequest request) {
        var session = request.getSession();
        Integer failures = (Integer) session.getAttribute("failures");
        Long blockedUntil = (Long) session.getAttribute("blockedUntil");
        if (blockedUntil != null && blockedUntil > System.currentTimeMillis()) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Wait one minute and try again.");
        }
        if (blockedUntil != null) {
            session.removeAttribute("blockedUntil");
            failures = 0;
        }
        Account account = accounts.findByEmail(email(form.email())).orElse(null);
        if (account == null || !auth.matches(form.password(), account.passwordHash())) {
            int attempts = failures == null ? 1 : failures + 1;
            session.setAttribute("failures", attempts);
            if (attempts >= 5) {
                session.setAttribute("blockedUntil", System.currentTimeMillis() + 60000);
            }
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect email or password.");
        }
        request.changeSessionId();
        session.setAttribute("accountId", account.id());
        session.removeAttribute("failures");
        session.removeAttribute("blockedUntil");
        session.removeAttribute("csrf");
        return session(request);
    }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpServletRequest request) {
        request.getSession().invalidate();
        return Map.of("message", "Signed out.");
    }

    @PutMapping("/profile")
    public Account.View profile(@RequestBody Profile form, HttpServletRequest request) {
        Account user = auth.require(request, "CUSTOMER");
        validateProfile(form.name(), form.phone());
        accounts.updateProfile(user.id(), form.name().trim(), form.phone().trim());
        return accounts.findById(user.id()).orElseThrow().view();
    }

    @PostMapping("/licence-request")
    public Account.View requestLicence(HttpServletRequest request) {
        Account user = auth.require(request, "CUSTOMER");
        if (!user.licenceStatus().equals("VERIFIED")) {
            accounts.licenceStatus(user.id(), "PENDING");
        }
        return accounts.findById(user.id()).orElseThrow().view();
    }

    private String email(String value) {
        if (value == null || value.length() > 150 || !value.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid email.");
        }
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private void validateProfile(String name, String phone) {
        if (name == null || name.trim().length() < 2 || name.length() > 100
                || phone == null || !phone.matches("[0-9]{10}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Enter a name and 10-digit mobile number.");
        }
    }
}
