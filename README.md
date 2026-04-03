Campaign Management System - Full-Stack Assessment
This project is a comprehensive full-stack solution developed for an advertising agency digital product. It features a high-performance dashboard, an AI-assisted creative brief builder, and a secure RESTful API.

Technical Stack
Frontend: React 18, Tailwind CSS, Recharts for data visualization.

Backend: Node.js, Express.js.

Database: PostgreSQL (Schema provided in schema.sql).

Authentication: JWT (JSON Web Tokens).

Real-time: WebSockets for automated threshold alerts.

Key Features
1. Performance Dashboard
Data Visualization: Implements a 30-day performance trend line chart using Recharts.

Responsive Design: Optimized for 1440px, 1024px, and 768px breakpoints.

State Management: Utilizes React Hooks for efficient data flow and local storage for persisting dark mode preferences.

2. AI-Assisted Creative Brief Builder
Multi-Step Architecture: A structured four-step form process ensuring high UX quality and data validation.

AI Simulation: Includes a backend service that simulates AI generation. While integrated for OpenAI/Anthropic APIs, it currently uses a controlled mock response to demonstrate UI/UX flow without requiring active API credits.

3. Campaign REST API
Security: Protected endpoints using JWT and rate limiting (100 requests per minute).

Data Management: Implements a soft-delete mechanism utilizing a deleted_at timestamp to prevent accidental data loss.

Validation: All incoming POST and PUT requests are validated to ensure data integrity before database insertion.

Installation and Setup
Prerequisites
Node.js (v16 or higher)

PostgreSQL

Backend Setup
Navigate to the server directory: cd server

Install dependencies: npm install

Configure environment variables in a .env file (JWT_SECRET, DB_CONFIG).

Start the server: npm run dev

Frontend Setup
Navigate to the client directory: cd client

Install dependencies: npm install

Start the application: npm start

Technical Decisions and Optimizations
Custom Debounce Hook: Implemented to delay API calls during campaign searches, significantly reducing server load.

Component Reusability: Built using a modular component architecture to ensure easy maintenance and scalability.

SQL Optimization: Developed complex queries to calculate ROAS (Return on Ad Spend) for the top 5 campaigns per client within a 30-day window.