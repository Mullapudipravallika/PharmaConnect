# PharmaConnect - Pharmacy Inventory & Management System

PharmaConnect is a full-stack portfolio project for simulated
medicine inventory, customer ordering and pharmacist management.

## Features

- Customer registration and JWT-based login
- Password hashing and role-based access control
- Medicine catalogue and search
- Pharmacist inventory management
- Medicine price, stock and expiry-date tracking
- Customer order placement and personal order history
- Automatic stock reduction and stock validation
- Order status tracking: Pending, Confirmed and Completed
- Responsive React frontend

## Technology Stack

- Backend: Java 21, Spring Boot, Spring Security
- Frontend: React, Vite, JavaScript, CSS
- Database: MySQL
- ORM: Spring Data JPA and Hibernate
- Authentication: JWT
- Build tools: Maven and npm

## Project Structure

- backend/ - Spring Boot REST API
- frontend/ - React web application

## Local Setup

Requirements: Java 21, Maven, MySQL and Node.js.

Create the development database:

```sql
CREATE DATABASE IF NOT EXISTS pharmaconnect_dev;
```

Use a local MySQL account with permissions on this database.

### Backend

Open PowerShell in the backend folder.

```powershell
$env:SPRING_DATASOURCE_USERNAME = "root"
$env:SPRING_DATASOURCE_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "MySQL password" -AsSecureString)).Password
$keyBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($keyBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($keyBytes)
$rng.Dispose()
$env:SPRING_JPA_HIBERNATE_DDL_AUTO = "update"
mvn spring-boot:run
```

Do not commit database credentials or JWT signing secrets.

### Frontend

Open a separate terminal in the frontend folder.

```powershell
npm install
npm run dev -- --port 5174 --strictPort
```

Frontend: http://localhost:5174
Backend: http://localhost:8081/api

Register a demo customer through the frontend.
A database administrator can assign PHARMACIST to a designated
dummy account. Use that account to add sample inventory.

### Build

```powershell
npm run build
```

## Validation

The project was tested locally for customer registration,
JWT login, inventory creation, order placement, stock reduction,
order status updates and frontend compilation.

## Project Status##
PharmaConnect is a fully functional full-stack portfolio application demonstrating RESTful API development, JWT-based authentication, role-based access control, medicine inventory management, and customer order processing. Core workflows have been implemented and validated in a local development environment. Future enhancements include comprehensive automated testing, cloud deployment, production-grade security hardening, and scalability optimization.

