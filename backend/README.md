# Sweet Shop Management System - Backend API

## Overview
A robust RESTful API backend for managing a sweet shop inventory system. Built with FastAPI, MongoDB, and JWT authentication.

## Features
- **User Authentication**: JWT-based authentication with registration and login
- **Role-Based Access Control**: Admin and customer roles with different permissions
- **Sweet Inventory Management**: Full CRUD operations for sweet products
- **Search & Filter**: Advanced search by name, category, and price range
- **Purchase System**: Real-time inventory tracking with purchase functionality
- **Admin Controls**: Restock inventory, add/update/delete products

## Technology Stack
- **Framework**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing
- **Libraries**: Motor (async MongoDB driver), Pydantic (data validation), python-jose (JWT)

## Setup Instructions

### Prerequisites
- Python 3.9+
- MongoDB running on localhost:27017
- pip or pipenv for package management

### Installation

1. Navigate to the backend directory:
```bash
cd /app/backend
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment variables (`.env`):
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
JWT_SECRET_KEY="sweet-shop-jwt-secret-key-2025-production"
```

4. Start the server:
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

The API will be available at: `http://localhost:8001`

## API Documentation

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "is_admin": false
}

Response: 201 Created
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "is_admin": false,
    "created_at": "2025-12-12T..."
  }
}
```

**Note**: The first registered user automatically becomes an admin.

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {...}
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer {token}

Response: 200 OK
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "User Name",
  "is_admin": false,
  "created_at": "2025-12-12T..."
}
```

### Sweet Management Endpoints (Protected)

#### Create Sweet (Admin Only)
```
POST /api/sweets
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Chocolate Donut",
  "category": "Donuts",
  "price": 2.99,
  "quantity": 50,
  "description": "Delicious chocolate glazed donut",
  "image_url": "https://example.com/image.jpg"
}

Response: 201 Created
```

#### Get All Sweets
```
GET /api/sweets
Authorization: Bearer {token}

Response: 200 OK
[
  {
    "id": "uuid",
    "name": "Chocolate Donut",
    "category": "Donuts",
    "price": 2.99,
    "quantity": 50,
    "description": "Delicious chocolate glazed donut",
    "image_url": "https://...",
    "created_at": "2025-12-12T...",
    "updated_at": "2025-12-12T..."
  }
]
```

#### Search Sweets
```
GET /api/sweets/search?name=donut&category=Donuts&min_price=2&max_price=5
Authorization: Bearer {token}

Response: 200 OK
[...]
```

Query Parameters:
- `name`: Search by sweet name (case-insensitive)
- `category`: Filter by category (case-insensitive)
- `min_price`: Minimum price filter
- `max_price`: Maximum price filter

#### Get Sweet by ID
```
GET /api/sweets/{sweet_id}
Authorization: Bearer {token}

Response: 200 OK
```

#### Update Sweet (Admin Only)
```
PUT /api/sweets/{sweet_id}
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 3.99,
  "quantity": 100
}

Response: 200 OK
```

#### Delete Sweet (Admin Only)
```
DELETE /api/sweets/{sweet_id}
Authorization: Bearer {admin_token}

Response: 200 OK
{
  "message": "Sweet deleted successfully"
}
```

### Inventory Management Endpoints

#### Purchase Sweet
```
POST /api/sweets/{sweet_id}/purchase
Authorization: Bearer {token}
Content-Type: application/json

{
  "quantity": 2
}

Response: 200 OK
{
  "id": "uuid",
  "name": "Chocolate Donut",
  "quantity": 48,
  ...
}
```

**Note**: Returns 400 error if insufficient stock.

#### Restock Sweet (Admin Only)
```
POST /api/sweets/{sweet_id}/restock
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "quantity": 25
}

Response: 200 OK
{
  "id": "uuid",
  "name": "Blueberry Muffin",
  "quantity": 25,
  ...
}
```

## Testing

### Manual Testing with curl

1. Register an admin user:
```bash
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetshop.com","password":"admin123","name":"Admin User","is_admin":true}'
```

2. Login and get token:
```bash
TOKEN=$(curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetshop.com","password":"admin123"}' | jq -r '.access_token')
```

3. Create a sweet:
```bash
curl -X POST http://localhost:8001/api/sweets \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Chocolate Donut","category":"Donuts","price":2.99,"quantity":50}'
```

4. Get all sweets:
```bash
curl -X GET http://localhost:8001/api/sweets \
  -H "Authorization: Bearer $TOKEN"
```

## Database Schema

### Users Collection
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "User Name",
  "password_hash": "bcrypt_hash",
  "is_admin": false,
  "created_at": "2025-12-12T..."
}
```

### Sweets Collection
```json
{
  "id": "uuid",
  "name": "Chocolate Donut",
  "category": "Donuts",
  "price": 2.99,
  "quantity": 50,
  "description": "Description text",
  "image_url": "https://...",
  "created_at": "2025-12-12T...",
  "updated_at": "2025-12-12T..."
}
```

## Security Features
- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access**: Admin-only endpoints protected
- **CORS Configuration**: Configurable CORS origins
- **Token Expiration**: 24-hour token validity

## Error Handling
The API returns appropriate HTTP status codes:
- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data or insufficient stock
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Insufficient permissions (not admin)
- `404 Not Found`: Resource not found

## API Endpoints Summary

| Method | Endpoint | Auth | Admin Only | Description |
|--------|----------|------|------------|-------------|
| GET | `/api/` | No | No | API root |
| POST | `/api/auth/register` | No | No | Register new user |
| POST | `/api/auth/login` | No | No | User login |
| GET | `/api/auth/me` | Yes | No | Get current user |
| POST | `/api/sweets` | Yes | Yes | Create sweet |
| GET | `/api/sweets` | Yes | No | List all sweets |
| GET | `/api/sweets/search` | Yes | No | Search sweets |
| GET | `/api/sweets/{id}` | Yes | No | Get sweet details |
| PUT | `/api/sweets/{id}` | Yes | Yes | Update sweet |
| DELETE | `/api/sweets/{id}` | Yes | Yes | Delete sweet |
| POST | `/api/sweets/{id}/purchase` | Yes | No | Purchase sweet |
| POST | `/api/sweets/{id}/restock` | Yes | Yes | Restock sweet |

## Development

### Project Structure
```
backend/
├── server.py         # Main application file
├── requirements.txt  # Python dependencies
├── .env             # Environment variables
└── README.md        # This file
```

### Key Dependencies
- `fastapi==0.110.1`: Modern web framework
- `motor==3.3.1`: Async MongoDB driver
- `pyjwt>=2.10.1`: JWT token handling
- `passlib>=1.7.4`: Password hashing
- `bcrypt==4.1.3`: Bcrypt password hashing
- `python-jose>=3.3.0`: JWT encoding/decoding
- `pydantic>=2.6.4`: Data validation

## My AI Usage

This backend API was developed with the assistance of E1 AI agent on the Emergent platform. The AI helped with:
- **Architecture Design**: Structuring the FastAPI application with proper separation of concerns
- **Security Implementation**: Implementing JWT authentication, password hashing, and role-based access control
- **MongoDB Integration**: Setting up async Motor driver with proper ObjectId handling
- **API Design**: Creating RESTful endpoints following best practices
- **Error Handling**: Implementing comprehensive error responses with appropriate status codes
- **Testing**: Creating curl test commands to validate all endpoints
- **Documentation**: Generating comprehensive API documentation

The AI provided code snippets, best practices, and debugging assistance throughout the development process, ensuring a production-ready backend system.

## License
MIT License
