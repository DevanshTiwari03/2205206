# Smart Bins - Waste Management System

A complete, production-ready web application for smart waste management, designed for municipalities and citizens to efficiently manage waste collection and disposal.

## Features

### For Citizens
- **Bin Finder**: Locate nearby waste bins with real-time availability
- **Issue Reporting**: Report full, damaged, or missing bins
- **Waste Education**: Interactive guides and quizzes for proper waste sorting
- **Real-time Updates**: Live bin status and fill level information

### For Administrators
- **Dashboard**: Comprehensive overview of all bins and system statistics
- **Bin Management**: Add, edit, and manage bin locations and status
- **Report Handling**: Efficiently manage and resolve citizen reports
- **User Management**: Oversee system users and permissions
- **Analytics**: Track waste management performance and trends

## Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Frontend**: EJS templating with responsive CSS
- **Authentication**: Session-based with bcrypt password hashing
- **Styling**: Custom CSS with modern responsive design
- **Icons**: Font Awesome for UI icons

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-bins
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/smart-bins
   SESSION_SECRET=your-secret-key-change-in-production
   NODE_ENV=development
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Seed demo data**
   ```bash
   npm run seed
   ```

6. **Start the application**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

7. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## Demo Accounts

The application includes pre-configured demo accounts for testing:

### Administrator Account
- **Email**: admin@smartbins.com
- **Password**: admin123
- **Features**: Full admin access, bin management, report handling

### Citizen Account
- **Email**: citizen@smartbins.com
- **Password**: citizen123
- **Features**: Bin finding, issue reporting, educational content

## Application Structure

```
smart-bins/
├── models/           # Database models (User, Bin, Report)
├── routes/           # Express route handlers
├── views/            # EJS templates
├── public/           # Static files (CSS, JS, images)
├── middleware/       # Custom middleware (authentication)
├── config/           # Database configuration
├── utils/            # Utility functions and data seeding
├── app.js            # Main application file
└── package.json      # Project dependencies and scripts
```

## Key Features

### 1. Authentication & Authorization
- Role-based access control (Admin/Citizen)
- Secure password hashing with bcrypt
- Session-based authentication
- Protected routes and middleware

### 2. Bin Management
- Real-time bin monitoring with status tracking
- Automatic fill level simulation
- Location-based bin discovery
- Multiple waste types (wet, dry, recyclable)

### 3. Issue Reporting System
- Citizens can report bin problems
- Admins receive and manage reports
- Priority-based issue handling
- Status tracking and resolution

### 4. Educational Content
- Interactive waste sorting guide
- Educational quiz with scoring
- Tips and best practices
- Gamified learning experience

### 5. Real-time Simulation
- Background process simulates bin fill levels
- Automatic status updates (active/full/maintenance)
- Realistic waste accumulation patterns
- Demo-ready with sample data

## API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/logout` - User logout

### Bins (Citizens)
- `GET /bins` - List all bins with filtering
- `GET /bins/map` - Map view of bins
- `GET /bins/nearby` - Find nearby available bins
- `GET /bins/:id` - View bin details

### Reports
- `GET /reports` - User's reports
- `GET /reports/new` - Report form
- `POST /reports/new` - Submit report
- `GET /reports/:id` - Report details

### Admin Routes
- `GET /admin/dashboard` - Admin dashboard
- `GET /admin/bins` - Manage bins
- `POST /admin/bins/new` - Create bin
- `POST /admin/bins/:id/edit` - Update bin
- `GET /admin/reports` - Manage reports
- `GET /admin/users` - Manage users

### Education
- `GET /education` - Waste sorting guide
- `GET /education/quiz` - Interactive quiz
- `POST /education/quiz` - Submit quiz answers
- `GET /education/tips` - Waste management tips

## Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (admin/citizen),
  timestamps: true
}
```

### Bin Model
```javascript
{
  binId: String (unique),
  location: String,
  type: String (wet/dry/recyclable),
  capacity: Number,
  currentFill: Number (0-100%),
  status: String (active/full/maintenance/damaged),
  lastEmptied: Date,
  coordinates: { latitude, longitude },
  timestamps: true
}
```

### Report Model
```javascript
{
  binId: String,
  reportedBy: ObjectId (User),
  issueType: String,
  description: String,
  status: String (pending/in-progress/resolved),
  priority: String (low/medium/high/urgent),
  resolvedBy: ObjectId (User),
  resolvedAt: Date,
  adminNotes: String,
  timestamps: true
}
```

## Simulation Features

The application includes a background simulation system that:
- Updates bin fill levels every 30 seconds
- Simulates realistic waste accumulation
- Randomly empties full bins (10% chance per cycle)
- Automatically updates bin status based on fill levels
- Provides real-time data for demo purposes

## Customization

### Adding New Bin Types
1. Update the bin model enum values
2. Add corresponding CSS classes
3. Update the education content
4. Modify filtering options

### Extending User Roles
1. Add new role to User model
2. Create corresponding middleware
3. Add route protection
4. Update navigation templates

### Custom Themes
1. Modify `/public/css/style.css`
2. Update color variables
3. Adjust responsive breakpoints
4. Customize component styles

## Production Deployment

### Environment Setup
1. Set `NODE_ENV=production` in environment variables
2. Use a secure session secret
3. Configure MongoDB Atlas or production database
4. Set up SSL/HTTPS for secure sessions
5. Configure reverse proxy (nginx/Apache)

### Security Considerations
- Use environment variables for sensitive data
- Enable HTTPS in production
- Set secure cookie flags
- Implement rate limiting
- Add input validation and sanitization
- Use Content Security Policy (CSP)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, please email support@smartbins.com or create an issue in the repository.

---

**Smart Bins** - Making cities cleaner, one bin at a time. 🌱♻️