# StayEase – Hotel Room Booking System

A full-stack **Web-Based Hotel Room Booking System** built with **Java 17**, **Spring Boot**, **Spring MVC**, **Spring Data JPA (Hibernate)**, **Spring Security**, **Thymeleaf**, **Bootstrap 5**, and **MySQL**.

---

## Key Features
- **Public Storefront**: Home page with hero search (`Check-in`, `Check-out`, `Guests`, `Rooms`), featured hotels, popular destinations (Goa, Jaipur, Mumbai, Bengaluru), special offers, verified guest reviews, About, and Contact pages.
- **Hotels & Rooms Discovery**: Search and filter hotels by city, star rating, maximum price, and facilities; browse hotel galleries, room availability per selected dates, and guest reviews.
- **Double-Booking Prevention**: Real-time `/api/availability` check and server-side overlap validation (`checkIn < existingCheckOut && checkOut > existingCheckIn`) across room units, with automatic night & 12% GST calculation and unique `SE-YYYY-XXXXXX` booking IDs.
- **Simulated Academic Payment**: Choose between **Simulated Card**, **Simulated UPI**, or **Cash on Arrival**, generating transaction IDs and printable confirmation receipts.
- **Role-Based Security & Dashboards**:
  - **Customer Dashboard (`/dashboard`)**: View upcoming stays, booking history, payment status, cancel bookings, and manage profile (`/profile`).
  - **Admin Dashboard (`/admin`)**: View KPIs & revenue overview, add/edit/delete hotels, add rooms, update room prices & units, toggle room availability, approve/cancel bookings, and manage customer accounts.

---

## Database Schema (MySQL)
Run [database/stayease_mysql.sql](database/stayease_mysql.sql) in MySQL 8+ (or let Hibernate auto-create tables via `spring.jpa.hibernate.ddl-auto=update`):
- `users` (`id`, `full_name`, `email`, `password`, `phone`, `address`, `role`, `enabled`, `created_at`)
- `hotels` (`id`, `name`, `city`, `address`, `description`, `star_rating`, `facilities`, `image_url`, `gallery_images`, `contact_email`, `contact_phone`, `featured`, `created_at`)
- `rooms` (`id`, `hotel_id`, `room_number`, `room_type`, `price_per_night`, `max_guests`, `total_units`, `bed_type`, `size_sq_ft`, `facilities`, `description`, `image_url`, `available`)
- `bookings` (`id`, `booking_code`, `user_id`, `hotel_id`, `room_id`, `customer_name`, `customer_email`, `customer_phone`, `check_in_date`, `check_out_date`, `num_nights`, `num_guests`, `num_rooms`, `price_per_night`, `tax_amount`, `total_price`, `special_requests`, `status`, `created_at`)
- `payments` (`id`, `booking_id`, `transaction_id`, `amount`, `payment_method`, `payment_status`, `card_last_four`, `paid_at`, `created_at`)
- `reviews` (`id`, `hotel_id`, `user_id`, `rating`, `title`, `comment`, `created_at`)

---

## Running the Project

### Option 1: With MySQL (Default)
1. Ensure MySQL Server is running on `localhost:3306` (default credentials in `src/main/resources/application.properties`: `root` / `root`, or override via `DB_URL`, `DB_USER`, `DB_PASS`).
2. Run using the included Maven Wrapper:
```bash
./mvnw.cmd spring-boot:run
```

### Option 2: Quick Demo Mode (No MySQL Installation Needed)
Runs with embedded H2 in MySQL compatibility mode (`application-dev.properties`) and seeds all hotels, rooms, reviews, and demo users automatically:
```bash
./mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
```

Open **http://localhost:8080** in your browser.

---

## Demo Login Credentials
| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@stayease.com` | `admin123` |
| **Customer** | `customer@stayease.com` | `customer123` |

---

## Running Automated Tests
```bash
./mvnw.cmd test
```
