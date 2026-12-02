# EventHive – Event & Ticket Booking Platform

EventHive is a backend REST API for an event and ticket booking platform. It allows users to register as attendees or organizers, organizers to create and manage events, and authenticated users to book and cancel event tickets.

The application is built with Node.js, Express.js, TypeScript, and PostgreSQL using the native `pg` package without an ORM.

---

## Live Deployment

**Live API URL:** Not deployed yet — add the public Render, Railway, or Vercel URL before submission.

**GitHub Repository:** https://github.com/redoan285/next_Level_A_2_part_1

**Interview Video:** Not recorded yet — add the public Google Drive or unlisted YouTube URL before submission.

> The live deployment and interview video are required submission items and must be completed before submitting.

---

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Two supported roles: `attendee` and `organizer`.

### Event Management
- Organizers can create events.
- Public users can view all events.
- Search events by title or description.
- View event details with organizer information.
- Organizers can update and delete their own events.
- Automatic available-seat calculation when event capacity changes.

### Ticket Booking
- Authenticated users can book event tickets.
- Prevents booking for past events.
- Prevents booking more tickets than available seats.
- Automatically calculates the total booking price.
- Users can view their own bookings.
- Users can cancel their own bookings.
- Cancelled bookings restore available seats.

### Security & Error Handling
- JWT authentication middleware.
- Role-based authorization.
- Request validation using Zod.
- Parameterized SQL queries to help prevent SQL injection.
- Centralized error handling.
- Custom application error class.
- PostgreSQL transactions for important booking and event operations.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| pg | PostgreSQL connection and queries |
| bcrypt | Password hashing |
| jsonwebtoken | JWT authentication |
| Zod | Request validation |
| dotenv | Environment variable management |
| tsx | TypeScript development server |

---

## Project Architecture

The project follows a feature-based layered architecture:

**Route → Controller → Service → Repository**

- **Route:** Defines API endpoints and middleware.
- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains application business logic.
- **Repository:** Handles database queries.
- **Middleware:** Handles authentication, validation, logging, and errors.

### Project Structure

```text
eventhive/
│
├── src/
│   │
│   ├── config/
│   │   └── index.ts
│   │
│   ├── db/
│   │   ├── index.ts
│   │   ├── schema.repository.ts
│   │   └── transaction.repository.ts
│   │
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── globalErrorHandler.ts
│   │   ├── logger.ts
│   │   ├── validateRequest.ts
│   │   └── index.d.ts
│   │
│   ├── modules/
│   │   │
│   │   ├── auth/
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── auth.interface.ts
│   │   │
│   │   ├── event/
│   │   │   ├── event.route.ts
│   │   │   ├── event.controller.ts
│   │   │   ├── event.service.ts
│   │   │   ├── event.repository.ts
│   │   │   ├── event.validation.ts
│   │   │   └── event.interface.ts
│   │   │
│   │   └── booking/
│   │       ├── booking.route.ts
│   │       ├── booking.controller.ts
│   │       ├── booking.service.ts
│   │       ├── booking.repository.ts
│   │       ├── booking.validation.ts
│   │       └── booking.interface.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── AppError.ts
│   │   ├── id.ts
│   │   └── sendResponse.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

---

## Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js 22 or later.
- npm.
- PostgreSQL.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/redoan285/next_Level_A_2_part_1.git
```

Navigate to the project directory:

```bash
cd eventhive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

Copy the example environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

### 4. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE eventhive;
```

Update the `DATABASE_URL` in your `.env` file with your PostgreSQL connection string.

### 5. Run the Application

Start the development server:

```bash
npm run dev
```

The application will start using `tsx watch`.

The database tables are automatically initialized when the server starts.

### 6. Build for Production

Compile TypeScript:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

---

## Environment Variables

Create a `.env` file using the following configuration:

```env
PORT=5000

DATABASE_URL=postgresql://postgres:password@localhost:5432/eventhive

JWT_SECRET=your_long_random_secret_key

JWT_EXPIRES_IN=7d
```

| Variable | Description |
|---|---|
| PORT | Server port |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret key used to sign JWT tokens |
| JWT_EXPIRES_IN | JWT token expiration time |

**Important:** Never upload your actual `.env` file or database credentials to GitHub. Keep `.env` in `.gitignore`.

---

## Database Schema

The application automatically creates the following tables when the server starts.

### 1. Users

Stores registered user information.

| Column | Description |
|---|---|
| id | Primary key |
| name | User name |
| email | Unique email address |
| password | Hashed password |
| role | attendee or organizer |
| created_at | Account creation time |
| updated_at | Last update time |

