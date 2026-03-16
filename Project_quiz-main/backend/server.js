const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'your-secret-key-here';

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
      res.status(201).json({ message: 'Attempt saved successfully' });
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

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});