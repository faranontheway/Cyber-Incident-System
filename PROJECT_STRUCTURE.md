# Cyber Incident Case Management System - Complete Folder Structure

```
cyber-incident-system/
│
├── backend/                              # Node.js/Express Backend (MVC Architecture)
│   ├── config/
│   │   └── database.js                  # PostgreSQL/Sequelize configuration
│   │
│   ├── models/                          # MVC: Models (Data Layer)
│   │   ├── index.js                     # Model relationships and exports
│   │   ├── User.js                      # User model with role-based access
│   │   ├── Case.js                      # Case/Incident model
│   │   ├── Evidence.js                  # Evidence/File model
│   │   ├── CaseNote.js                  # Case notes/comments model
│   │   ├── AuditLog.js                  # Audit trail model
│   │   └── CaseStatusHistory.js         # Case status tracking model
│   │
│   ├── controllers/                     # MVC: Controllers (Business Logic)
│   │   ├── authController.js            # Authentication logic
│   │   ├── caseController.js            # Case management logic
│   │   ├── evidenceController.js        # Evidence management logic
│   │   ├── userController.js            # User management logic
│   │   └── dashboardController.js       # Analytics & statistics logic
│   │
│   ├── routes/                          # API Routes
│   │   ├── auth.js                      # Authentication routes
│   │   ├── cases.js                     # Case routes
│   │   ├── evidence.js                  # Evidence routes
│   │   ├── users.js                     # User management routes
│   │   └── dashboard.js                 # Dashboard routes
│   │
│   ├── middleware/                      # Express Middleware
│   │   ├── auth.js                      # JWT authentication middleware
│   │   ├── authorize.js                 # Role-based authorization
│   │   ├── upload.js                    # File upload (multer) middleware
│   │   └── validate.js                  # Request validation middleware
│   │
│   ├── utils/                           # Utility Functions
│   │   ├── auditLogger.js               # Audit logging utility
│   │   ├── pdfGenerator.js              # PDF report generation
│   │   └── emailService.js              # Email notification service (optional)
│   │
│   ├── uploads/                         # File upload directory
│   │   └── .gitkeep
│   │
│   ├── .env.example                     # Environment variables template
│   ├── package.json                     # Backend dependencies
│   └── server.js                        # Main server entry point
│
│
├── frontend/                            # React Frontend
│   ├── public/
│   │   ├── index.html                   # Main HTML file
│   │   └── favicon.ico                  # Favicon
│   │
│   ├── src/
│   │   ├── components/                  # Reusable React Components
│   │   │   ├── Navigation.js            # Navigation bar
│   │   │   ├── CaseCard.js              # Case card component
│   │   │   ├── StatusBadge.js           # Status badge component
│   │   │   ├── EvidenceList.js          # Evidence list component
│   │   │   ├── CaseNotes.js             # Case notes component
│   │   │   ├── StatsCard.js             # Statistics card
│   │   │   ├── Chart.js                 # Recharts wrapper
│   │   │   └── Modal.js                 # Modal component
│   │   │
│   │   ├── pages/                       # Page Components
│   │   │   ├── Login.js                 # Login page
│   │   │   ├── Register.js              # Registration page
│   │   │   ├── Dashboard.js             # Dashboard with analytics
│   │   │   ├── CaseList.js              # Case listing page
│   │   │   ├── CaseDetails.js           # Case details page
│   │   │   ├── CreateCase.js            # Create new case page
│   │   │   ├── UserManagement.js        # User management (admin)
│   │   │   └── Profile.js               # User profile page
│   │   │
│   │   ├── services/                    # API Services
│   │   │   └── api.js                   # Axios API service
│   │   │
│   │   ├── context/                     # React Context
│   │   │   └── AuthContext.js           # Authentication context
│   │   │
│   │   ├── utils/                       # Utility Functions
│   │   │   ├── formatters.js            # Date/number formatters
│   │   │   └── constants.js             # App constants
│   │   │
│   │   ├── App.js                       # Main App component with routing
│   │   ├── App.css                      # Global styles
│   │   └── index.js                     # React entry point
│   │
│   └── package.json                     # Frontend dependencies
│
│
└── README.md                            # Project documentation
```

