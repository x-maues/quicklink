# URL Shortener

A simple, containerized URL shortener built with Deno, Oak, PostgreSQL, and Vanilla JS.

## Prerequisites

- Docker and Docker Compose
- Web browser

## Project Structure

- **backend/**: Contains the Deno application logic.
  - `main.ts`: Entry point, server setup, CORS, error handling.
  - `routes.ts`: API route definitions, validation logic, and business rules ("Plus-One" logic).
  - `db.ts`: PostgreSQL connection and schema initialization.
- **frontend/**: Contains the user interface.
  - `index.html`: The markup for the input form and result display.
  - `script.js`: Logic to handle form submission and communicate with the backend API.
- **docker-compose.yml**: Orchestrates the PostgreSQL database and Deno backend services.

## Logic Implementation

- **Plus-One Logic**: The generated short code appends the digit representing the length of the random string (e.g., specific generated string length + digit).
- **Security**: 
  - Validates `X-Intern-Challenge` header.
  - Blocks URLs from `blocked.com`.
  - Validates URL format.

## How to Run

1. **Start the Backend and Database**:
   Run the following command in the root directory:
   ```bash
   docker compose up --build
   ```
   This will start the PostgreSQL database on port 5433 (host) and the Deno backend on port 8000.

2. **Run the Frontend**:
   Open `frontend/index.html` in your web browser. 

3. **Usage**:
   - Enter a URL (e.g., `https://example.com`) in the input field.
   - Click "Shorten".
   - Click the generated short link to be redirected.

## Tech Stack Decisions

- **Backend (Deno)**: I chose it to try its secure-by-default nature, modern TypeScript support out of the box, and great standard library. Its definitely an improvement over NodeJs. 
- **Database (PostgreSQL)**: Simple, have used it before and its a solid choice.
- **Frontend (Vanilla JS)**: Kept simple and lightweight as per requirements for a quick, functional interface without overhead.
