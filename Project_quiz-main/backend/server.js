const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// We'll attach a Socket.IO server to the HTTP server below
const http = require('http');
const { Server } = require('socket.io');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize database
const db = new sqlite3.Database('./quiz.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    rollNumber TEXT NOT NULL,
    experience TEXT NOT NULL,
    password TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`, (err) => {
    if (err) console.error('Error creating users table:', err);
  });

  db.run(`CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    language TEXT NOT NULL,
    score TEXT NOT NULL,
    percentage INTEGER NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id)
  )`, (err) => {
    if (err) console.error('Error creating attempts table:', err);
  });

  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    language TEXT NOT NULL,
    question TEXT NOT NULL,
    options TEXT NOT NULL,
    answer INTEGER NOT NULL
  )`, (err) => {
    if (err) {
      console.error('Error creating questions table:', err);
    } else {
      // Insert sample questions if table is empty
      insertSampleQuestions();
    }
  });

  db.run(`CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    rating INTEGER NOT NULL,
    comment TEXT,
    features TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users (id)
  )`, (err) => {
    if (err) console.error('Error creating reviews table:', err);
  });
}

// Insert sample questions
function insertSampleQuestions() {
  const questions = [
    // C Questions
    { language: 'c', question: 'Which function is the entry point of a C program?', options: '["start()", "main()", "init()", "begin()"]', answer: 1 },
    { language: 'c', question: 'What does \'printf\' belong to in C?', options: '["stdlib.h", "conio.h", "stdio.h", "string.h"]', answer: 2 },
    { language: 'c', question: 'Which operator is used to access the value at an address in C?', options: '["&", "*", "->", "."]', answer: 1 },
    { language: 'c', question: 'What is the size of \'int\' on most 32-bit systems?', options: '["1 byte", "2 bytes", "4 bytes", "8 bytes"]', answer: 2 },
    { language: 'c', question: 'Which keyword is used to prevent modification of a variable?', options: '["static", "const", "volatile", "register"]', answer: 1 },
    
    // C++ Questions
    { language: 'cpp', question: 'Which feature makes C++ different from C?', options: '["Functions", "Pointers", "Classes", "Arrays"]', answer: 2 },
    { language: 'cpp', question: 'What is the correct file extension for C++?', options: '[".c", ".cpp", ".cp", ".cxx"]', answer: 1 },
    { language: 'cpp', question: 'Which keyword is used to define a class in C++?', options: '["struct", "object", "class", "define"]', answer: 2 },
    { language: 'cpp', question: 'What is the default access specifier in a C++ class?', options: '["public", "private", "protected", "internal"]', answer: 1 },
    { language: 'cpp', question: 'Which operator is used for dynamic memory allocation in C++?', options: '["malloc", "alloc", "new", "create"]', answer: 2 },
    
    // Java Questions
    { language: 'java', question: 'Which company originally developed Java?', options: '["Microsoft", "Apple", "Sun Microsystems", "Google"]', answer: 2 },
    { language: 'java', question: 'What is the parent class of all classes in Java?', options: '["Main", "Base", "Object", "Super"]', answer: 2 },
    { language: 'java', question: 'Which keyword is used for inheritance in Java?', options: '["inherits", "implements", "extends", "derives"]', answer: 2 },
    { language: 'java', question: 'What is JVM?', options: '["Java Very Micro", "Java Virtual Machine", "Java Visual Machine", "Java Variable Machine"]', answer: 1 },
    { language: 'java', question: 'Which method is the entry point of a Java application?', options: '["start()", "run()", "main()", "init()"]', answer: 2 },
    
    // Python Questions
    { language: 'python', question: 'What is the output of print(type([]))?', options: '["<class \'tuple\'>", "<class \'list\'>", "<class \'dict\'>", "<class \'set\'>"]', answer: 1 },
    { language: 'python', question: 'Which keyword is used to define a function in Python?', options: '["function", "func", "def", "define"]', answer: 2 },
    { language: 'python', question: 'What does \'len()\' function do?', options: '["Returns type", "Returns length", "Returns sum", "Returns max"]', answer: 1 },
    { language: 'python', question: 'Which data type is immutable in Python?', options: '["List", "Dictionary", "Tuple", "Set"]', answer: 2 },
    { language: 'python', question: 'What is PEP 8?', options: '["A Python library", "A style guide", "A compiler", "A debugger"]', answer: 1 },
    
    // JavaScript Questions
    { language: 'javascript', question: 'Which company developed JavaScript?', options: '["Microsoft", "Netscape", "Google", "Apple"]', answer: 1 },
    { language: 'javascript', question: 'What does \'DOM\' stand for?', options: '["Document Object Model", "Data Object Model", "Display Object Management", "Document Oriented Model"]', answer: 0 },
    { language: 'javascript', question: 'Which keyword declares a block-scoped variable?', options: '["var", "let", "const", "both let and const"]', answer: 3 },
    { language: 'javascript', question: 'What is the result of typeof null?', options: '["null", "undefined", "object", "boolean"]', answer: 2 },
    { language: 'javascript', question: 'Which method converts JSON string to object?', options: '["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"]', answer: 1 },
    
    // HTML & CSS Questions
    { language: 'htmlcss', question: 'What does HTML stand for?', options: '["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"]', answer: 0 },
    { language: 'htmlcss', question: 'Which tag is used for the largest heading?', options: '["<head>", "<h6>", "<h1>", "<header>"]', answer: 2 },
    { language: 'htmlcss', question: 'What does CSS stand for?', options: '["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"]', answer: 1 },
    { language: 'htmlcss', question: 'Which property changes text color in CSS?', options: '["text-color", "font-color", "color", "foreground"]', answer: 2 },
    { language: 'htmlcss', question: 'Which HTML attribute specifies an alternate text for an image?', options: '["title", "src", "alt", "name"]', answer: 2 }
  ];

  db.get("SELECT COUNT(*) as count FROM questions", (err, row) => {
    if (err) {
      console.error('Error checking questions count:', err);
      return;
    }
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO questions (language, question, options, answer) VALUES (?, ?, ?, ?)");
      questions.forEach(q => {
        stmt.run(q.language, q.question, q.options, q.answer);
      });
      stmt.finalize();
      console.log('Sample questions inserted');
    }
  });
}

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  });
}

