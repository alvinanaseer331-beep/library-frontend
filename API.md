# Library Management System — API Documentation

Frontend integration reference for the FastAPI backend.

---

## Base URL

```
http://127.0.0.1:8000
```

> If port `8000` is busy, the server may run on `http://127.0.0.1:8080`. Confirm the port in your terminal when starting uvicorn.

**Interactive docs:** `GET /docs`  
**OpenAPI JSON:** `GET /openapi.json`

---

## Authentication

Most protected endpoints require a JWT Bearer token.

**Header:**
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

Obtain a token via `POST /api/auth/login`.

**Roles:**
- `member` — regular user
- `admin` — full management access

**Default admin (seeded on first startup):**
- Username: `admin`
- Password: `admin123`

---

## Common Response Types

### Paginated Response
Used by most list endpoints.

```json
{
  "items": [],
  "total": 0,
  "page": 1,
  "page_size": 20
}
```

### Message Response
```json
{
  "message": "string"
}
```

### Error Response
```json
{
  "detail": "Error message"
}
```

Validation errors (`422`):
```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "error message",
      "type": "value_error"
    }
  ]
}
```

---

## 1. Authentication

### Register User
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/auth/register` |
| **Auth** | None |

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123",
  "full_name": "John Doe"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| email | string (email) | Yes | |
| username | string | Yes | min 3, max 100 chars |
| password | string | Yes | min 6 chars |
| full_name | string | No | |

**Response Body (`201`):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "role": "member",
  "is_active": true,
  "created_at": "2026-06-30T12:00:00",
  "updated_at": "2026-06-30T12:00:00"
}
```

**Status Codes:** `201` Created · `400` Email/username already exists · `422` Validation error

---

### Login
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/auth/login` |
| **Auth** | None |

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

| Field | Type | Required |
|-------|------|----------|
| username | string | Yes |
| password | string | Yes |

**Response Body (`200`):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Status Codes:** `200` OK · `401` Invalid credentials · `403` Inactive user · `422` Validation error

---

### Logout
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/auth/logout` |
| **Auth** | Bearer token required |

**Request Body:** None

**Response Body (`200`):**
```json
{
  "message": "Successfully logged out"
}
```

**Status Codes:** `200` OK · `401` Not authenticated

---

### Get Profile
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/auth/profile` |
| **Auth** | Bearer token required |

**Parameters:** None

**Response Body (`200`):** Same as Register response (`UserResponse`)

**Status Codes:** `200` OK · `401` Not authenticated

---

### Update Profile
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/auth/profile` |
| **Auth** | Bearer token required |

**Request Body:** (all fields optional)
```json
{
  "email": "newemail@example.com",
  "username": "newusername",
  "full_name": "New Name"
}
```

**Response Body (`200`):** `UserResponse`

**Status Codes:** `200` OK · `400` Email/username already in use · `401` Not authenticated · `422` Validation error

---

