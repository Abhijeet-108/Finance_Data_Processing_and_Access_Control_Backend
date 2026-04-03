# Finance Data Access Control Backend

Backend API for managing finance records with role-based access control using `admin`, `analyst`, and `viewer` users.

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing

## Project Features

- User registration, login, and logout
- JWT-based authentication
- Role-based authorization
- Create, view, update, delete, and filter finance records
- Dashboard summary for income, expense, and net balance

## Folder Structure

```text
backend/
|-- app.js
|-- server.js
|-- package.json
|-- README.md
`-- src/
    |-- controllers/
    |-- db/
    |-- middlewares/
    |-- models/
    |-- routes/
    `-- utils/
```

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=8000
DB_CONNECT=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=30d
```

## Run the Project

```bash
npm run dev
```

Server default URL:

```text
http://localhost:8000
```

## Authentication

Protected endpoints require a bearer token in the `Authorization` header:

```http
Authorization: Bearer <access_token>
```

Access rules implemented in the API:

- `admin`: can create, update, delete records, and access dashboard
- `analyst`: can access dashboard and other non-admin protected read endpoints
- `viewer`: can access read endpoints but cannot create, update, or delete records

## Base API Paths

- User APIs: `/api/users`
- Record APIs: `/api/records`

## Response Format

Most endpoints return this structure:

```json
{
  "statuscode": 200,
  "message": "Success message",
  "data": {},
  "success": true
}
```

For failed requests handled by validation or auth checks, the API commonly returns:

```json
{
  "statuscode": 401,
  "message": "Error message",
  "success": false
}
```

## User APIs

### 1. Register User

- Method: `POST`
- Endpoint: `/api/users/register`
- Auth required: No

Request body:

```json
{
  "fullName": "Admin User",
  "email": "admin@example.com",
  "phone": "9876543210",
  "password": "StrongPassword123",
  "role": "admin"
}
```

Successful response:

```json
{
  "statuscode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "660000000000000000000001",
      "email": "admin@example.com",
      "fullName": "Admin User",
      "phone": "9876543210",
      "role": "admin",
      "createdAt": "2026-04-03T10:00:00.000Z",
      "updatedAt": "2026-04-03T10:00:00.000Z"
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  },
  "success": true
}
```

### 2. Login User

- Method: `POST`
- Endpoint: `/api/users/login`
- Auth required: No

Request body:

```json
{
  "email": "admin@example.com",
  "password": "StrongPassword123"
}
```

Successful response:

```json
{
  "statuscode": 200,
  "message": "User logged in successfully",
  "data": {
    "user": {
      "_id": "660000000000000000000001",
      "email": "admin@example.com",
      "fullName": "Admin User",
      "phone": "9876543210",
      "role": "admin"
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "jwt_refresh_token"
  },
  "success": true
}
```

### 3. Logout User

- Method: `POST`
- Endpoint: `/api/users/logout`
- Auth required: No

Successful response:

```json
{
  "statuscode": 200,
  "message": "User logged out successfully",
  "success": true
}
```

## Record APIs

### 1. Create Record API

- Method: `POST`
- Endpoint: `/api/records/create-record`
- Auth required: Yes
- Role allowed: `admin`

This is the main record creation API in the project.

Request body:

```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "note": "March salary credited"
}
```

Required fields:

- `amount`: number
- `type`: must be `income` or `expense`
- `category`: string

Optional fields:

- `note`: string

Sample request:

```http
POST /api/records/create-record HTTP/1.1
Host: localhost:8000
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "note": "March salary credited"
}
```

Successful response:

```json
{
  "statuscode": 201,
  "message": "Record created successfully",
  "data": {
    "_id": "660000000000000000000101",
    "user": "660000000000000000000001",
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-03T10:30:00.000Z",
    "note": "March salary credited",
    "createdAt": "2026-04-03T10:30:00.000Z",
    "updatedAt": "2026-04-03T10:30:00.000Z",
    "__v": 0
  },
  "success": true
}
```

Possible error responses:

Missing required fields:

```json
{
  "statuscode": 400,
  "message": "Missing required record details",
  "success": false
}
```

Unauthorized or missing token:

```json
{
  "statuscode": 401,
  "message": "No token Provided",
  "success": false
}
```

Role not allowed:

```json
{
  "statuscode": 403,
  "message": "Access denied",
  "success": false
}
```

### 2. View All Records

- Method: `GET`
- Endpoint: `/api/records/view-record`
- Auth required: Yes
- Roles allowed: any authenticated user

Successful response:

```json
{
  "statuscode": 200,
  "message": "Records retrieved successfully",
  "data": [
    {
      "_id": "660000000000000000000101",
      "user": "660000000000000000000001",
      "amount": 5000,
      "type": "income",
      "category": "Salary",
      "date": "2026-04-03T10:30:00.000Z",
      "note": "March salary credited",
      "createdAt": "2026-04-03T10:30:00.000Z",
      "updatedAt": "2026-04-03T10:30:00.000Z",
      "__v": 0
    }
  ],
  "success": true
}
```

### 3. Update Record

- Method: `PUT`
- Endpoint: `/api/records/update-record/:id`
- Auth required: Yes
- Role allowed: `admin`

Request body:

```json
{
  "amount": 6200,
  "category": "Updated Salary",
  "note": "Updated record note"
}
```

Successful response:

```json
{
  "statuscode": 200,
  "message": "Record updated successfully",
  "data": {
    "_id": "660000000000000000000101",
    "user": "660000000000000000000001",
    "amount": 6200,
    "type": "income",
    "category": "Updated Salary",
    "date": "2026-04-03T10:30:00.000Z",
    "note": "Updated record note",
    "createdAt": "2026-04-03T10:30:00.000Z",
    "updatedAt": "2026-04-03T11:00:00.000Z",
    "__v": 0
  },
  "success": true
}
```

### 4. Delete Record

- Method: `DELETE`
- Endpoint: `/api/records/delete-record/:id`
- Auth required: Yes
- Role allowed: `admin`

Successful response:

```json
{
  "statuscode": 200,
  "message": "Record deleted successfully",
  "data": {
    "_id": "660000000000000000000101",
    "user": "660000000000000000000001",
    "amount": 6200,
    "type": "income",
    "category": "Updated Salary",
    "date": "2026-04-03T10:30:00.000Z",
    "note": "Updated record note",
    "createdAt": "2026-04-03T10:30:00.000Z",
    "updatedAt": "2026-04-03T11:00:00.000Z",
    "__v": 0
  },
  "success": true
}
```

### 5. Filter Records

- Method: `GET`
- Endpoint: `/api/records/filter-records`
- Auth required: Yes
- Roles allowed: any authenticated user

Query parameters:

- `category`: filter by category
- `type`: `income` or `expense`
- `date`: filters records for one calendar day

Example:

```http
GET /api/records/filter-records?category=Salary&type=income&date=2026-04-03
Authorization: Bearer <access_token>
```

Successful response:

```json
{
  "statuscode": 200,
  "message": "Filtered records fetched",
  "data": [
    {
      "_id": "660000000000000000000101",
      "user": "660000000000000000000001",
      "amount": 5000,
      "type": "income",
      "category": "Salary",
      "date": "2026-04-03T10:30:00.000Z",
      "note": "March salary credited",
      "createdAt": "2026-04-03T10:30:00.000Z",
      "updatedAt": "2026-04-03T10:30:00.000Z",
      "__v": 0
    }
  ],
  "success": true
}
```

### 6. Dashboard Summary

- Method: `GET`
- Endpoint: `/api/records/dashboard`
- Auth required: Yes
- Roles allowed: `admin`, `analyst`

Successful response:

```json
{
  "statuscode": 200,
  "message": "Dashboard summary fetched successfully",
  "data": {
    "totalIncome": 12000,
    "totalExpense": 4500,
    "netBalance": 7500
  },
  "success": true
}
```

## Record Model

Record documents contain:

```json
{
  "user": "ObjectId",
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "Date",
  "note": "Optional note",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## User Roles

- `admin`: full access to record management
- `analyst`: dashboard access and authenticated read operations
- `viewer`: authenticated read operations only

## Notes

- The create, update, and delete record APIs are restricted to `admin`.
- The dashboard API is available to `admin` and `analyst`.
- Filtered records are limited to the authenticated user's own records.
- `view-record` currently returns all records from the database.

## Example Workflow

1. Register a user with role `admin`.
2. Login and copy the `accessToken`.
3. Call `/api/records/create-record` with `Authorization: Bearer <token>`.
4. Use the returned record `_id` to update or delete the record later.

## Available Scripts

```bash
npm run dev
```
