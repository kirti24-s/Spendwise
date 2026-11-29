# SpendWise Full-Stack (Multi-User Personal & Business Ledger)

A multi-user expense and budget tracker built with **React + Vite + Tailwind CSS** and **Laravel 11/12 + Sanctum + MySQL**.

## Key Features
- **Full User Registration & Login (`/api/register`, `/api/login`, `/api/logout`):** Every user gets their own isolated account via Laravel Sanctum Bearer tokens.
- **Clean Slate (Zero Pre-Filled Amounts):** New accounts start at `₹0.00` with no pre-seeded dummy transactions or fake balances.
- **Per-User Data Isolation:** All expenses, income records, and category budgets are scoped strictly to `auth()->id()`.
- **Dual Workspaces:** Switch seamlessly between **Personal** and **Business** ledgers.

## Setup Instructions (Windows + XAMPP)

### 1. Backend (`spendwise-api`)
1. Create a fresh Laravel project (or use your existing `spendwise-api` folder) and install Sanctum if not already installed:
   ```cmd
   composer create-project laravel/laravel spendwise-api
   cd spendwise-api
   php artisan install:api
   ```
2. Copy everything inside `backend/` from this ZIP into your `spendwise-api/` folder:
   ```cmd
   xcopy ..\backend\* . /E /Y
   ```
3. Configure `.env` for your XAMPP MySQL port (`3307`) and database (`spendwise_db`):
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3307
   DB_DATABASE=spendwise_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. Reset and migrate the database (creates clean empty tables with zero pre-filled money):
   ```cmd
   php artisan config:clear
   php artisan migrate:fresh --seed
   php artisan serve
   ```

### 2. Frontend (`frontend`)
1. Open a new terminal in `frontend/`:
   ```cmd
   cd frontend
   npm install
   npm run dev
   ```
2. Open `http://localhost:5173`, click **Create Account**, register your user, and start tracking from `₹0.00`.
"# Spendwise" 
