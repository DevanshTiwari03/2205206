# Smart Bins - Waste Management System

A complete, production-ready web application for intelligent waste management without IoT hardware integration. The system simulates bin fill levels and waste classification using mock data.

## 🌟 Features

### User Roles
- **Admin (Municipality/Waste Manager)** - View all bins, update bin status, manage users
- **Citizen** - Report bin issues, view nearby bins, and access waste management education

### Core Functionality

#### Authentication & Authorization
- Role-based login/signup with secure sessions
- Password hashing using bcrypt
- Session management with MongoDB store

#### Bin Management (Admin)
- Add/edit/delete bins with properties: bin ID, location, type, capacity, current fill level
- Update bin status manually (fill level, maintenance required)
- Real-time bin monitoring dashboard
- Comprehensive statistics and analytics

#### Citizen Features
- View list/map of bins with filtering capabilities
- Filter bins by type (wet, dry, recyclable) and availability
- Report full or damaged bins (creates maintenance requests)
- Real-time bin status updates

#### Waste Sorting Education
- Interactive waste sorting guide
- Educational quiz with scoring and badges
- Tips for reduce, reuse, recycle
- Environmental impact statistics

## 🛠 Technical Stack

### Backend
- **Node.js + Express.js** - Server framework
- **MongoDB + Mongoose** - Database and ODM
- **EJS** - Server-side templating
- **bcryptjs** - Password hashing
- **express-session** - Session management

### Frontend
- **Bootstrap 5** - Responsive UI framework
- **Bootstrap Icons** - Icon library
- **Custom CSS** - Enhanced styling
- **Vanilla JavaScript** - Client-side functionality

### Database Models
- **User** - name, email, password hash, role
- **Bin** - binId, location, type, capacity, currentFill, status
- **Report** - binId, reportedBy, issueType, description, date, status

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smart-bins
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your settings:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/smartbins
   SESSION_SECRET=your-super-secret-session-key-change-in-production
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo service mongod start
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Create Demo Users** (Optional)
   ```bash
   node scripts/createDemoUsers.js
   ```

6. **Start the application**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

7. **Access the application**
   Open http://localhost:3000 in your browser

## 🔑 Demo Accounts

The application includes demo accounts for testing:

- **Admin**: admin@smartbins.com / password123
- **Citizen**: citizen@smartbins.com / password123

## 📁 Project Structure

```
smart-bins/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── binSimulation.js     # Background bin simulation
├── models/
│   ├── User.js              # User model
│   ├── Bin.js               # Bin model
│   └── Report.js            # Report model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── bins.js              # Bin routes (citizen)
│   ├── reports.js           # Report routes
│   ├── education.js         # Education routes
│   └── admin/
│       └── bins.js          # Admin bin management
├── views/
│   ├── partials/            # Reusable template parts
│   ├── auth/                # Authentication views
│   ├── bins/                # Bin-related views
│   ├── reports/             # Report views
│   ├── education/           # Education views
│   └── admin/               # Admin views
├── public/
│   ├── css/
│   ├── js/
│   └── images/
├── scripts/
│   └── createDemoUsers.js   # Demo user creation
└── server.js                # Main application file
```

## 🔧 API Endpoints

### Authentication
- `GET /auth/login` - Login page
- `POST /auth/login` - Process login
- `GET /auth/register` - Registration page
- `POST /auth/register` - Process registration
- `POST /auth/logout` - Logout user

### Citizen Routes
- `GET /bins` - View all bins
- `GET /bins/map` - Map view of bins
- `GET /bins/:id` - View bin details
- `GET /reports` - View user reports
- `POST /reports/create` - Create new report

### Admin Routes
- `GET /admin/bins` - Admin dashboard
- `POST /admin/bins/create` - Create new bin
- `PUT /admin/bins/:id` - Update bin
- `DELETE /admin/bins/:id` - Delete bin

### Education Routes
- `GET /education` - Main education page
- `GET /education/quiz` - Interactive quiz
- `POST /education/quiz/submit` - Submit quiz answers

## 🎯 Key Features in Detail

### Real-time Bin Simulation
- Automatic fill level updates every 30 seconds
- Realistic simulation based on waste type
- Random maintenance events
- Garbage collection simulation

### Advanced Filtering
- Filter by waste type (wet, dry, recyclable)
- Filter by status (available, full, maintenance)
- Sort by various criteria
- Real-time search

### Comprehensive Reporting
- Issue reporting with categories
- Status tracking and updates
- Admin resolution workflows
- Report statistics and analytics

### Educational Content
- Interactive waste sorting guide
- Gamified quiz system with scoring
- Environmental impact statistics
- Best practice tips and tricks

## 🔒 Security Features

- Password hashing with bcrypt (salt rounds: 12)
- Secure session management
- Role-based access control
- Input validation and sanitization
- CSRF protection via method-override
- Secure HTTP headers

## 🌍 Environmental Impact

This system promotes:
- Proper waste segregation
- Reduced overflow incidents
- Efficient collection routes
- Public awareness and education
- Data-driven waste management decisions

## 🚀 Production Deployment

### Environment Variables
Update your production `.env`:
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-db-url
SESSION_SECRET=your-very-secure-random-session-secret
```

### PM2 Deployment
```bash
npm install -g pm2
pm2 start server.js --name "smart-bins"
pm2 startup
pm2 save
```

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🧪 Testing

The application includes:
- Form validation on client and server side
- Error handling and user feedback
- Real-time data updates
- Responsive design testing
- Cross-browser compatibility

## 📈 Future Enhancements

- IoT hardware integration
- GPS-based bin location
- Mobile app development
- Advanced analytics dashboard
- Multi-language support
- API for third-party integrations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, please email support@smartbins.com or create an issue in the repository.

---

Built with ❤️ for a sustainable future 🌱 