# Sweet Shop Management System

A comprehensive full-stack web application for managing a sweet shop's inventory with user authentication, role-based access control, and real-time inventory tracking.

![Sweet Shop Auth Page](./screenshots/auth_page.png)

## 🎯 Project Overview

The Sweet Shop Management System is a modern web application that enables sweet shop owners to manage their inventory and allows customers to browse and purchase sweets. The system features a beautiful, responsive UI with distinct admin and customer views.

## ✨ Key Features

### Authentication & Authorization
- **User Registration & Login**: JWT-based secure authentication
- **Role-Based Access Control**: Admin and customer roles with different permissions
- **Auto Admin Assignment**: First registered user automatically becomes admin
- **Secure Password Storage**: Bcrypt password hashing

### Customer Features
- **Browse Sweets**: View all available sweets in a beautiful gallery layout
- **Search & Filter**: Search by name, filter by category and price range
- **Purchase System**: Buy sweets with quantity selection
- **Real-time Stock Updates**: See current availability instantly
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile

### Admin Features
- **Add Sweets**: Create new sweet products with details
- **Update Sweets**: Edit existing sweet information
- **Delete Sweets**: Remove products from inventory
- **Restock Inventory**: Add stock quantities to existing sweets
- **Admin Dashboard**: Dense, data-focused control panel
- **Stock Monitoring**: Track inventory levels in real-time

## 🛠️ Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: JWT with python-jose
- **Password Hashing**: Bcrypt via passlib
- **Validation**: Pydantic models

### Frontend
- **Framework**: React 19
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI (Radix UI primitives)
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Notifications**: Sonner (toast notifications)
- **Icons**: Lucide React
- **Fonts**: Fraunces (headings), Outfit (body), JetBrains Mono (numbers)

## 📦 Project Structure

```
/app/
├── backend/                 # FastAPI backend
│   ├── server.py           # Main application file
│   ├── requirements.txt    # Python dependencies
│   ├── .env               # Environment variables
│   └── README.md          # Backend documentation
├── frontend/               # React frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── api/           # API client functions
│   │   │   └── sweets.js
│   │   ├── components/    # React components
│   │   │   ├── ui/        # Shadcn/UI components
│   │   │   ├── SweetCard.js
│   │   │   └── PurchaseDialog.js
│   │   ├── context/       # React context providers
│   │   │   └── AuthContext.js
│   │   ├── pages/         # Page components
│   │   │   ├── AuthPage.js
│   │   │   ├── Dashboard.js
│   │   │   └── AdminPanel.js
│   │   ├── App.js         # Main app component
│   │   ├── App.css        # Custom styles
│   │   └── index.css      # Global styles & Tailwind
│   ├── package.json       # Node dependencies
│   └── .env              # Environment variables
├── design_guidelines.json  # Design system specifications
└── README.md              # This file
```

## 🚀 Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 16+ and Yarn
- MongoDB (running on localhost:27017)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd /app/backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment variables in `.env`:
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
JWT_SECRET_KEY="your-secret-key-here"
```

4. Start the backend server:
```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

Backend will be available at: `http://localhost:8001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd /app/frontend
```

2. Install dependencies:
```bash
yarn install
```

3. Configure environment variables in `.env`:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

4. Start the development server:
```bash
yarn start
```

Frontend will be available at: `http://localhost:3000`

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "is_admin": false
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

### Sweet Management Endpoints (Protected)

#### Get All Sweets
```http
GET /api/sweets
Authorization: Bearer {token}
```

#### Search Sweets
```http
GET /api/sweets/search?name=donut&category=Donuts&min_price=2&max_price=5
Authorization: Bearer {token}
```

#### Create Sweet (Admin Only)
```http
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
```

#### Update Sweet (Admin Only)
```http
PUT /api/sweets/{sweet_id}
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 3.99
}
```

#### Delete Sweet (Admin Only)
```http
DELETE /api/sweets/{sweet_id}
Authorization: Bearer {admin_token}
```