### 2. Events

Stores event information.

| Column | Description |
|---|---|
| id | Primary key |
| title | Event title |
| description | Event description |
| category | Event category |
| date | Event date and time |
| location | Event location |
| total_seats | Total available capacity |
| available_seats | Remaining seats |
| price | Price per ticket |
| organizer_id | Reference to the event organizer |
| created_at | Creation time |
| updated_at | Last update time |

### 3. Bookings

Stores ticket booking information.

| Column | Description |
|---|---|
| id | Primary key |
| event_id | Reference to the event |
| attendee_id | Reference to the user |
| tickets_booked | Number of tickets |
| total_price | Total booking price |
| status | confirmed or cancelled |
| created_at | Booking creation time |
| updated_at | Last update time |

---

# API Documentation

## Base URL

Local development:

```text
http://localhost:5000
```

API Base Path:

```text
/api/v1
```

### Common Response Format

Successful response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Error message"
}
```

Validation errors may also include an `errors` array.

### Authentication Header

Protected endpoints require a JWT token.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts a raw token:

```http
Authorization: YOUR_JWT_TOKEN
```

---

## 1. Authentication APIs

### 1.1 Register a User

**Endpoint:**

```http
POST /api/v1/auth/signup
```

**Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "role": "attendee"
}
```

The `role` field is optional. If omitted, the default role is `attendee`.

Supported roles:

- `attendee`
- `organizer`

**Success Status:** `201 Created`

**Example Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-11-29T10:00:00.000Z",
    "updated_at": "2026-11-29T10:00:00.000Z"
  }
}
```

**Possible Errors:**

- `400` – Invalid request data.
- `409` – Email already registered.

### 1.2 Login a User

**Endpoint:**

```http
POST /api/v1/auth/login
```

**Access:** Public

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

**Success Status:** `200 OK`

**Example Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    }
  }
}
```

**Possible Errors:**

- `400` – Invalid request data.
- `401` – Invalid email or password.

---

## 2. Event APIs

### 2.1 Create an Event

**Endpoint:**

```http
POST /api/v1/events
```

**Access:** Organizer only

**Headers:**

```http
Authorization: Bearer ORGANIZER_TOKEN
```

**Request Body:**

```json
{
  "title": "Web Development Workshop",
  "description": "A practical web development workshop.",
  "category": "Technology",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

**Success Status:** `201 Created`

**Possible Errors:**

- `400` – Invalid request data.
- `401` – Missing or invalid token.
- `403` – Only organizers can create events.

### 2.2 Get All Events

**Endpoint:**

```http
GET /api/v1/events
```

**Access:** Public

**Optional Query Parameter:**

```http
GET /api/v1/events?search=workshop
```

The search feature matches event titles and descriptions using case-insensitive search.

Events are returned in newest-first order.

**Success Status:** `200 OK`

**Example Response:**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Web Development Workshop",
      "description": "A practical web development workshop.",
      "category": "Technology",
      "date": "2027-01-15T10:00:00.000Z",
      "location": "Dhaka, Bangladesh",
      "total_seats": 100,
      "available_seats": 100,
      "price": "500.00",
      "organizer_id": 2,
      "created_at": "2026-11-29T10:00:00.000Z",
      "updated_at": "2026-11-29T10:00:00.000Z"
    }
  ]
}
```

### 2.3 Get a Single Event

**Endpoint:**

```http
GET /api/v1/events/:id
```

**Access:** Public

**Example:**

```http
GET /api/v1/events/1
```

**Success Status:** `200 OK`

The response includes event details and nested organizer information.

