# DayFlow Backend API

Human-Centered Workforce Intelligence Platform - Backend API

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Environment Setup**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

4. **Run the server**
```bash
# Development
npm run dev

# Production
npm start
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Employee Management
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id` - Get employee details
- `POST /api/employees` - Create employee (Admin)
- `PUT /api/employees/:id` - Update employee
- `GET /api/employees/stats` - Employee statistics

### Attendance
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out
- `GET /api/attendance/history` - Attendance history
- `GET /api/attendance/stats` - Attendance statistics
- `GET /api/attendance/team` - Team attendance (Manager)

### Analytics
- `GET /api/analytics/dashboard` - Dashboard analytics
- `GET /api/analytics/workforce` - Workforce analytics
- `GET /api/analytics/performance` - Performance analytics
- `GET /api/analytics/attendance` - Attendance analytics

### Payroll
- `GET /api/payroll/summary` - Payroll summary
- `POST /api/payroll/generate` - Generate payroll (Admin)
- `GET /api/payroll/history` - Payroll history
- `GET /api/payroll/analytics` - Payroll analytics

### Collaboration
- `GET /api/collaboration/network` - Team network
- `GET /api/collaboration/recognitions` - Recognition feed
- `POST /api/collaboration/recognitions` - Create recognition
- `GET /api/collaboration/projects` - Team projects

### Growth & Development
- `GET /api/growth/dashboard` - Growth dashboard
- `GET /api/growth/skills` - Skill assessment
- `PUT /api/growth/skills` - Update skills
- `GET /api/growth/learning-paths` - Learning paths
- `GET /api/growth/goals` - Career goals

## 🔐 Authentication

The API uses JWT tokens for authentication:

1. **Login** to get access and refresh tokens
2. **Include** access token in Authorization header: `Bearer <token>`
3. **Refresh** tokens when they expire

## 🛡️ Security Features

- **Rate Limiting**: 100 requests per 15 minutes
- **CORS Protection**: Configured for frontend domains
- **Helmet**: Security headers
- **Input Validation**: Express-validator
- **Password Hashing**: bcryptjs
- **JWT Tokens**: Secure authentication

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── server.js        # Main server file
├── uploads/             # File uploads
├── .env                 # Environment variables
└── package.json         # Dependencies
```

## 🗄️ Database Models

### User
- Personal information
- Authentication data
- Role and permissions
- Skills and preferences

### Employee
- Extended profile data
- Performance metrics
- Analytics data
- Document management

### Attendance
- Check-in/out records
- Break tracking
- Location data
- Working hours calculation

### Leave
- Leave requests
- Approval workflow
- Leave balance tracking
- Document attachments

## 🔧 Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/dayflow

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m

# CORS
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📦 Deployment

### Docker
```bash
# Build image
docker build -t dayflow-backend .

# Run container
docker run -p 5000:5000 dayflow-backend
```

### Production
```bash
# Install production dependencies
npm ci --only=production

# Start with PM2
pm2 start src/server.js --name dayflow-backend
```

## 🤝 API Usage Examples

### Register User
```javascript
POST /api/auth/register
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "department": "Engineering",
  "position": "Software Developer"
}
```

### Check In
```javascript
POST /api/attendance/checkin
Authorization: Bearer <token>
{
  "location": {
    "coordinates": [77.5946, 12.9716]
  },
  "method": "manual"
}
```

### Create Recognition
```javascript
POST /api/collaboration/recognitions
Authorization: Bearer <token>
{
  "recipientId": "user_id",
  "category": "teamwork",
  "message": "Great collaboration on the project!",
  "badges": ["Team Player"]
}
```

## 🔍 Health Check

```bash
GET /health
```

Returns server status and database connection info.

## 📈 Monitoring

- **Logs**: Morgan for HTTP request logging
- **Errors**: Centralized error handling
- **Performance**: Built-in metrics collection
- **Health**: Health check endpoint

## 🛠️ Development

### Code Style
- ESLint for code quality
- Prettier for formatting
- Consistent naming conventions

### Git Workflow
- Feature branches
- Pull request reviews
- Automated testing

---

**Built with ❤️ for human-centered workplaces**