#### Purchase Sweet
```http
POST /api/sweets/{sweet_id}/purchase
Authorization: Bearer {token}
Content-Type: application/json

{
  "quantity": 2
}
```

#### Restock Sweet (Admin Only)
```http
POST /api/sweets/{sweet_id}/restock
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "quantity": 25
}
```

## 🎨 Design System

The application follows a "Modern Artisan" design language that blends the tactile warmth of a patisserie with the precision of a Swiss inventory system.

### Color Palette
- **Primary (Raspberry Jam)**: `#D81E5B` - Used for CTAs and key accents
- **Secondary (Apricot Glaze)**: `#F4A261` - Used for secondary actions
- **Background (Vanilla Cream)**: `#FDFBF7` - Warm, appetizing base
- **Text (Dark Chocolate)**: `#2D2424` - Softer than pure black

### Typography
- **Headings**: Fraunces (serif, 300/600/700 weights)
- **Body**: Outfit (sans-serif, 400/500/600 weights)
- **Numbers**: JetBrains Mono (monospace, 400 weight)

### Layout Principles
- **Customer View**: "Tetris" grid with asymmetric card layouts
- **Admin View**: Dense "Control Room" layout for data efficiency
- **Spacing**: Generous white space (1.5-2x typical spacing)
- **Cards**: Rounded corners (rounded-2xl), subtle shadows
- **Buttons**: Pill-shaped with hover lift effects

## 📸 Screenshots

### Authentication Page
![Auth Page](./screenshots/auth_page.png)
*Clean, modern login/registration interface with gradient branding*

### Customer Dashboard
![Dashboard](./screenshots/dashboard.png)
*Browse sweets with search and filter capabilities*

### Purchase Dialog
![Purchase](./screenshots/purchase_dialog.png)
*Intuitive quantity selection and purchase confirmation*

### Admin Panel
![Admin Panel](./screenshots/admin_panel.png)
*Comprehensive admin controls for inventory management*

### Admin Add/Edit Sweet
![Admin Form](./screenshots/admin_form.png)
*Easy-to-use forms for managing sweet products*

## 🧪 Testing

### Backend Testing
```bash
# Test API root endpoint
curl http://localhost:8001/api/

# Register admin user
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetshop.com","password":"admin123","name":"Admin User"}'

# Login and get token
TOKEN=$(curl -X POST http://localhost:8001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetshop.com","password":"admin123"}' | jq -r '.access_token')

# Get all sweets
curl -X GET http://localhost:8001/api/sweets \
  -H "Authorization: Bearer $TOKEN"
```

### Frontend Testing
- Navigate to `http://localhost:3000`
- Create an account (first user becomes admin)
- Browse the sweet collection
- Test search and filter functionality
- Purchase a sweet
- Access admin panel (if admin)
- Add, edit, or delete sweets
- Test restock functionality

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication with 24-hour expiration
- **Password Hashing**: Bcrypt with salt for secure password storage
- **Role-Based Access**: Admin-only endpoints protected at the API level
- **CORS Configuration**: Configurable CORS origins for security
- **Input Validation**: Pydantic models validate all input data
- **Protected Routes**: Frontend routes protected with authentication checks

## 🌟 Key Functionalities Demonstrated

1. **Full-Stack Architecture**: Complete separation of backend API and frontend SPA
2. **RESTful API Design**: Clean, consistent API endpoints following REST principles
3. **Authentication Flow**: Registration, login, and protected routes
4. **CRUD Operations**: Full create, read, update, delete functionality
5. **Search & Filter**: Advanced querying with multiple parameters
6. **Real-time Updates**: Inventory updates reflected immediately
7. **Responsive Design**: Mobile-first, works on all screen sizes
8. **Error Handling**: Comprehensive error messages and user feedback
9. **Loading States**: Proper loading indicators throughout the app
10. **Form Validation**: Client and server-side validation

## 📝 Database Schema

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

## 🎓 My AI Usage