// User registration
app.post('/api/register', async (req, res) => {
  try {
    const { fullName, email, rollNumber, experience, password } = req.body;
    
    // Check if user already exists
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (row) {
        return res.status(400).json({ message: 'User already exists' });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Insert new user
      db.run(
        'INSERT INTO users (fullName, email, rollNumber, experience, password) VALUES (?, ?, ?, ?, ?)',
        [fullName, email, rollNumber, experience, hashedPassword],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Error creating user' });
          }
          res.status(201).json({ message: 'User created successfully' });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    try {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
      
      const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          rollNumber: user.rollNumber,
          experience: user.experience
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });
});

// Login or register by full name (password = initials of name)
app.post('/api/loginByName', async (req, res) => {
  const { fullName, password } = req.body || {};
  if (!fullName || !password) return res.status(400).json({ message: 'fullName and password required' });

  // compute prefix: first 3 letters of name (letters only, lowercased)
  const normalized = fullName.replace(/\s+/g, '').replace(/[^a-zA-Z]/g, '').toLowerCase();
  const prefix = normalized.substring(0, 3);

  // find user by fullName
  db.get('SELECT * FROM users WHERE fullName = ?', [fullName], async (err, user) => {
    if (err) return res.status(500).json({ message: 'Server error' });

    // If user exists, verify password
    if (user) {
      try {
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
        return res.json({ token, user: { id: user.id, fullName: user.fullName, email: user.email, rollNumber: user.rollNumber, experience: user.experience } });
      } catch (e) {
        return res.status(500).json({ message: 'Server error' });
      }
    }

    // If user does not exist, only allow registration when provided password equals first 3 letters
    if (password.toLowerCase() !== prefix) {
      return res.status(400).json({ message: 'Invalid credentials (for new users password must be first 3 letters of name)' });
    }

    // Create a fallback email (must be unique)
    let baseEmail = fullName.replace(/\s+/g, '.').toLowerCase() + '@anon.local';
    let emailToUse = baseEmail;
    // ensure uniqueness
    db.get('SELECT id FROM users WHERE email = ?', [emailToUse], async (err2, row) => {
      if (err2) return res.status(500).json({ message: 'Server error' });
      if (row) {
        emailToUse = fullName.replace(/\s+/g, '.') .toLowerCase() + '.' + Date.now() + '@anon.local';
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const rollNumber = 'ANON' + Math.floor(1000 + Math.random() * 9000);
      const experience = 'Beginner';

      db.run('INSERT INTO users (fullName, email, rollNumber, experience, password) VALUES (?, ?, ?, ?, ?)', [fullName, emailToUse, rollNumber, experience, hashedPassword], function(err3) {
        if (err3) return res.status(500).json({ message: 'Error creating user' });
        const userId = this.lastID;
        const token = jwt.sign({ id: userId, email: emailToUse }, JWT_SECRET, { expiresIn: '24h' });
        return res.json({ token, user: { id: userId, fullName, email: emailToUse, rollNumber, experience } });
      });
    });
  });
});

// Stats endpoint: total users and total attempts
app.get('/api/stats', (req, res) => {
  db.get('SELECT COUNT(*) as users FROM users', (err, userRow) => {
    if (err) return res.status(500).json({ message: 'Error fetching stats' });
    db.get('SELECT COUNT(*) as attempts FROM quiz_attempts', (err2, attemptRow) => {
      if (err2) return res.status(500).json({ message: 'Error fetching stats' });
      res.json({ users: userRow.users || 0, attempts: attemptRow.attempts || 0 });
    });
  });
});

// Get questions by language
app.get('/api/questions/:language', (req, res) => {
  const { language } = req.params;
  
  db.all('SELECT * FROM questions WHERE language = ?', [language], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching questions' });
    }
    res.json(rows);
  });
});

