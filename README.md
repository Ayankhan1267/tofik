# Rabt | Naturals

**Rabt | Natural** making sure your skin gets Good Better and Best

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://semver.org)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 🚀 Getting Started

### Prerequisites

- Node.js v16+
- MongoDB 5.0+
- Instagram Business Account
- Meta Developer Account



### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/EasyTechInnovate/Rabt-Naturals.git
   cd Rabt-Naturals
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your database credentials, API keys, and other configuration values.

### Running the Application

The project uses npm scripts to simplify running the application:

- **`npm run dev`**: Runs both frontend and backend simultaneously using concurrently. This is the recommended way to start the entire application during development.

- **`npm run dev:client`**: Starts only the Next.js frontend development server.

- **`npm run dev:server`**: Starts only the Express backend API server.

### Accessing the Application

After starting the application with `npm run dev`, you can access:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔧 Tech Stack

| Layer            | Technology                   |
| ---------------- | ---------------------------- |
| Frontend         | Next.js                      |
| Backend          | Node.js (Express)            |
| Database         | MongoDB (Mongoose)           |
| Containerization | Docker                       |
| Environment      | QA & Production Environments |


Made with ❤️ by the EasyTechInnovate Team