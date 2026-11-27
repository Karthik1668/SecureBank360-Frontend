# SecureBank360 — React Frontend

Modern digital NetBanking frontend for **SecureBank360**, built with React 19, Vite, Material UI (MUI), React Router, and Axios. Connects to the [SecureBank360 Spring Boot Backend](https://github.com/Karthik1668/SecureBank360).

## Features
- **Public Banking Portal:** Executive homepage with interactive Personal Loan EMI Estimator (up to ₹10,00,000).
- **Authentication & Route Protection:** JWT login/register with client + server validation, customer/admin protected routes, and 15-minute inactivity auto-logout.
- **Dashboard:** Masked account number with 1-click copy, `@securebank360` UPI ID, balance show/hide toggle, loan/alert counters, and recent transactions.
- **Fund Transfers:** Pay via 10-digit Account Number or `@securebank360` UPI ID, Review & Confirm dialog, **6-digit UPI PIN verification**, double-submit lock, and instant reference receipt.
- **Mini Statement:** Search, filter by type/status (`TRANSFER`, `DEPOSIT`, `SUCCESS`, `FAILED`), 1-click **CSV download**, and print/PDF view.
- **Loans & Admin Console:** Customer loan applications (max 3 pending), Admin loan approval/rejection (with automatic account credit), and Admin account deposits.
- **Profile & Security:** Change login password, create/update 6-digit UPI PIN, and view account metadata.

## Tech Stack
- **UI & Routing:** React 19, Vite, Material UI (`@mui/material`), React Router (`react-router-dom`)
- **HTTP & Formatting:** Axios (JWT interceptor + `401` expiry handler), `Intl.NumberFormat('en-IN')` INR currency formatting
- **Testing & Quality:** Vitest (`9/9` passing unit tests), ESLint (`0` errors)

## Local Setup
1. Start the Spring Boot backend on `http://localhost:8081` (with MySQL running).
2. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev