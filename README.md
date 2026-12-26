# QueueLess – Smart Hospital Appointment & Queue Management System

QueueLess is a MERN-stack application for hospital appointment booking and queue management.

## Features
- Patient registration and login
- Password hashing and JWT authentication
- Doctor search and listing
- Appointment booking and queue tokens
- Patient appointment history and cancellation
- Separate staff login and dashboard
- Staff queue monitoring and appointment status updates
- Input validation and error handling

## Technology Stack
- Frontend: React, Vite, JavaScript, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: bcryptjs, JWT
- Tools: Git, GitHub, CodeZero

## Setup

Clone the repository:

    git clone https://github.com/Niharika-yadav8899/QueueLess.git
    cd QueueLess

Install dependencies:

    cd client
    npm install
    cd ../server
    npm install

## Environment Variables

Create `server/.env` using `server/.env.example`.

Configure `PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, `STAFF_EMAIL`, and `STAFF_PASSWORD_HASH`.

Keep your actual `.env` private. Do not upload credentials to GitHub.

## Database Setup

From the server folder:

    node scripts/seed-doctors.js
    node scripts/setup-staff.js

## Run the Application

Backend terminal:

    cd server
    npm run dev

Frontend terminal:

    cd client
    npm run dev

Frontend: http://localhost:5173

Backend: http://localhost:5000

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is blocked.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | API health check |
| GET | /api/doctors | List doctors |
| POST | /api/auth/register | Patient registration |
| POST | /api/auth/login | Patient login |
| POST | /api/appointments | Book appointment |
| GET | /api/appointments/my | Patient appointment history |
| PATCH | /api/appointments/:id/cancel | Cancel appointment |
| POST | /api/staff/login | Staff login |
| GET | /api/appointments/queue | View staff queue |
| PATCH | /api/appointments/:id/status | Update appointment status |

Protected endpoints require the appropriate authentication token.

## Verification

Development checks performed:
- API health endpoint tested.
- Doctor listing tested.
- Patient registration and login tested.
- Appointment booking and cancellation tested.
- Staff login and dashboard tested.
- Frontend production build passed.
- Syntax checks passed for all 22 backend JavaScript files.

## AI-Assisted Development – CodeZero

CodeZero was used during development for:
1. Assisting with inspection and implementation of patient authentication; registration and login were independently tested.
2. Assisting with the responsive authentication interface; screens were checked in the browser.
3. Assisting with build and syntax verification; the Windows npm command issue was addressed using `npm.cmd`, and the frontend build and backend syntax checks were independently verified.

AI-assisted changes were reviewed and tested during development.


## Screenshots

### 1. Homepage
![QueueLess Homepage](screenshots/01-homepage.png)

### 2. Patient Login
![Patient Login](screenshots/02-patient-login.png)

### 3. Appointment Confirmation
![Appointment Confirmation](screenshots/03-appointment-confirmation.png)

### 4. Staff Dashboard
![Staff Dashboard](screenshots/04-staff-dashboard.png)

## Author

Niharika Mambari  
BCA Student