### Change Password
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/auth/change-password` |
| **Auth** | Bearer token required |

**Request Body:**
```json
{
  "current_password": "oldpassword",
  "new_password": "newpassword123"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| current_password | string | Yes | |
| new_password | string | Yes | min 6 chars |

**Response Body (`200`):**
```json
{
  "message": "Password changed successfully"
}
```

**Status Codes:** `200` OK · `400` Current password incorrect · `401` Not authenticated · `422` Validation error

---

## 2. Users (Admin Only)

> All endpoints require **Admin** role + Bearer token.

### List Users
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/users` |

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| page_size | integer | 20 | Items per page |

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "email": "user@example.com",
      "username": "johndoe",
      "full_name": "John Doe",
      "role": "member",
      "is_active": true,
      "created_at": "2026-06-30T12:00:00",
      "updated_at": "2026-06-30T12:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK · `401` Not authenticated · `403` Admin access required

---

### Get User by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/users/{user_id}` |

**Path Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| user_id | integer | User ID |

**Response Body (`200`):** `UserResponse`

**Status Codes:** `200` OK · `401` Not authenticated · `403` Admin required · `404` User not found

---

### Update User
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/users/{user_id}` |

**Path Parameters:** `user_id` (integer)

**Request Body:** (all fields optional)
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "is_active": true,
  "role": "admin"
}
```

| Field | Type | Notes |
|-------|------|-------|
| role | string | `"admin"` or `"member"` |

**Response Body (`200`):** `UserResponse`

**Status Codes:** `200` OK · `400` Invalid role / email or username taken · `401` · `403` · `404`

---

### Delete User
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/users/{user_id}` |

**Path Parameters:** `user_id` (integer)

**Request Body:** None

**Response Body (`200`):**
```json
{
  "message": "User deleted successfully"
}
```

**Status Codes:** `200` OK · `400` Cannot delete own account · `401` · `403` · `404`

---

## 3. Books

### List Books (with Search & Filters)
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/books` |
| **Auth** | None |

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| page_size | integer | 20 | Items per page |
| search | string | — | Search by book title |
| category | string | — | Filter by category name |
| author | string | — | Filter by author name |
| publisher | string | — | Filter by publisher name |
| language | string | — | Filter by language |
| available | boolean | — | `true` = has copies, `false` = none available |

**Example:**
```
GET /api/books?search=python&category=Programming&available=true
```

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "title": "Python Crash Course",
      "isbn": "9781593279288",
      "description": "A hands-on introduction to Python",
      "language": "English",
      "total_copies": 5,
      "available_copies": 3,
      "published_year": 2019,
      "category_id": 1,
      "author_id": 1,
      "publisher_id": 1,
      "created_at": "2026-06-30T12:00:00",
      "updated_at": "2026-06-30T12:00:00",
      "category_name": "Programming",
      "author_name": "Eric Matthes",
      "publisher_name": "No Starch Press"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK

---

### Get Book by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/books/{book_id}` |
| **Auth** | None |

**Path Parameters:** `book_id` (integer)

**Response Body (`200`):** Single `BookResponse` object (same shape as item above)

**Status Codes:** `200` OK · `404` Book not found

---

### Create Book (Admin)
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/books` |
| **Auth** | Admin + Bearer token |

**Request Body:**
```json
{
  "title": "Python Crash Course",
  "isbn": "9781593279288",
  "description": "A hands-on introduction to Python",
  "language": "English",
  "total_copies": 5,
  "published_year": 2019,
  "category_id": 1,
  "author_id": 1,
  "publisher_id": 1
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| title | string | Yes | max 300 chars |
| isbn | string | No | max 20 chars, unique |
| description | string | No | |
| language | string | No | |
| total_copies | integer | No | default `1`, min `1` |
| published_year | integer | No | |
| category_id | integer | No | |
| author_id | integer | No | |
| publisher_id | integer | No | |

**Response Body (`201`):** `BookResponse`

**Status Codes:** `201` Created · `400` ISBN already exists · `401` · `403` · `422`

---

### Update Book (Admin)
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/books/{book_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `book_id` (integer)

**Request Body:** (all fields optional — same fields as Create Book)

**Response Body (`200`):** `BookResponse`

**Status Codes:** `200` OK · `400` ISBN exists / total copies too low · `401` · `403` · `404` · `422`

---

### Delete Book (Admin)
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/books/{book_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `book_id` (integer)

**Response Body (`200`):**
```json
{
  "message": "Book deleted successfully"
}
```

**Status Codes:** `200` OK · `400` Book has active borrows · `401` · `403` · `404`

---

## 4. Categories

### List Categories
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/categories` |
| **Auth** | None |

**Query Parameters:** `page` (default 1), `page_size` (default 20)

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Programming",
      "description": "Software development books",
      "created_at": "2026-06-30T12:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK

---

### Get Category by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/categories/{category_id}` |
| **Auth** | None |

**Path Parameters:** `category_id` (integer)

**Response Body (`200`):** Single `CategoryResponse`

**Status Codes:** `200` OK · `404` Category not found

---

### Create Category (Admin)
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/categories` |
| **Auth** | Admin + Bearer token |

**Request Body:**
```json
{
  "name": "Programming",
  "description": "Software development books"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| name | string | Yes | max 100 chars, unique |
| description | string | No | |

**Response Body (`201`):** `CategoryResponse`

**Status Codes:** `201` Created · `400` Category already exists · `401` · `403` · `422`

---

### Update Category (Admin)
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/categories/{category_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `category_id` (integer)

**Request Body:** (optional) `name`, `description`

**Response Body (`200`):** `CategoryResponse`

**Status Codes:** `200` OK · `400` Name already exists · `401` · `403` · `404` · `422`

---

### Delete Category (Admin)
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/categories/{category_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `category_id` (integer)

**Response Body (`200`):** `MessageResponse`

**Status Codes:** `200` OK · `400` Category has books · `401` · `403` · `404`

---

## 5. Authors

### List Authors
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/authors` |
| **Auth** | None |

**Query Parameters:** `page`, `page_size`

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "name": "Eric Matthes",
      "bio": "Python educator",
      "created_at": "2026-06-30T12:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK

---

### Get Author by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/authors/{author_id}` |
| **Auth** | None |

**Path Parameters:** `author_id` (integer)

**Response Body (`200`):** Single `AuthorResponse`

**Status Codes:** `200` OK · `404` Author not found

---

### Create Author (Admin)
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/authors` |
| **Auth** | Admin + Bearer token |

**Request Body:**
```json
{
  "name": "Eric Matthes",
  "bio": "Python educator"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| name | string | Yes | max 200 chars |
| bio | string | No | |

**Response Body (`201`):** `AuthorResponse`

**Status Codes:** `201` Created · `401` · `403` · `422`

---

### Update Author (Admin)
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/authors/{author_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `author_id` (integer)

**Request Body:** (optional) `name`, `bio`

**Response Body (`200`):** `AuthorResponse`

**Status Codes:** `200` OK · `401` · `403` · `404` · `422`

---

### Delete Author (Admin)
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/authors/{author_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `author_id` (integer)

**Response Body (`200`):** `MessageResponse`

**Status Codes:** `200` OK · `400` Author has books · `401` · `403` · `404`

---

## 6. Publishers

### List Publishers
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/publishers` |
| **Auth** | None |

**Query Parameters:** `page`, `page_size`

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "name": "No Starch Press",
      "address": "San Francisco, CA",
      "contact": "info@nostarch.com",
      "created_at": "2026-06-30T12:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK

---

### Get Publisher by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/publishers/{publisher_id}` |
| **Auth** | None |

**Path Parameters:** `publisher_id` (integer)

**Response Body (`200`):** Single `PublisherResponse`

**Status Codes:** `200` OK · `404` Publisher not found

---

### Create Publisher (Admin)
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/publishers` |
| **Auth** | Admin + Bearer token |

**Request Body:**
```json
{
  "name": "No Starch Press",
  "address": "San Francisco, CA",
  "contact": "info@nostarch.com"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| name | string | Yes | max 200 chars |
| address | string | No | |
| contact | string | No | |

**Response Body (`201`):** `PublisherResponse`

**Status Codes:** `201` Created · `401` · `403` · `422`

---

### Update Publisher (Admin)
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/publishers/{publisher_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `publisher_id` (integer)

**Request Body:** (optional) `name`, `address`, `contact`

**Response Body (`200`):** `PublisherResponse`

**Status Codes:** `200` OK · `401` · `403` · `404` · `422`

---

### Delete Publisher (Admin)
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/publishers/{publisher_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `publisher_id` (integer)

**Response Body (`200`):** `MessageResponse`

**Status Codes:** `200` OK · `400` Publisher has books · `401` · `403` · `404`

---

## 7. Borrow Books

### Borrow a Book
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/borrow` |
| **Auth** | Bearer token required |

**Request Body:**
```json
{
  "book_id": 1
}
```

| Field | Type | Required |
|-------|------|----------|
| book_id | integer | Yes |

**Response Body (`201`):**
```json
{
  "id": 1,
  "user_id": 2,
  "book_id": 1,
  "borrowed_at": "2026-06-30T12:00:00",
  "due_date": "2026-07-14T12:00:00",
  "returned_at": null,
  "status": "active",
  "book_title": "Python Crash Course",
  "username": "johndoe"
}
```

**Status Codes:** `201` Created · `400` Book unavailable / already borrowed · `401` · `404` Book not found · `422`

---

### List Borrow Records
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/borrow` |
| **Auth** | Bearer token required |

**Query Parameters:** `page`, `page_size`

> Members see only their own records. Admins see all.

**Response Body (`200`):** Paginated `BorrowResponse` list

**Status Codes:** `200` OK · `401`

---

### Get My Borrowed Books (Active)
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/borrow/my-books` |
| **Auth** | Bearer token required |

**Query Parameters:** `page`, `page_size`

**Response Body (`200`):** Paginated `BorrowResponse` (only active borrows for current user)

**Status Codes:** `200` OK · `401`

---

### Get Borrow Record by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/borrow/{borrow_id}` |
| **Auth** | Bearer token required |

**Path Parameters:** `borrow_id` (integer)

**Response Body (`200`):** `BorrowResponse`

**Status Codes:** `200` OK · `401` · `403` Access denied · `404`

---

### Return a Book
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/borrow/{borrow_id}/return` |
| **Auth** | Bearer token required |

**Path Parameters:** `borrow_id` (integer)

**Request Body:** None

> If returned after due date, a fine is automatically created.

**Response Body (`200`):** `BorrowResponse` (status becomes `"returned"`)

**Status Codes:** `200` OK · `400` Already returned · `401` · `403` · `404`

---

### Delete Borrow Record (Admin)
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/borrow/{borrow_id}` |
| **Auth** | Admin + Bearer token |

**Path Parameters:** `borrow_id` (integer)

**Response Body (`200`):** `MessageResponse`

**Status Codes:** `200` OK · `401` · `403` · `404`

---

## 8. Reservations (Book Hold)

### Create Reservation
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/reservations` |
| **Auth** | Bearer token required |

**Request Body:**
```json
{
  "book_id": 1
}
```

| Field | Type | Required |
|-------|------|----------|
| book_id | integer | Yes |

> Only for unavailable books (no available copies).

**Response Body (`201`):**
```json
{
  "id": 1,
  "user_id": 2,
  "book_id": 1,
  "reserved_at": "2026-06-30T12:00:00",
  "expires_at": "2026-07-03T12:00:00",
  "status": "active",
  "book_title": "Python Crash Course",
  "username": "johndoe"
}
```

**Status Codes:** `201` Created · `400` Book available / already reserved · `401` · `404` · `422`

---

### List Reservations
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reservations` |
| **Auth** | Bearer token required |

**Query Parameters:** `page`, `page_size`

> Members see only their own. Admins see all.

**Response Body (`200`):** Paginated `ReservationResponse`

**Status Codes:** `200` OK · `401`

---

### Get Reservation by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reservations/{reservation_id}` |
| **Auth** | Bearer token required |

**Path Parameters:** `reservation_id` (integer)

**Response Body (`200`):** `ReservationResponse`

**Status Codes:** `200` OK · `401` · `403` · `404`

---

### Cancel Reservation
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/reservations/{reservation_id}` |
| **Auth** | Bearer token required |

**Path Parameters:** `reservation_id` (integer)

**Response Body (`200`):**
```json
{
  "message": "Reservation cancelled successfully"
}
```

**Status Codes:** `200` OK · `401` · `403` · `404`

---

## 9. Fine Management

### List Fines
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/fines` |
| **Auth** | Bearer token required |

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| page_size | integer | 20 | Items per page |
| paid | boolean | — | Filter by payment status |

> Members see only their own fines. Admins see all.

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "borrow_id": 1,
      "user_id": 2,
      "amount": 5.0,
      "reason": "Overdue by 5 day(s)",
      "paid": false,
      "paid_at": null,
      "created_at": "2026-06-30T12:00:00",
      "username": "johndoe"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK · `401`

---

### Get Fine by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/fines/{fine_id}` |
| **Auth** | Bearer token required |

**Path Parameters:** `fine_id` (integer)

**Response Body (`200`):** `FineResponse`

**Status Codes:** `200` OK · `401` · `403` · `404`

---

### Pay Fine
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/fines/{fine_id}/pay` |
| **Auth** | Bearer token required |

**Path Parameters:** `fine_id` (integer)

**Request Body:** None

**Response Body (`200`):** `FineResponse` (with `paid: true` and `paid_at` set)

**Status Codes:** `200` OK · `400` Fine already paid · `401` · `403` · `404`

---

## 10. Dashboard

### Get Dashboard Stats
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/dashboard` |
| **Auth** | Bearer token required |

**Parameters:** None

**Response Body (`200`):**
```json
{
  "total_books": 100,
  "total_users": 50,
  "active_borrows": 12,
  "overdue_borrows": 3,
  "active_reservations": 5,
  "unpaid_fines": 2,
  "total_fine_amount": 15.0,
  "available_books": 80
}
```

> For members, borrow/reservation/fine counts are scoped to the current user. `total_users` is `1` for members.

**Status Codes:** `200` OK · `401`

---

## 11. Notifications

### List Notifications
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/notifications` |
| **Auth** | Bearer token required |

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| page_size | integer | 20 | Items per page |
| unread_only | boolean | false | Show only unread |

**Response Body (`200`):**
```json
{
  "items": [
    {
      "id": 1,
      "user_id": 2,
      "title": "Book Due Soon",
      "message": "Your book is due in 2 days.",
      "read": false,
      "created_at": "2026-06-30T12:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

**Status Codes:** `200` OK · `401`

---

### Create Notification (Admin)
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/notifications` |
| **Auth** | Admin + Bearer token |

**Request Body:**
```json
{
  "user_id": 2,
  "title": "Book Due Soon",
  "message": "Your book is due in 2 days."
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| user_id | integer | Yes | Target user |
| title | string | Yes | max 200 chars |
| message | string | Yes | |

**Response Body (`201`):** `NotificationResponse`

**Status Codes:** `201` Created · `401` · `403` · `422`

---

### Mark Notification as Read
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/notifications/{notification_id}/read` |
| **Auth** | Bearer token required |

**Path Parameters:** `notification_id` (integer)

**Request Body:** None

**Response Body (`200`):** `NotificationResponse` (with `read: true`)

**Status Codes:** `200` OK · `401` · `404`

---

### Delete Notification
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/notifications/{notification_id}` |
| **Auth** | Bearer token required |

**Path Parameters:** `notification_id` (integer)

**Response Body (`200`):** `MessageResponse`

**Status Codes:** `200` OK · `401` · `404`

---

## 12. Reviews & Ratings

### Create Review
| | |
|---|---|
| **Method** | `POST` |
| **URL** | `/api/reviews` |
| **Auth** | Bearer token required |

**Request Body:**
```json
{
  "book_id": 1,
  "rating": 5,
  "comment": "Excellent book!"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| book_id | integer | Yes | |
| rating | integer | Yes | 1–5 |
| comment | string | No | |

**Response Body (`201`):**
```json
{
  "id": 1,
  "user_id": 2,
  "book_id": 1,
  "rating": 5,
  "comment": "Excellent book!",
  "created_at": "2026-06-30T12:00:00",
  "updated_at": "2026-06-30T12:00:00",
  "username": "johndoe",
  "book_title": "Python Crash Course"
}
```

**Status Codes:** `201` Created · `400` Already reviewed · `401` · `404` Book not found · `422`

---

### List Reviews
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reviews` |
| **Auth** | None |

**Query Parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | integer | 1 | Page number |
| page_size | integer | 20 | Items per page |
| book_id | integer | — | Filter by book |
| user_id | integer | — | Filter by user |

**Response Body (`200`):** Paginated `ReviewResponse`

**Status Codes:** `200` OK

---

### Get Review by ID
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reviews/{review_id}` |
| **Auth** | None |

**Path Parameters:** `review_id` (integer)

**Response Body (`200`):** `ReviewResponse`

**Status Codes:** `200` OK · `404`

---

### Update Review
| | |
|---|---|
| **Method** | `PUT` |
| **URL** | `/api/reviews/{review_id}` |
| **Auth** | Bearer token required (owner or admin) |

**Path Parameters:** `review_id` (integer)

**Request Body:** (optional)
```json
{
  "rating": 4,
  "comment": "Updated review"
}
```

**Response Body (`200`):** `ReviewResponse`

**Status Codes:** `200` OK · `401` · `403` · `404` · `422`

---

### Delete Review
| | |
|---|---|
| **Method** | `DELETE` |
| **URL** | `/api/reviews/{review_id}` |
| **Auth** | Bearer token required (owner or admin) |

**Path Parameters:** `review_id` (integer)

**Response Body (`200`):** `MessageResponse`

**Status Codes:** `200` OK · `401` · `403` · `404`

---

## 13. Reports (Admin Only)

> All endpoints require **Admin** role + Bearer token.  
> Responses use `{ "items": [...], "total": N }` (not paginated).

### Borrowed Books Report
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reports/borrowed-books` |

**Parameters:** None

**Response Body (`200`):**
```json
{
  "items": [ /* BorrowResponse[] — active borrows only */ ],
  "total": 12
}
```

**Status Codes:** `200` OK · `401` · `403`

---

### Overdue Books Report
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reports/overdue-books` |

**Parameters:** None

**Response Body (`200`):**
```json
{
  "items": [ /* BorrowResponse[] — active & past due date */ ],
  "total": 3
}
```

**Status Codes:** `200` OK · `401` · `403`

---

### Fines Report
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reports/fines` |

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| paid | boolean | Filter by payment status |

**Response Body (`200`):**
```json
{
  "items": [ /* FineResponse[] */ ],
  "total": 5
}
```

**Status Codes:** `200` OK · `401` · `403`

---

### Users Report
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reports/users` |

**Parameters:** None

**Response Body (`200`):**
```json
{
  "items": [ /* UserResponse[] */ ],
  "total": 50
}
```

**Status Codes:** `200` OK · `401` · `403`

---

### Books Report
| | |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/reports/books` |

**Parameters:** None

**Response Body (`200`):**
```json
{
  "items": [ /* BookResponse[] */ ],
  "total": 100
}
```

**Status Codes:** `200` OK · `401` · `403`

---

## Frontend Integration Quick Reference

### Axios Example
```javascript
const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token after login
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Login
const { data } = await api.post("/api/auth/login", {
  username: "admin",
  password: "admin123",
});
localStorage.setItem("access_token", data.access_token);

// Fetch books with search
const books = await api.get("/api/books", {
  params: { search: "python", available: true, page: 1 },
});
```

### Endpoint Summary Table

| # | Method | Endpoint | Auth |
|---|--------|----------|------|
| 1 | POST | `/api/auth/register` | None |
| 2 | POST | `/api/auth/login` | None |
| 3 | POST | `/api/auth/logout` | User |
| 4 | GET | `/api/auth/profile` | User |
| 5 | PUT | `/api/auth/profile` | User |
| 6 | PUT | `/api/auth/change-password` | User |
| 7 | GET | `/api/users` | Admin |
| 8 | GET | `/api/users/{id}` | Admin |
| 9 | PUT | `/api/users/{id}` | Admin |
| 10 | DELETE | `/api/users/{id}` | Admin |
| 11 | GET | `/api/books` | None |
| 12 | GET | `/api/books/{id}` | None |
| 13 | POST | `/api/books` | Admin |
| 14 | PUT | `/api/books/{id}` | Admin |
| 15 | DELETE | `/api/books/{id}` | Admin |
| 16 | GET | `/api/categories` | None |
| 17 | GET | `/api/categories/{id}` | None |
| 18 | POST | `/api/categories` | Admin |
| 19 | PUT | `/api/categories/{id}` | Admin |
| 20 | DELETE | `/api/categories/{id}` | Admin |
| 21 | GET | `/api/authors` | None |
| 22 | GET | `/api/authors/{id}` | None |
| 23 | POST | `/api/authors` | Admin |
| 24 | PUT | `/api/authors/{id}` | Admin |
| 25 | DELETE | `/api/authors/{id}` | Admin |
| 26 | GET | `/api/publishers` | None |
| 27 | GET | `/api/publishers/{id}` | None |
| 28 | POST | `/api/publishers` | Admin |
| 29 | PUT | `/api/publishers/{id}` | Admin |
| 30 | DELETE | `/api/publishers/{id}` | Admin |
| 31 | POST | `/api/borrow` | User |
| 32 | GET | `/api/borrow` | User |
| 33 | GET | `/api/borrow/my-books` | User |
| 34 | GET | `/api/borrow/{id}` | User |
| 35 | PUT | `/api/borrow/{id}/return` | User |
| 36 | DELETE | `/api/borrow/{id}` | Admin |
| 37 | POST | `/api/reservations` | User |
| 38 | GET | `/api/reservations` | User |
| 39 | GET | `/api/reservations/{id}` | User |
| 40 | DELETE | `/api/reservations/{id}` | User |
| 41 | GET | `/api/fines` | User |
| 42 | GET | `/api/fines/{id}` | User |
| 43 | PUT | `/api/fines/{id}/pay` | User |
| 44 | GET | `/api/dashboard` | User |
| 45 | GET | `/api/notifications` | User |
| 46 | POST | `/api/notifications` | Admin |
| 47 | PUT | `/api/notifications/{id}/read` | User |
| 48 | DELETE | `/api/notifications/{id}` | User |
| 49 | POST | `/api/reviews` | User |
| 50 | GET | `/api/reviews` | None |
| 51 | GET | `/api/reviews/{id}` | None |
| 52 | PUT | `/api/reviews/{id}` | User |
| 53 | DELETE | `/api/reviews/{id}` | User |
| 54 | GET | `/api/reports/borrowed-books` | Admin |
| 55 | GET | `/api/reports/overdue-books` | Admin |
| 56 | GET | `/api/reports/fines` | Admin |
| 57 | GET | `/api/reports/users` | Admin |
| 58 | GET | `/api/reports/books` | Admin |

**Auth legend:** `None` = public · `User` = any logged-in user · `Admin` = admin role only
