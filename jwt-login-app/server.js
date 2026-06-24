// ============================================================
// server.js — The BRAIN of your application
// ============================================================
// This is the entry point. When you run "node server.js",
// Node.js starts here and sets everything up.
// ============================================================

// --- Step 1: Import (load) the tools we need ---

// 'express' is a framework that makes building web servers easy.
// Think of it as a pre-built skeleton for your server.
const express = require('express');

// 'path' is a built-in Node.js tool for working with file paths.
// It helps us find files on our computer correctly.
const path = require('path');

// 'cookie-parser' lets our server read "cookies" from the browser.
// Cookies are small pieces of data stored in the user's browser.
const cookieParser = require('cookie-parser');

// Our own custom route files (explained below)
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');

// --- Step 2: Create the Express app ---
// 'app' is our web server object. We'll use it to define rules.
const app = express();

// --- Step 3: Define the PORT ---
// The PORT is like a door number on your computer.
// When you visit http://localhost:3000, you're knocking on door 3000.
const PORT = 3000;

// ============================================================
// MIDDLEWARE — Code that runs on EVERY request
// ============================================================
// Middleware is like a security checkpoint. Every request passes
// through middleware before reaching the actual route handler.

// Tells Express to understand JSON data sent from the browser.
// Without this, your server can't read the login form data!
app.use(express.json());

// Tells Express to understand URL-encoded form data.
app.use(express.urlencoded({ extended: true }));

// Tells Express to read and parse cookies from each request.
app.use(cookieParser());

// Tells Express to serve static files (HTML, CSS, JS) from the
// "public" folder. When a browser asks for "/login.html",
// Express will look inside the "public" folder automatically.
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// ROUTES — What happens when someone visits a URL
// ============================================================
// Routes tell your server: "When someone visits /api/auth,
// hand the request to the authRoutes file."

// All routes starting with /api/auth go to routes/auth.js
app.use('/api/auth', authRoutes);

// All routes starting with /api/dashboard go to routes/dashboard.js
app.use('/api/dashboard', dashboardRoutes);

// ============================================================
// PAGE ROUTES — Serve HTML pages
// ============================================================

// When someone visits http://localhost:3000/
// Send them the login page (index.html)
app.get('/', (req, res) => {
  // __dirname = the folder where this file lives
  // We join it with 'public/index.html' to get the full path
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// When someone visits http://localhost:3000/dashboard
// Send them the dashboard page
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// ============================================================
// START THE SERVER
// ============================================================
// app.listen() starts the server and makes it wait for requests.
// Once started, it runs the function inside and prints a message.
app.listen(PORT, () => {
  console.log('');
  console.log('✅ Server is running!');
  console.log(`🌐 Open your browser and visit: http://localhost:${PORT}`);
  console.log('📋 Press CTRL+C to stop the server');
  console.log('');
});
