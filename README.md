💰 SpendWise – Personal & Business Expense Tracker

SpendWise is a responsive expense management web application designed to help users track their income, expenses, and budgets efficiently. It provides separate Personal and Business workspaces, allowing users to manage their finances independently and monitor their spending habits.

✨ Features

- User Authentication: Secure user registration and login using Laravel Sanctum token authentication.
- Personal & Business Workspaces: Separate workspaces to manage personal and business finances.
- Income & Expense Tracking: Manage and monitor financial transactions in real time.
- Monthly Budget Tracking: Set monthly budgets for different spending categories.
- Financial Overview: Automatically calculate total income, expenses, net balance, and budget utilization.
- Secure Data Management: Ensure each user's financial information remains isolated.
- Responsive UI: User-friendly interface designed for different screen sizes.

🛠️ Tech Stack

Category| Technologies
Frontend| React.js, Vite, Tailwind CSS
Backend| PHP, Laravel
API| Laravel REST API
Authentication| Laravel Sanctum
Database| MySQL
Database Management| phpMyAdmin

📂 Project Structure

SpendWise/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── backend/
    ├── app/
    ├── routes/
    ├── database/
    ├── config/
    └── .env

Note: Adjust the folder names according to your actual project structure.

🚀 Getting Started

Prerequisites

Make sure you have installed:

- Node.js and npm
- PHP
- Composer
- MySQL
- Laravel

1. Clone the Repository

git clone YOUR_GITHUB_REPOSITORY_URL
cd SpendWise

2. Backend Setup

Navigate to the Laravel backend directory:

cd backend
composer install

Create your environment file:

cp .env.example .env

Generate the application key:

php artisan key:generate

Configure your MySQL database credentials in the ".env" file.

Run database migrations:

php artisan migrate

Start the Laravel development server:

php artisan serve

3. Frontend Setup

Open another terminal and navigate to the frontend directory:

cd frontend
npm install

Start the React development server:

npm run dev

🔐 Security

- Laravel Sanctum for token-based authentication.
- Protected API endpoints.
- User-specific financial data access.
- Secure authentication and session management.

🎯 Project Objective

The main objective of SpendWise is to simplify financial management by providing a centralized platform for tracking personal and business expenses, managing monthly budgets, and understanding spending patterns.

👩‍💻 Developer

Kirti Sheth

- GitHub: "kirti24-s" (https://github.com/kirti24-s)
- Portfolio: "kirti-sheth.vercel.app" (https://kirti-sheth.vercel.app)

---

⭐ If you find this project useful, consider giving it a star!