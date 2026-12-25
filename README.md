# MediCare – Clinic Management System

A full-stack medical clinic management application developed with **React.js** and **Laravel**.

## About the Project

MediCare is a web-based application designed to simplify and organize the daily operations of a medical clinic.

It provides a centralized platform for managing patients, doctors, appointments, consultations, medical records, invoices, and payments.

The application includes role-based access control to ensure that each user can access only the features authorized for their role.

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- Axios
- React Router DOM
- Lucide React
- CSS

**Backend**
- Laravel
- PHP
- MySQL
- REST API
- Laravel Sanctum

## Main Features

- User authentication and authorization
- Role-based access control
- Dashboard with statistics
- Patient management
- Doctor management
- Appointment scheduling and management
- Consultation management
- Medical records management
- Invoice management
- Payment tracking
- Notifications system
- Search and data management

## User Roles

- **Admin:** Full system management.
- **Doctor:** Access to assigned patients, appointments, consultations, and medical records.
- **Receptionist:** Patient registration, appointment management, and payment operations.
- **Patient:** Access to personal appointments and notifications.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/ayajokh076/medicare-frontend.git
```

### 2. Navigate to the project directory

```bash
cd medicare-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open your browser at:

http://localhost:5173

## Backend API

The frontend communicates with the Laravel REST API.

Backend repository:

https://github.com/ayajokh076/medicare-api

Default API URL:

http://127.0.0.1:8000/api

Make sure the Laravel backend is running before using the application.

## Production Build

To generate an optimized production build:

```bash
npm run build
```

## Project Structure

```text
src/
├── assets/
├── components/
│   ├── Layout.jsx
│   ├── RequireAuth.jsx
│   └── RequireRole.jsx
├── context/
│   └── AuthContext.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── Patients.jsx
│   ├── Doctors.jsx
│   ├── Appointments.jsx
│   ├── Consultations.jsx
│   ├── MedicalRecords.jsx
│   ├── Invoices.jsx
│   ├── Payments.jsx
│   ├── Notifications.jsx
│   └── Users.jsx
├── services/
│   └── api.js
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Project Status

Completed – Developed as part of a full-stack clinic management project.

## Author

**Aya ELJOKH**

GitHub: https://github.com/ayajokh076