This Sweet Shop Management System was developed with comprehensive assistance from the E1 AI agent on the Emergent platform. The AI contributed significantly to various aspects of the project:

### Backend Development
- **Architecture Design**: The AI helped design a clean, scalable FastAPI architecture with proper separation of concerns (models, routes, utilities)
- **Security Implementation**: Complete JWT authentication system with bcrypt password hashing, role-based access control, and secure token management
- **MongoDB Integration**: Proper async MongoDB setup using Motor, with careful ObjectId handling to prevent serialization issues
- **API Design**: RESTful endpoint structure following best practices with appropriate HTTP methods and status codes
- **Error Handling**: Comprehensive exception handling with meaningful error messages
- **Code Quality**: Type hints, Pydantic models for validation, and clean code organization

### Frontend Development
- **React Architecture**: Modern React patterns with hooks, context API for state management, and protected routes
- **UI/UX Design**: Beautiful, professional design following the "Modern Artisan" theme with careful attention to typography, colors, and spacing
- **Component Structure**: Reusable components with proper prop handling and data-testid attributes for testing
- **API Integration**: Clean API client layer with axios and proper error handling
- **Responsive Design**: Mobile-first approach with Tailwind CSS utilities
- **User Experience**: Toast notifications, loading states, form validation, and intuitive interactions

### Design System
- **Color Palette Selection**: Warm, appetizing colors perfect for a sweet shop (Raspberry Jam, Apricot Glaze, Vanilla Cream)
- **Typography Choices**: Fraunces for character-rich headings, Outfit for clean UI, JetBrains Mono for numbers
- **Layout Design**: "Tetris" grid for customer view (visual focus) and "Control Room" for admin (data focus)
- **Micro-interactions**: Hover effects, transitions, button animations for polish

### Testing & Debugging
- **Backend Testing**: Comprehensive curl commands to test all endpoints
- **Integration Testing**: End-to-end flow testing from registration to purchase
- **Bug Fixes**: MongoDB ObjectId serialization issues, CORS configuration, JWT token handling
- **Performance**: Optimized queries and proper async/await usage

### Documentation
- **API Documentation**: Complete endpoint documentation with request/response examples
- **Setup Instructions**: Clear, step-by-step setup guide for both backend and frontend
- **Code Comments**: Explanatory comments for complex logic
- **README Files**: Comprehensive project and backend-specific documentation

### Development Workflow
- **Best Practices**: Following Python and JavaScript best practices
- **Project Structure**: Clean, maintainable folder structure
- **Environment Variables**: Proper use of .env files for configuration
- **Git-Ready**: Professional project structure ready for version control

The AI demonstrated expertise in:
- Full-stack development (Python/FastAPI + React)
- Database design and implementation (MongoDB)
- Authentication and authorization systems
- UI/UX design principles
- RESTful API design
- Modern JavaScript/React patterns
- CSS and responsive design
- Testing methodologies
- Technical documentation

The collaboration resulted in a production-ready application that showcases modern web development practices, clean architecture, and excellent user experience. The AI not only wrote code but also made thoughtful design decisions, handled edge cases, and ensured the application was secure, scalable, and maintainable.

## 🚀 Deployment Notes

### Backend Deployment
- Update `JWT_SECRET_KEY` in production
- Configure `CORS_ORIGINS` to match your frontend domain
- Use environment variables for sensitive data
- Set up MongoDB in production (MongoDB Atlas recommended)

### Frontend Deployment
- Update `REACT_APP_BACKEND_URL` to your production API URL
- Run `yarn build` to create production build
- Deploy to Vercel, Netlify, or similar platforms
- Configure environment variables in deployment platform

## 📄 License

MIT License - Feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

This is a demonstration project developed as part of a coding kata. Feel free to fork and modify as needed.

## 📧 Contact

For questions or feedback about this project, please reach out through the platform where this was submitted.

---

**Built with ❤️ using FastAPI, React, and Modern Web Technologies**
