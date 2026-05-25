# Shortly

Shortly is a lightweight URL shortener application (backend: Spring Boot, frontend: React + Vite).

This repository contains:

- `Backend/` — Spring Boot application (Java 17, Maven) providing authentication and link-shortening APIs.
- `Frontend/` — React + Vite frontend for interacting with the backend.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Backend - Run Locally](#backend---run-locally)
- [Frontend - Run Locally](#frontend---run-locally)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Usage Example (curl)](#usage-example-curl)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- User registration and login (JWT authentication).
- Create short links for original URLs.
- List, delete and redirect short links.
- Simple React frontend to manage links.

## Tech Stack

- Backend: Spring Boot (Java 17), Spring Data JPA, Spring Security, MySQL
- Frontend: React, Vite, TypeScript

## Prerequisites

- Java 17
- Maven (the project includes the Maven wrapper `mvnw` / `mvnw.cmd`)
- Node.js (recommended v18+)
- npm/yarn
- MySQL (or adjust datasource to another DB)

## Backend - Run Locally

1. Configure database and any secrets in `Backend/src/main/resources/application.properties` (example keys shown below).
2. From project root (this repo):

```powershell
cd Backend
.\mvnw.cmd spring-boot:run
```

Or build jar and run:

```powershell
cd Backend
.\mvnw.cmd clean package
java -jar target\*.jar
```

By default the backend runs on port `9090` (see `application.properties`).

## Frontend - Run Locally

1. From project root:

```powershell
cd Frontend
npm install
npm run dev
```

2. The Vite dev server will start (by default on port 5173). Configure the frontend to point to the backend (see `Frontend/shared/backendConnect.tsx`).

## Configuration

Key properties are in `Backend/src/main/resources/application.properties`:

```properties
server.port=9090
spring.datasource.url=jdbc:mysql://localhost:3306/Apk?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=root

spring.jpa.hibernate.ddl-auto=update

jwt.secretKey = <your-secret-here>
jwt.expiry=3600000

app.base-url = http://localhost:9090
```

Replace the DB URL/credentials and `jwt.secretKey` before running in production.

## API Endpoints

All backend routes are under the paths shown below (the controllers are in `Backend/src/main/java/com/example/demo/controller`).

- Authentication
  - POST `/auth/register`
    - Request body: `{ "username": "<user>", "password": "<pass>" }`
    - Response: success message or error if username exists
  - POST `/auth/login`
    - Request body: `{ "username": "<user>", "password": "<pass>" }`
    - Response: `{ "token": "<jwt>", "message": "Login successful", "username": "..." }`

- Links (base: `/links`)
  - POST `/links/shorten`
    - Body: `{ "username": "<user>", "originalUrl": "https://example.com/long/path" }`
    - Response: `{ "shortCode": "abc123", "shortUrl": "http://localhost:9090/links/<username>/abc123", "originalUrl": "https://..." }`
  - GET `/links/{username}`
    - Returns a list of shortened links for `{username}` with metadata, e.g. `accessCount`, `createdAt`.
  - GET `/links/{username}/{shortCode}`
    - Redirects (HTTP 302) to the original URL stored for the short code.
  - DELETE `/links/{username}/{shortCode}`
    - Deletes the short link for the user (returns `204 No Content`).

Notes:
- The backend uses `app.base-url` to build `shortUrl` values — update it for hosted deployments.
- Authentication endpoints return a JWT token; the frontend should include the token in requests where needed.

## Usage Example (curl)

Register a user:

```bash
curl -X POST http://localhost:9090/auth/register -H "Content-Type: application/json" -d '{"username":"alice","password":"secret"}'
```

Login and capture JWT (bash example):

```bash
curl -s -X POST http://localhost:9090/auth/login -H "Content-Type: application/json" -d '{"username":"alice","password":"secret"}'
# Response contains a token value to use for authenticated calls
```

Shorten a URL:

```bash
curl -X POST http://localhost:9090/links/shorten -H "Content-Type: application/json" -d '{"username":"alice","originalUrl":"https://example.com/long"}'
```

Visit the short link in browser or via curl (redirects):

```bash
curl -I http://localhost:9090/links/alice/abc123
```

## Contributing

- Fork and open a pull request.
- Keep changes focused and include tests where appropriate.

## License

This project is provided under the MIT License — replace or add a LICENSE file as needed.

---

If you'd like, I can:
- Add a `LICENSE` file (MIT) and commit these changes, or
- Open a PR with this README, or
- Adjust README wording/format for your GitHub Pages landing (shorter hero section). Just tell me which next step you prefer.