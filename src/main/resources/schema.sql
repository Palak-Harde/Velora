CREATE TABLE IF NOT EXISTS accounts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(200) NOT NULL,
    role VARCHAR(20) NOT NULL,
    licence_status VARCHAR(20) NOT NULL DEFAULT 'NOT_REQUESTED'
);

CREATE TABLE IF NOT EXISTS cars (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(40) NOT NULL,
    category VARCHAR(25) NOT NULL,
    fuel VARCHAR(20) NOT NULL,
    transmission VARCHAR(20) NOT NULL,
    seats INT NOT NULL,
    rate INT NOT NULL,
    deposit INT NOT NULL,
    km_limit INT NOT NULL,
    image VARCHAR(200) NOT NULL,
    source_url VARCHAR(500) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    account_id BIGINT NOT NULL,
    car_id BIGINT NOT NULL,
    pickup_date DATE NOT NULL,
    return_date DATE NOT NULL,
    days INT NOT NULL,
    daily_rate INT NOT NULL,
    deposit INT NOT NULL,
    total INT NOT NULL,
    status VARCHAR(20) NOT NULL,
    payment VARCHAR(30) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id),
    FOREIGN KEY (car_id) REFERENCES cars(id)
);

CREATE TABLE IF NOT EXISTS favourites (
    account_id BIGINT NOT NULL,
    car_id BIGINT NOT NULL,
    PRIMARY KEY (account_id, car_id),
    FOREIGN KEY (account_id) REFERENCES accounts(id),
    FOREIGN KEY (car_id) REFERENCES cars(id)
);
