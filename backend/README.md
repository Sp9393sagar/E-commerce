# E-commerce API

Production-grade Node.js, Express.js, and MongoDB REST API.

## Phase 1

This repository currently includes the base application bootstrap:

- Express app initialization
- Environment loading and validation
- MongoDB connection
- Central logger
- Swagger UI
- Global not-found and error handlers

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI` and `JWT_SECRET`.
3. Run `npm install`.
4. Start the API with `npm run dev`.

## Docs

Swagger is available at `/api-docs`.