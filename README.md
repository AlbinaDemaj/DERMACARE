# Dermacare: skin clinic

![Dermacare preview](preview.webp)

**Live:** https://albinademaj.github.io/DERMACARE/

A complete website and booking system for a dermatologist-led skin clinic in Prizren. Built with React, Vite, Tailwind CSS, React Router and Framer Motion. Everything runs in the browser: data is saved in `localStorage`, so bookings, orders and gift cards persist on the device and sync between tabs.

## For clients

- **Online booking** in four steps: treatment (with add-ons and 3/6-session courses), specialist or "any", date and time, details. Times come from real schedules: opening hours, each specialist's working days, treatment length and existing bookings, with an hour's notice.
- **Manage appointments**: add to calendar (.ics), reschedule, cancel with a 24-hour late-change policy, print, and book the next session of a course from prepaid credits.
- **Consultation credit**: the €25 consultation fee comes off the next treatment booked within 30 days.
- **Skin quiz**: six questions give a skin type, ranked treatments, a morning, evening and weekly routine (add it to the bag in one click) and tips. Results can be shared with the therapist when booking.
- **Skincare shop** with filters by type, skin type and concern, product pages, bag, checkout with delivery or clinic pickup, promo codes (`GLOW10`, `FIRSTVISIT`) and gift-card payment.
- **Gift cards** with live preview, three designs, instant code and balance checker.
- **My visits**: upcoming and past appointments, course progress, orders, gift cards and skin profile.
- Treatment pages with prices, downtime, before/after care and course pricing; case studies; team; FAQ and contact.

## Clinic desk (`#/admin`, demo PIN `1593`)

- **Day schedule** per specialist on a time grid, with check-in, complete, no-show, cancel and move, plus desk bookings for phone and walk-in clients.
- **Week** utilisation per specialist, appointment list with search and filters.
- **Clients** built from bookings and orders: visits, spend, history and private notes.
- Shop order fulfilment, gift-card redemption in the clinic, prices and availability of treatments and products, inbox.
- **Settings → Load sample data** fills a week of bookings, a course, orders, gift cards and messages.

## Run locally

```bash
npm run setup   # install dependencies in app/
npm run dev     # http://localhost:5173
npm run build   # writes the site to the repository root for GitHub Pages
```

Demo project: payments are simulated (use card 4242 4242 4242 4242). Stock photography.