## MVC Architecture Breakdown

### Models (Data Layer)
- **Location**: `backend/models/`
- **Purpose**: Define database schema, relationships, and data validation
- **Technology**: Sequelize ORM with PostgreSQL
- **Files**: User.js, Case.js, Evidence.js, CaseNote.js, AuditLog.js, CaseStatusHistory.js

### Views (Presentation Layer)
- **Location**: `frontend/src/` (React components and pages)
- **Purpose**: User interface and data presentation
- **Technology**: React.js
- **Note**: In a REST API context, JSON responses also serve as "views"

### Controllers (Business Logic Layer)
- **Location**: `backend/controllers/`
- **Purpose**: Handle requests, process data, apply business rules
- **Technology**: Express.js controllers
- **Files**: authController.js, caseController.js, evidenceController.js, userController.js, dashboardController.js

## Database Schema

### Tables Created by Models:
1. **users** - User accounts with role-based access
2. **cases** - Incident cases
3. **evidence** - Case evidence files
4. **case_notes** - Case comments and notes
5. **audit_logs** - System activity logs
6. **case_status_history** - Case status change tracking

## API Endpoints Summary

### Authentication (`/api/auth`)
- POST /register - Register new user
- POST /login - User login
- GET /profile - Get user profile
- PUT /profile - Update profile
- PUT /change-password - Change password
- POST /logout - Logout

### Cases (`/api/cases`)
- GET / - Get all cases (filtered by role)
- POST / - Create new case
- GET /:id - Get case details
- PUT /:id - Update case
- PATCH /:id/status - Update case status
- PATCH /:id/assign - Assign case to investigator
- DELETE /:id - Delete case (admin only)
- POST /:id/notes - Add note to case

### Evidence (`/api/evidence`)
- POST /:caseId - Upload evidence
- GET /:caseId - Get case evidence
- GET /download/:id - Download evidence file
- DELETE /:id - Delete evidence
- PATCH /:id/verify - Verify evidence

### Users (`/api/users`)
- GET / - Get all users (admin only)
- GET /investigators - Get investigators list
- GET /:id - Get user by ID
- PUT /:id - Update user (admin only)
- DELETE /:id - Delete user (admin only)

### Dashboard (`/api/dashboard`)
- GET /statistics - Get dashboard statistics
- GET /analytics - Get analytics data

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cyber_incident_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Key Features Mapping

1. **Case Creation & Management** → caseController.js, CreateCase.js, CaseList.js
2. **Role-Based Access Control** → auth.js, authorize.js middleware
3. **Case Status Workflow** → CaseStatusHistory model, updateCaseStatus
4. **Evidence Management** → evidenceController.js, upload.js middleware
5. **Case Assignment** → assignCase controller method
6. **Advanced Search & Filtering** → getAllCases with query params
7. **Dashboard & Analytics** → dashboardController.js, Dashboard.js
8. **Case Notes & Timeline** → CaseNote model, addCaseNote controller
9. **Reporting & Export** → pdfGenerator.js utility
10. **Audit Trail** → AuditLog model, auditLogger.js utility

## Installation & Setup

1. Clone repository
2. Setup PostgreSQL database
3. Install backend dependencies: `cd backend && npm install`
4. Configure .env file
5. Run migrations: `npm run migrate`
6. Start backend: `npm start`
7. Install frontend dependencies: `cd frontend && npm install`
8. Start frontend: `npm start`

## Technologies Used

### Backend
- Node.js v14+
- Express.js
- PostgreSQL 12+
- Sequelize ORM
- JWT for authentication
- Multer for file uploads
- PDFKit for reports

### Frontend
- React.js 18+
- React Router
- Axios
- Recharts for analytics
- React Toastify for notifications