**Example Response:**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Web Development Workshop",
    "description": "A practical web development workshop.",
    "category": "Technology",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 2,
    "organizer": {
      "id": 2,
      "name": "Event Organizer",
      "email": "organizer@example.com"
    },
    "created_at": "2026-11-29T10:00:00.000Z",
    "updated_at": "2026-11-29T10:00:00.000Z"
  }
}
```

**Possible Errors:**

- `400` – Invalid event ID.
- `404` – Event not found.

### 2.4 Update an Event

**Endpoint:**

```http
PATCH /api/v1/events/:id
```

**Access:** Event owner (organizer) only

**Headers:**

```http
Authorization: Bearer ORGANIZER_TOKEN
```

**Request Body:**

Send only the fields you want to update.

```json
{
  "title": "Advanced Web Development Workshop",
  "total_seats": 150,
  "price": 600
}
```

Supported fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

When `total_seats` changes, available seats are recalculated based on confirmed bookings.

**Success Status:** `200 OK`

**Possible Errors:**

- `400` – Invalid data or total seats lower than tickets already sold.
- `401` – Missing or invalid token.
- `403` – Not the event owner.
- `404` – Event not found.

### 2.5 Delete an Event

**Endpoint:**

```http
DELETE /api/v1/events/:id
```

**Access:** Event owner (organizer) only

**Headers:**

```http
Authorization: Bearer ORGANIZER_TOKEN
```

**Success Status:** `200 OK`

**Example Response:**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

An event cannot be deleted if it has confirmed bookings.

**Possible Errors:**

- `401` – Missing or invalid token.
- `403` – Not the event owner.
- `404` – Event not found.
- `400` – Event has confirmed bookings.

---

## 3. Booking APIs

### 3.1 Book Event Tickets

**Endpoint:**

```http
POST /api/v1/bookings
```

**Access:** Authenticated users

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success Status:** `201 Created`

**Example Response:**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 3,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "2026-11-29T10:00:00.000Z",
    "updated_at": "2026-11-29T10:00:00.000Z"
  }
}
```

**Booking Rules:**

- The event must exist.
- Users cannot book tickets for their own events.
- The event date must not have passed.
- Sufficient seats must be available.
- Available seats are automatically reduced after booking.

**Possible Errors:**

- `400` – Invalid booking data.
- `400` – Event has already passed.
- `400` – Insufficient available seats.
- `401` – Missing or invalid token.
- `403` – Organizer cannot book their own event.
- `404` – Event not found.

### 3.2 Get My Bookings

**Endpoint:**

```http
GET /api/v1/bookings
```

**Access:** Authenticated users

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Success Status:** `200 OK`

Returns only the authenticated user's bookings, newest first.

**Example Response:**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "Web Development Workshop",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka, Bangladesh"
      },
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "2026-11-29T10:00:00.000Z"
    }
  ]
}
```

### 3.3 Cancel a Booking

**Endpoint:**

```http
PATCH /api/v1/bookings/:id/cancel
```

**Access:** Booking owner only

**Headers:**

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**

```http
PATCH /api/v1/bookings/1/cancel
```

**Request Body:** No request body is required.

**Success Status:** `200 OK`

**Example Response:**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 3,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "cancelled",
    "created_at": "2026-11-29T10:00:00.000Z",
    "updated_at": "2026-11-29T10:30:00.000Z"
  }
}
```

**Cancellation Rules:**

- Only the booking owner can cancel a booking.
- Already cancelled bookings cannot be cancelled again.
- Bookings cannot be cancelled after the event has started.
- Available seats are restored after successful cancellation.

**Possible Errors:**

- `400` – Cannot cancel after the event has started.
- `401` – Missing or invalid token.
- `403` – Not the booking owner.
- `404` – Booking not found.
- `409` – Booking is already cancelled.

---

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request or validation error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

---

## Database Transactions

EventHive uses PostgreSQL transactions for important booking and event operations.

Transactions help maintain data consistency during:

- Ticket booking.
- Ticket cancellation.
- Event updates.
- Event deletion.

The implementation uses `SELECT ... FOR UPDATE` when locking event records during relevant operations to help prevent concurrent bookings from overselling available seats.

---

## Error Handling

The project uses centralized error-handling middleware.

It handles:

- Custom application errors.
- Request validation errors.
- Invalid JSON request bodies.
- PostgreSQL unique constraint errors.
- Unexpected server errors.

The API returns consistent JSON error responses without exposing database queries or stack traces to clients.

---

<!-- ## Interview Video

**Technical Interview Video Link:**

Not recorded yet — add the public Google Drive or unlisted YouTube URL before submission.

The assignment requires answering any two technical interview questions.

Available topics:

1. JWT Authentication Flow.
2. Role-Based Authorization.
3. SQL Injection & Parameterized Queries.
4. Database Connection Pooling.
5. Centralized Error Handling.

Recording requirements:

- Record in landscape mode.
- Keep your face visible.
- Use a well-lit and quiet environment.
- Answer any two questions.
- Each answer should be 2–4 minutes.
- Upload to Google Drive with "Anyone with the link" access or YouTube as an Unlisted video.

--- -->

## Deployment

The backend can be deployed using:

- Render
- Railway
- Vercel

Supported PostgreSQL hosting options mentioned in the assignment:

- NeonDB
- Supabase
- Aiven

Configure the production environment variables in your hosting provider before deployment.

---

## Author

**Name:** MD Redoan

**GitHub:** https://github.com/redoan285

**Project:** EventHive – Event & Ticket Booking Platform

---

## License

This project is created for educational and assignment purposes.
