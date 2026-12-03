# Authentication System

A REST API for user authentication and account management, built with Node.js, Express, and MongoDB. It supports email verification with one-time passcodes (OTPs), short-lived access tokens, rotating refresh tokens, and session management.

## Features

- User registration and email verification via OTP
- Password hashing with Argon2id
- JWT-based authentication with access and refresh tokens
- Refresh-token rotation and per-session or global logout
- Authenticated user profile endpoint
- Request validation, centralized error handling, and rate limiting for login and OTP operations

## Tech stack

- Node.js with ES modules
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens, Argon2, and Zod
- Nodemailer with Gmail OAuth2 for verification email

## Requirements

- Node.js and npm
- MongoDB instance
- Gmail OAuth2 credentials for sending verification emails

## Getting started

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/MrAhmed0702/Authentication-System.git
   cd Authentication-System
   npm install
   ```

2. Create a `.env` file in the project root and provide the required configuration:

   ```dotenv
   PORT=7200
   MONGO_URI=mongodb://127.0.0.1:27017/authentication-system
   JWT_ACCESS_TOKEN_SECRET=replace-with-a-strong-random-secret
   JWT_REFRESH_TOKEN_SECRET=replace-with-a-different-strong-random-secret
   OTP_HMAC_SECRET=replace-with-a-strong-random-secret
   GOOGLE_CLIENT_ID=your-google-oauth-client-id
   GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
   GOOGLE_REFRESH_TOKEN=your-google-oauth-refresh-token
   GOOGLE_USER=your-gmail-address
   ```

   All variables shown above are required. Keep these values private and do not commit `.env` to version control.

3. Start the server:

   ```bash
   npm start
   ```

   For development with automatic restarts:

   ```bash
   npm run dev
   ```

The API listens on port `7200` by default. Set `PORT` to use another port.

## API

All routes are prefixed with `/api/v1`.

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register a user and send an email verification OTP |
| `POST` | `/auth/verify-otp` | No | Verify an email using the OTP |
| `POST` | `/auth/request-otp` | No | Request a verification OTP |
| `POST` | `/auth/login` | No | Sign in and receive an access token; sets a refresh-token cookie |
| `POST` | `/auth/refresh-token` | Refresh-token cookie | Rotate the refresh token and issue a new access token |
| `POST` | `/auth/logout` | Access token and refresh-token cookie | Revoke the current session |
| `POST` | `/auth/logout-all` | Access token and refresh-token cookie | Revoke all sessions for the current user |
| `GET` | `/user/me` | Access token | Return the authenticated user's profile |

For protected routes, send the access token in the `Authorization` header:

```http
Authorization: Bearer <access-token>
```

The refresh token is managed through a cookie. In browser clients, send cookies with requests to the refresh and logout endpoints.

## Example: register and verify

Register with a JSON request:

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "jane_doe",
  "email": "jane@example.com",
  "password": "a-strong-password"
}
```

Then submit the emailed six-digit code:

```http
POST /api/v1/auth/verify-otp
Content-Type: application/json

{
  "email": "jane@example.com",
  "otp": "123456"
}
```

Registration requires a username of 3–30 characters, a valid email address, and a password of 8–128 characters. Verification codes expire after 10 minutes.

## Security notes

- Use unique, high-entropy values for the JWT and OTP secrets.
- Use HTTPS outside local development and configure production cookie settings for your deployment.
- Never expose environment variables, OAuth credentials, or token values in source control or logs.

## License

This project is released under the ISC license. See `package.json` for the license declaration.
