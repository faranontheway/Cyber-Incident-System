# Cyber Incident Case Management System - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14.0.0 or higher)
- **npm** (v6.0.0 or higher) or **yarn**
- **PostgreSQL** (v12.0 or higher)
- **Git** (for version control)

## Installation Steps

### 1. Database Setup

#### Create PostgreSQL Database
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE cyber_incident_db;

# Create user (optional)
CREATE USER cyber_admin WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE cyber_incident_db TO cyber_admin;

# Exit PostgreSQL
\q
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment variables template
cp .env.example .env

# Edit .env file with your configuration
nano .env  # or use your preferred editor
```

#### Configure .env file:
```env
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cyber_incident_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@cyberincident.com

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Run Database Migrations:
```bash
# This will create all necessary tables
npm start
# On first run, Sequelize will automatically sync the database
```

#### Start Backend Server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The backend server should now be running on http://localhost:5000

### 3. Frontend Setup

```bash
# Open new terminal
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional, uses proxy by default)
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start development server
npm start
```

The frontend application should now be running on http://localhost:3000

## Default User Creation

### Using the Register Endpoint

You can create your first admin user by:

1. Using the Register page in the frontend
2. Or using curl/Postman:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "admin",
    "department": "IT Security"
  }'
```

### Seed Data (Optional)

Create a seed script to populate sample data:

```bash
cd backend
node utils/seed.js
```

## Testing the Application

### Backend API Testing

Test the health endpoint:
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-02-12T10:30:00.000Z"
}
```

### Frontend Testing

1. Open browser: http://localhost:3000
2. You should see the login page
3. Register a new user or login with created credentials

## Application Features Access

### User Roles:

1. **Reporter**
   - Create new cases
   - View own cases
   - Upload evidence to own cases
   - Add notes to own cases

2. **Investigator**
   - View assigned cases and unassigned cases
   - Update case details
   - Change case status
   - Upload and verify evidence
   - Add investigation notes

3. **Admin**
   - Full access to all cases
   - User management
   - Assign cases to investigators
   - Delete cases and users
   - View system audit logs

## Common Issues and Solutions

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running:
```bash
# On macOS/Linux
sudo service postgresql start

# On Windows
net start postgresql-x64-12
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Either kill the process using the port or change PORT in .env file

### JWT Token Errors
```
Error: Invalid token
```
**Solution**: 
- Clear browser localStorage
- Ensure JWT_SECRET is set in .env
- Check token expiration time

### File Upload Errors
```
Error: ENOENT: no such file or directory
```
**Solution**: Ensure uploads directory exists:
```bash
mkdir -p backend/uploads
```

## Production Deployment

### Environment Variables for Production

```env
NODE_ENV=production
DB_HOST=your-production-db-host
DB_NAME=cyber_incident_production
JWT_SECRET=your-very-secure-production-secret
FRONTEND_URL=https://your-domain.com
```

### Build Frontend for Production

```bash
cd frontend
npm run build
```

This creates an optimized build in the `build/` directory.

### Deployment Options

1. **Heroku**
2. **AWS (EC2, RDS)**
3. **DigitalOcean**
4. **Vercel (Frontend) + Railway (Backend)**

### Security Checklist

- [ ] Change all default passwords
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Regular database backups
- [ ] Monitor audit logs
- [ ] Keep dependencies updated

## Project Structure

```
cyber-incident-system/
├── backend/           # Node.js/Express API
├── frontend/          # React Application
├── README.md          # Project documentation
└── PROJECT_STRUCTURE.md  # Detailed structure
```

## API Documentation

After starting the server, API documentation will be available at:
```
http://localhost:5000/api/docs
```

## Support

For issues or questions:
1. Check the documentation
2. Review error logs
3. Check database connections
4. Verify environment variables

## Next Steps

1. ✅ Complete installation
2. ✅ Create admin user
3. ✅ Test basic functionality
4. ✅ Configure email notifications (optional)
5. ✅ Customize branding
6. ✅ Deploy to production

## Version Control

Initialize Git repository:
```bash
git init
git add .
git commit -m "Initial commit: Cyber Incident Case Management System"
```

### .gitignore recommendations:

```
# Dependencies
node_modules/

# Environment variables
.env

# Build files
frontend/build/
backend/uploads/*
!backend/uploads/.gitkeep

# Logs
*.log
npm-debug.log*

# OS
.DS_Store
Thumbs.db
```

## License

MIT License - See LICENSE file for details

## Contributors

Your team members and their roles