// Save quiz attempt
app.post('/api/attempts', authenticateToken, (req, res) => {
  const { language, score, percentage } = req.body;
  const userId = req.user.id;
  
  db.run(
    'INSERT INTO quiz_attempts (userId, language, score, percentage) VALUES (?, ?, ?, ?)',
    [userId, language, score, percentage],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error saving attempt' });
      }
      // After saving, return success and broadcast leaderboard update
      db.all(`
        SELECT a.id, a.language, a.score, a.percentage, a.createdAt, u.fullName
        FROM quiz_attempts a
        JOIN users u ON a.userId = u.id
        ORDER BY a.percentage DESC, a.createdAt ASC
        LIMIT 10
      `, [], (err2, rows) => {
        if (!err2 && rows) {
          try { io.emit('leaderboardUpdate', rows); } catch (e) { }
          try { io.to(`lang:${language}`).emit('newAttempt', { language, score, percentage }); } catch(e) { }
        }
        res.status(201).json({ message: 'Attempt saved successfully' });
      });
    }
  );
});

// Get user attempts
app.get('/api/attempts', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  db.all(`
    SELECT a.*, u.fullName 
    FROM quiz_attempts a 
    JOIN users u ON a.userId = u.id 
    WHERE a.userId = ? 
    ORDER BY a.createdAt DESC
  `, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching attempts' });
    }
    res.json(rows);
  });
});

// Get all languages
app.get('/api/languages', (req, res) => {
  const languages = [
    { id: "c", name: "C", icon: "C", color: "#00599C" },
    { id: "cpp", name: "C++", icon: "C+", color: "#004482" },
    { id: "java", name: "Java", icon: "J", color: "#ED8B00" },
    { id: "python", name: "Python", icon: "Py", color: "#3776AB" },
    { id: "javascript", name: "JavaScript", icon: "JS", color: "#F7DF1E" },
    { id: "htmlcss", name: "HTML & CSS", icon: "</>", color: "#E34F26" }
  ];
  res.json(languages);
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.use('/vanilla', express.static(path.join(__dirname, '../frontend')));

// Create HTTP server and attach Socket.IO
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*'
  }
});

// In-memory participants per room (language)
const participants = {};

io.on('connection', (socket) => {
  // Join a language room
  socket.on('joinRoom', ({ language, username }) => {
    const room = `lang:${language}`;
    socket.join(room);

    participants[room] = participants[room] || new Set();
    participants[room].add(username || socket.id);

    // Broadcast updated count
    io.to(room).emit('participants', { language, count: participants[room].size });
  });

  socket.on('leaveRoom', ({ language, username }) => {
    const room = `lang:${language}`;
    socket.leave(room);
    if (participants[room]) participants[room].delete(username || socket.id);
    io.to(room).emit('participants', { language, count: participants[room] ? participants[room].size : 0 });
  });

  socket.on('disconnecting', () => {
    // remove from all rooms
    for (const room of socket.rooms) {
      if (room.startsWith('lang:')) {
        if (participants[room]) {
          participants[room].delete(socket.id);
          io.to(room).emit('participants', { language: room.replace('lang:', ''), count: participants[room].size });
        }
      }
    }
  });
});

// Leaderboard endpoint: top attempts by percentage
app.get('/api/leaderboard', (req, res) => {
  db.all(`
    SELECT a.id, a.language, a.score, a.percentage, a.createdAt, u.fullName
    FROM quiz_attempts a
    JOIN users u ON a.userId = u.id
    ORDER BY a.percentage DESC, a.createdAt ASC
    LIMIT 10
  `, [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Error fetching leaderboard' });
    res.json(rows);
  });
});

// Save a review (anonymous allowed). If Authorization header present, associate with user.
app.post('/api/reviews', (req, res) => {
  const authHeader = req.headers['authorization'];
  let token = null;
  if (authHeader) token = authHeader.split(' ')[1];

  let userId = null;
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.id;
    } catch (e) {
      userId = null;
    }
  }

  const { rating, comment, features } = req.body || {};
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1-5' });

  db.run('INSERT INTO reviews (userId, rating, comment, features) VALUES (?, ?, ?, ?)', [userId, rating, comment || '', JSON.stringify(features || [])], function(err) {
    if (err) return res.status(500).json({ message: 'Error saving review' });
    const review = { id: this.lastID, userId, rating, comment, features: features || [], createdAt: new Date().toISOString() };
    try { io.emit('newReview', review); } catch (e) {}
    res.status(201).json({ message: 'Review saved', review });
  });
});

// Get recent reviews
app.get('/api/reviews', (req, res) => {
  db.all('SELECT r.*, u.fullName FROM reviews r LEFT JOIN users u ON r.userId = u.id ORDER BY r.createdAt DESC LIMIT 50', [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Error fetching reviews' });
    // parse features
    rows = rows.map(r => ({ ...r, features: r.features ? JSON.parse(r.features) : [] }));
    res.json(rows);
  });
});

// Start HTTP server (with Socket.IO)
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});