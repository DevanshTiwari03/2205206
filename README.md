# Smart Bins - Waste Management System

![Smart Bins Logo](https://img.shields.io/badge/Smart-Bins-green?style=for-the-badge&logo=recycle)

A complete, production-ready web application for smart waste management without IoT hardware integration. The system simulates bin fill levels and waste classification using mock data, providing a comprehensive solution for municipalities and citizens.

## 🌟 Features

### 👤 User Roles

- **Admin (Municipality/Waste Manager)**
  - View all bins across the system
  - Update bin status and manage bins (add/edit/delete)
  - Manage user accounts and view reports
  - Real-time dashboard with analytics

- **Citizen**
  - Find nearby bins with filtering options
  - Report bin issues (full, damaged, maintenance needed)
  - Access waste management education
  - Personal dashboard with statistics

### 🗂️ Core Features

- **🔐 Authentication & Authorization**: Role-based login/signup with secure sessions using bcrypt
- **📍 Bin Management**: Complete CRUD operations for bins with properties like location, type, capacity, and fill level
- **📊 Real-time Monitoring**: Live bin fill level updates with background simulation
- **🚨 Issue Reporting**: Citizens can report problems with bins (full, damaged, overflow, etc.)
- **📚 Waste Education**: Interactive quiz and educational content for proper waste sorting
- **📱 Responsive Design**: Mobile-first design with Bootstrap 5
- **🎯 Smart Simulation**: Automatic bin fill level updates with realistic patterns

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **EJS** templating engine for server-side rendering
- **bcryptjs** for password hashing
- **express-session** with MongoDB store for session management

### Frontend
- **Bootstrap 5** for responsive UI design
- **Bootstrap Icons** for consistent iconography
- **Vanilla JavaScript** for interactivity
- **EJS** for dynamic content rendering

### Database Models
- **User**: Name, email, password hash, role (admin/citizen)
- **Bin**: Bin ID, location, type (wet/dry/recyclable), capacity, current fill level, status
- **Report**: Bin ID, reporter, issue type, description, priority, status, resolution details

## 📁 Project Structure

```
smart-bins/
├── app.js                 # Main application entry point
├── package.json           # Dependencies and scripts
├── .env                   # Environment configuration
├── config/
│   └── database.js        # MongoDB connection setup
├── models/
│   ├── User.js           # User model with authentication
│   ├── Bin.js            # Bin model with validation
│   └── Report.js         # Report model for issue tracking
├── routes/
│   ├── index.js          # Main routes and citizen dashboard
│   ├── auth.js           # Authentication routes
│   ├── bins.js           # Bin viewing and filtering
│   ├── admin.js          # Admin dashboard and management
│   ├── reports.js        # Issue reporting system
│   └── education.js      # Waste sorting education
├── middleware/
│   └── auth.js           # Authentication and authorization middleware
├── views/
│   ├── layout.ejs        # Base layout template
│   ├── index.ejs         # Landing page
│   ├── error.ejs         # Error page template
│   ├── auth/             # Authentication templates
│   ├── dashboard/        # Dashboard templates
│   ├── bins/             # Bin-related templates
│   ├── admin/            # Admin interface templates
│   ├── reports/          # Report templates
│   └── education/        # Educational content templates
├── public/
│   ├── css/
│   │   └── style.css     # Custom styling
│   └── js/
│       └── main.js       # Client-side JavaScript
└── utils/
    └── binSimulation.js  # Background simulation system
```

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd smart-bins
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Environment Configuration

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/smartbins
SESSION_SECRET=your-super-secret-session-key-change-in-production
PORT=3000
NODE_ENV=development
```

### Step 4: Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Step 5: Run the Application

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The application will be available at `http://localhost:3000`

## 📋 Usage Guide

### First Time Setup

1. **Visit the Application**: Open `http://localhost:3000` in your browser
2. **Create Admin Account**: 
   - Click "Register" 
   - Select "Admin" as account type
   - Use email: `admin@smartbins.com` and password: `admin123`
3. **Create Citizen Account**:
   - Register another account with "Citizen" role
   - Use email: `citizen@smartbins.com` and password: `citizen123`

### Demo Data

The application automatically creates 15 demo bins on first run:
- 5 Wet waste bins (organic waste)
- 5 Dry waste bins (non-biodegradable)
- 5 Recyclable bins (materials for recycling)

### Background Simulation

The system includes a realistic simulation that:
- Updates bin fill levels every 30 seconds
- Different fill rates for different waste types
- Random bin emptying when full
- Occasional maintenance/damage events
- Automatic status updates based on fill levels

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/logout` - User logout

### Bins (Citizen Access)
- `GET /bins` - View all bins with filtering
- `GET /bins/:binId` - View specific bin details
- `GET /bins/map/view` - Interactive bin map
- `GET /bins/api/data` - JSON API for bin data

### Admin Routes
- `GET /admin/dashboard` - Admin dashboard with analytics
- `GET /admin/bins` - Manage all bins
- `POST /admin/bins` - Create new bin
- `PUT /admin/bins/:binId` - Update bin
- `DELETE /admin/bins/:binId` - Delete bin
- `GET /admin/reports` - View all reports

### Reports
- `GET /reports` - View user's reports
- `POST /reports` - Submit new report
- `GET /reports/:id` - View specific report

### Education
- `GET /education` - Waste sorting guide
- `GET /education/quiz` - Interactive quiz
- `POST /education/quiz` - Submit quiz answers
- `GET /education/tips` - Waste management tips

## 🎨 Features Showcase

### Admin Dashboard
- Real-time bin status overview
- Recent reports management
- Bin fill level alerts
- User management capabilities
- Comprehensive analytics

### Citizen Dashboard
- Nearby bins with availability
- Personal report history
- Quick action buttons
- Daily waste management tips
- Interactive bin finder

### Waste Education System
- Comprehensive sorting guide
- Interactive quiz with scoring
- Waste management tips
- Search functionality for waste items

### Responsive Design
- Mobile-first approach
- Touch-friendly interface
- Accessible design patterns
- Cross-browser compatibility

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **Session Management**: Secure session handling with MongoDB store
- **Role-based Access Control**: Middleware-based authorization
- **Input Validation**: Comprehensive server-side validation
- **CSRF Protection**: Session-based protection against cross-site attacks

## 🌱 Environmental Impact

Smart Bins promotes sustainable waste management through:

- **Education**: Teaching proper waste sorting techniques
- **Efficiency**: Optimizing collection routes and schedules
- **Awareness**: Real-time feedback on waste generation
- **Community Engagement**: Citizen participation in waste management

## 🚀 Future Enhancements

- **IoT Integration**: Real hardware sensor integration
- **Mobile App**: Native mobile applications
- **AI/ML**: Waste classification using computer vision
- **Analytics**: Advanced reporting and predictive analytics
- **Notifications**: Real-time alerts and notifications
- **Route Optimization**: AI-powered collection route planning

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Team

Built for sustainable cities by the Smart Bins development team.

## 📞 Support

For support, email support@smartbins.com or create an issue in the repository.

---

**Smart Bins** - Making waste management smarter, one bin at a time. 🌍♻️ 