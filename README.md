# BidWise - Smart Real-Time Bidding Platform

BidWise is a full-stack auction platform built with Node.js, Express, SQLite, Socket.io, and vanilla frontend technologies.

## Features
- Secure registration and login with JWT and bcrypt
- Real-time auction bidding via Socket.io
- Auction creation, editing, and cancellation
- Bid history and transaction simulation
- Admin dashboard for user and auction moderation
- Strong validation, rate limiting, and audit logging

## Project Structure
- `server/` - backend implementation
- `public/` - static frontend pages and assets
- `.env.example` - environment variables template

## Setup
1. Copy `.env.example` to `.env` and update values.
2. Run `npm install`.
3. Run `npm run migrate`.
4. Run `npm start`.

## Notes
- This scaffold uses SQLite for development.
- Use a secure `JWT_SECRET` and `SESSION_SECRET` in production.
- The frontend uses cookies for JWT storage and session management.
