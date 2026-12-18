package com.velora.service;

import com.velora.model.Account;
import com.velora.repository.AccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;

@Service
public class AuthService {
    private final AccountRepository accounts;
    private final SecureRandom random = new SecureRandom();

    public AuthService(AccountRepository accounts) {
        this.accounts = accounts;
    }

    public String hashPassword(String password) {
        byte[] salt = new byte[16];
        random.nextBytes(salt);
        return Base64.getEncoder().encodeToString(salt) + ":"
                + Base64.getEncoder().encodeToString(derive(password, salt));
    }

    private byte[] derive(String password, byte[] salt) {
        try {
            var spec = new PBEKeySpec(password.toCharArray(), salt, 210000, 256);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (Exception e) {
            throw new IllegalStateException("Password hashing failed", e);
        }
    }

    public boolean matches(String password, String storedHash) {
        if (password == null || password.length() > 128) {
            return false;
        }
        String[] parts = storedHash.split(":");
        return MessageDigest.isEqual(derive(password, Base64.getDecoder().decode(parts[0])),
                Base64.getDecoder().decode(parts[1]));
    }

    public Account current(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("accountId") == null) {
            return null;
        }
        return accounts.findById((Long) session.getAttribute("accountId")).orElse(null);
    }

    public Account require(HttpServletRequest request, String role) {
        Account account = current(request);
        if (account == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in first.");
        }
        if (role != null && !role.equals(account.role())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        return account;
    }

    public String csrfToken(HttpServletRequest request) {
        HttpSession session = request.getSession();
        if (session.getAttribute("csrf") == null) {
            session.setAttribute("csrf", UUID.randomUUID().toString());
        }
        return (String) session.getAttribute("csrf");
    }

    public void checkCsrf(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        String token = request.getHeader("X-CSRF-Token");
        if (session == null || token == null || !token.equals(session.getAttribute("csrf"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Refresh the page and try again.");
        }
    }
}
