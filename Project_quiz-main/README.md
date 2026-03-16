# CodeQuiz Arena - Full Stack Quiz Application

A complete full-stack quiz application with frontend, backend, and database connectivity built with pure HTML/CSS/JavaScript on the frontend and Node.js/Express with SQLite on the backend.

## 🏗️ Complete Architecture

### Frontend (Pure Vanilla)
- **HTML/CSS/JavaScript** - No frameworks or build tools
- **Responsive design** - Works on all devices
- **Modern UI** - Dark theme with neon accents
- **6 Programming Languages** - C, C++, Java, Python, JavaScript, HTML/CSS

### Backend (Node.js + Express)
- **RESTful API server** running on port 5000
- **SQLite database** for persistent storage
- **JWT Authentication** for secure user sessions
- **BCrypt** for password hashing

### Database (SQLite)
- **Users table** - Account management
- **Questions table** - Quiz content storage
- **Attempts table** - Score tracking and history

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation & Running

**Option 1: Quick Start (Windows)**
```bash
# Double-click the start.bat file in code-quiz-fullstack directory
```

**Option 2: Manual Start**
```bash
# Navigate to backend directory
cd code-quiz-fullstack\backend

# Install dependencies
npm install

# Start the server
npm start

# Open your browser to: http://localhost:5000
```

## 📁 Project Structure

```
code-quiz-companion-main/
├── README.md                    # This comprehensive guide
└── code-quiz-fullstack/         # Main application
    ├── start.bat                # Windows startup script
    ├── database/                # Database schema
    │   └── schema.sql
    ├── frontend/                # Pure HTML/CSS/JS
    │   ├── index.html          # Main entry point
    │   ├── css/
    │   │   └── style.css       # Complete styling
    │   └── js/
    │       ├── app.js          # Main application logic
    │       └── questions.js    # Quiz questions data
    └── backend/                 # Node.js server
        ├── server.js           # Express API server
        ├── package.json        # Dependencies
        ├── quiz.db             # SQLite database
        └── node_modules/       # Server dependencies
```

## 🔧 Core Features

### User Management
- Secure user registration and login
- Password hashing with BCrypt
- JWT token-based authentication
- Persistent user sessions

### Quiz System
- 6 programming languages with 30+ questions
- 30-second timed questions with auto-advance
- Real-time score calculation and visualization
- Progress tracking with visual indicators

### Data Management
- Database-backed user accounts
- Persistent attempt history
- Score tracking and statistics
- Leaderboard-ready structure

## 🛠️ API Endpoints

### Authentication
- `POST /api/register` - Create new user account
- `POST /api/login` - User authentication

### Quiz Data
- `GET /api/languages` - Available programming languages
- `GET /api/questions/:language` - Questions for specific language

### User Data
- `POST /api/attempts` - Save quiz results
- `GET /api/attempts` - Retrieve attempt history

## 🎯 Usage Flow

1. **Access Application** - Visit `http://localhost:5000`
2. **Register/Login** - Create account or sign in
3. **Select Language** - Choose from 6 programming languages
4. **Take Quiz** - Answer timed questions (30 seconds each)
5. **View Results** - See detailed score with visual ring chart
6. **Check History** - Review all past attempts and scores

## 🔒 Security Features

- **Password Security**: BCrypt hashing with salt
- **Session Management**: JWT tokens with expiration
- **Database Protection**: SQL injection prevention
- **CORS Configuration**: Controlled cross-origin requests
- **Input Validation**: Client and server-side validation

## 🚀 Deployment Options

### Production Setup
```bash
# Set environment variables
export PORT=8080
export JWT_SECRET=your-production-secret

# Start server
node code-quiz-fullstack/backend/server.js
```

### Hosting Platforms
- **Heroku** - Easy deployment with free tier
- **AWS EC2** - Full control and scalability
- **DigitalOcean** - Affordable VPS options
- **Railway** - Modern deployment platform
- **Traditional Hosting** - Any Node.js compatible host

## 📊 Database Schema

The application uses SQLite with three main tables:

1. **users** - Stores user account information
2. **questions** - Contains quiz questions and answers
3. **quiz_attempts** - Tracks user performance history

## 🐛 Troubleshooting

### Common Issues

**Port Already in Use:**
```bash
# Change port in server.js or use environment variable
PORT=3001 npm start
```

**Database Errors:**
```bash
# Delete database file and restart
rm code-quiz-fullstack/backend/quiz.db
npm start
```

**CORS Issues:**
- Ensure frontend and backend are on compatible origins
- Check CORS configuration in server.js

**Server Won't Start:**
- Verify Node.js is installed (`node --version`)
- Check backend dependencies are installed (`npm install`)
- Ensure port 5000 is available

## 🎨 Customization

### Adding New Questions
Edit `code-quiz-fullstack/frontend/js/questions.js`:
```javascript
var QUESTIONS = {
  javascript: [
    {
      q: "Your question here?",
      options: ["Option 1", "Option 2", "Option 3", "Option 4"],
      answer: 0  // Index of correct answer (0-3)
    }
    // Add more questions here
  ]
};
```

### Adding New Languages
1. Add language to `LANGUAGES` array in questions.js
2. Create corresponding questions array
3. UI automatically renders new language card

### Styling Changes
Modify `code-quiz-fullstack/frontend/css/style.css` for:
- Color scheme adjustments
- Layout modifications
- Animation tweaks
- Responsive breakpoints

## 🤝 Development

### Development Mode
```bash
cd code-quiz-fullstack/backend
npm run dev  # Requires nodemon: npm install -g nodemon
```

### Project Guidelines
- Maintain pure frontend approach (no frameworks)
- Keep backend RESTful and stateless
- Use SQLite for development, consider PostgreSQL for production
- Follow security best practices for authentication

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

For issues, questions, or contributions:
1. Check the troubleshooting section above
2. Review the database schema in `database/schema.sql`
3. Examine server logs for error details
4. Verify all dependencies are properly installed
