# Cyber Incident Case Management System

## Project Overview
A comprehensive web-based case management system for Police, CERT (Computer Emergency Response Team), and University IT Security teams to track, manage, and resolve cyber security incidents efficiently.

## Tech Stack
- **Frontend**: React.js
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL
- **Architecture**: MVC (Model-View-Controller)

## 10 Core Features

### 1. Case Creation and Management
- Create new incident cases with detailed information (incident type, severity, description, location)
- Assign unique case IDs automatically
- Categorize incidents by type (Phishing, Malware, DDoS, Data Breach, Unauthorized Access, etc.)
- Set priority levels (Critical, High, Medium, Low)

### 2. Role-Based Access Control (RBAC)
- Three user roles: Reporter, Investigator, Admin
- Reporter: Can create cases and view own cases
- Investigator: Can view, update, and investigate assigned cases
- Admin: Full access to all cases, user management, and system settings

### 3. Case Status Workflow Management
- Multi-stage workflow: Open → Under Review → Investigating → Resolved → Closed
- Status transition rules with validation
- Status history tracking with timestamps
- Automatic notifications on status changes

### 4. Evidence Management System
- Upload multiple evidence files (documents, images, logs, screenshots)
- Support for various file formats
- Evidence tagging and categorization
- Chain of custody tracking
- Secure file storage with access logs

### 5. Case Assignment and Distribution
- Assign cases to specific investigators
- Automatic load balancing for case distribution
- Reassignment functionality with reason tracking
- Email notifications for assignments

### 6. Advanced Search and Filtering
- Search by case ID, title, incident type, status, date range
- Multi-criteria filtering
- Sort by various parameters (date, severity, status)
- Export search results

### 7. Real-Time Dashboard and Analytics
- Visual statistics (pie charts, bar graphs) for case distribution
- Key metrics: Open cases, resolved cases, average resolution time
- Severity-based analytics
- Investigator performance metrics

### 8. Case Notes and Communication Timeline
- Add investigation notes to cases
- Comment thread for collaboration
- @mention functionality for team members
- Activity timeline showing all case actions

### 9. Reporting and Export System
- Generate detailed case reports (PDF format)
- Export case data to CSV/Excel
- Custom report templates
- Scheduled automated reports

### 10. Audit Trail and Logging
- Complete audit log of all system activities
- Track who accessed/modified what and when
- IP address logging
- Compliance reporting for security audits

## Installation Instructions

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure database credentials in .env
npm run migrate
npm run seed
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Database Setup
```sql
CREATE DATABASE cyber_incident_db;
```

## Project Structure
```
cyber-incident-system/
├── backend/              # Node.js/Express backend
│   ├── config/          # Configuration files
│   ├── controllers/     # MVC Controllers
│   ├── models/          # MVC Models (Sequelize)
│   ├── routes/          # API Routes
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Utility functions
│   ├── uploads/         # File upload directory
│   └── server.js        # Entry point
├── frontend/            # React frontend
│   ├── public/          # Static files
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API services
│   │   ├── context/     # React context
│   │   └── App.js       # Main app component
└── README.md
```

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout

### Cases
- GET /api/cases
- POST /api/cases
- GET /api/cases/:id
- PUT /api/cases/:id
- DELETE /api/cases/:id
- PATCH /api/cases/:id/status

### Evidence
- POST /api/cases/:id/evidence
- GET /api/cases/:id/evidence
- DELETE /api/evidence/:id

### Users
- GET /api/users
- PUT /api/users/:id
- DELETE /api/users/:id

### Dashboard
- GET /api/dashboard/statistics
- GET /api/dashboard/analytics

## MVC Architecture Explanation

### Models (Database Layer)
- Define data structure and relationships
- Handle database queries through Sequelize ORM
- Located in `backend/models/`

### Views (Presentation Layer)
- In REST API context, JSON responses serve as views
- React frontend renders the UI
- Located in `frontend/src/`

### Controllers (Business Logic Layer)
- Handle incoming requests
- Process data using models
- Return appropriate responses
- Located in `backend/controllers/`

## Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- SQL injection prevention (Sequelize ORM)
- XSS protection
- CSRF token implementation

## License
MIT License
