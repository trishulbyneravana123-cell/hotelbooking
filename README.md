# Aurelia Grand — Hotel Booking Web Application

A boutique luxury hotel & resort booking platform built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**, ready for deployment on **Vercel**.

## Features
- **Destination & Date Search**: Filter stays across Bengaluru, Goa, Mumbai, and Jaipur with check-in/check-out date validation and guest capacity matching.
- **Rooms & Suites Catalog**: 8 curated rooms, suites, and pool villas with category filtering, keyword search, sorting, and USD (`$`) / INR (`₹`) currency toggle.
- **Interactive Booking Flow**: Room detail modal with amenities, verified guest quote, live multi-night price breakdown, promo codes (`WELCOME10`, `LUXURY15`, `STAY20`), and server-validated reservation creation via `/api/bookings`.
- **My Bookings Drawer**: View confirmed reservations, booking reference codes, and cancel or remove stays (persisted in `localStorage`).
- **API Routes**:
  - `GET /api/health` — Service health & catalog count
  - `GET /api/rooms` — Filterable & sortable room search
  - `POST /api/bookings` — Validated reservation creation & pricing summary

## Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
