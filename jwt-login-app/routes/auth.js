// ============================================================
// routes/auth.js — AUTHENTICATION ROUTES
// ============================================================
// This file handles:
//   POST /api/auth/register  — Create a new account
//   POST /api/auth/login     — Log in and get a token
//   POST /api/auth/logout    — Log out and clear the token
// ============================================================

const express = require('express');

// express.Router() creates a mini-app just for these routes.
// It's a way to organize routes in separate files.
const router = express.Router();

// 'bcryptjs' is used to HASH passwords.
// Hashing = turning a password into a scrambled, unreadable string.
// Why? If your database is hacked, hackers get hashed passwords,
// not the real ones. They can't reverse a hash!
// Example: "password123" → "$2b$10$Xk9sZ3..."
const bcrypt = require('bcryptjs');

// 'jsonwebtoken' creates and verifies JWT tokens.
const jwt = require('jsonwebtoken');

// Import our secret key from the middleware file.
const { JWT_SECRET } = require('../middleware/verifyToken');

// ============================================================
// FAKE DATABASE
// ============================================================
// In a real app, you'd connect to a real database (like MongoDB
// or PostgreSQL). For learning, we'll store users in memory.
// WARNING: This resets every time you restart the server!
// ============================================================
const users = [
  // We pre-add one test user so you don't need to register first.
  // The password "password123" is pre-hashed using bcrypt.
  // (We'll hash it properly on first run using an async approach)
];

// ============================================================
// HELPER: Add a demo user with a hashed password
// ============================================================
// This runs once when the server starts to create a demo account.
// Using an async IIFE (Immediately Invoked Function Expression)
async function createDemoUser() {
  const hashedPassword = await bcrypt.hash('password123', 10);
  users.push({
    id: 1,
    name: 'Demo User',
    email: 'demo@example.com',
    password: hashedPassword,    // stored as a hash, never plain text
    createdAt: new Date()
  });
  console.log('👤 Demo user created: demo@example.com / password123');
}
createDemoUser();

// ============================================================
// ROUTE 1: REGISTER a new user
// POST /api/auth/register
// ============================================================
// When the frontend sends: { name, email, password }
// We create a new user account.
router.post('/register', async (req, res) => {

  // Step 1: Grab the data the user typed in the form.
  // req.body = the JSON data sent from the browser
  const { name, email, password } = req.body;

  // Step 2: Basic validation — make sure fields aren't empty.
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please fill in all fields: name, email, and password.'
    });
  }

  // Step 3: Check if this email is already registered.
  // .find() searches the array for a user whose email matches.
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.'
    });
  }

  // Step 4: HASH the password before saving.
  // bcrypt.hash(password, saltRounds)
  // saltRounds = 10 means bcrypt runs 2^10 = 1024 iterations.
  // More rounds = more secure but slower. 10 is a safe default.
  const hashedPassword = await bcrypt.hash(password, 10);

  // Step 5: Create the new user object and save it.
  const newUser = {
    id: users.length + 1,       // simple auto-incrementing ID
    name: name,
    email: email,
    password: hashedPassword,   // NEVER store the plain password!
    createdAt: new Date()
  };
  users.push(newUser); // Add to our fake database

  // Step 6: Respond with success.
  // 201 = "Created" — a new resource was successfully created
  res.status(201).json({
    success: true,
    message: `Account created! Welcome, ${name}. You can now log in.`
  });
});

// ============================================================
// ROUTE 2: LOGIN
// POST /api/auth/login
// ============================================================
// When the frontend sends: { email, password }
// We check credentials and return a JWT token.
router.post('/login', async (req, res) => {

  // Step 1: Get email and password from the request body.
  const { email, password } = req.body;

  // Step 2: Validate that both fields are present.
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please enter both email and password.'
    });
  }

  // Step 3: Find the user in our database by email.
  const user = users.find(u => u.email === email);

  // Step 4: If no user found, reject the login.
  // IMPORTANT: We say "Invalid credentials" (not "user not found")
  // to prevent hackers from knowing which emails are registered.
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Please check your email and password.'
    });
  }

  // Step 5: Compare the entered password with the stored hash.
  // bcrypt.compare() hashes the entered password the same way
  // and checks if the result matches the stored hash.
  // Returns true if they match, false if they don't.
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Please check your email and password.'
    });
  }

  // Step 6: Credentials are correct! Create a JWT token.
  // ============================================================
  // HOW JWT WORKS:
  // ============================================================
  // A JWT (JSON Web Token) has 3 parts separated by dots:
  //   HEADER.PAYLOAD.SIGNATURE
  //
  // HEADER: Algorithm used (e.g., HS256)
  // PAYLOAD: Data we store in the token (e.g., user ID, name)
  // SIGNATURE: Proves the token wasn't tampered with
  //
  // jwt.sign(payload, secret, options):
  //   payload = data to store (don't put sensitive info here!)
  //   secret  = our secret key (used to create the signature)
  //   options = expiresIn: how long before the token expires
  // ============================================================
  const token = jwt.sign(
    {
      userId: user.id,
      name: user.name,
      email: user.email
    },
    JWT_SECRET,
    {
      expiresIn: '1h'  // Token expires in 1 hour
    }
  );

  // Step 7: Send the token as a secure HTTP-only cookie.
  // ============================================================
  // WHY A COOKIE instead of returning the token directly?
  // - httpOnly: true → JavaScript can't read it (XSS protection)
  // - secure: false here (set to true in production with HTTPS)
  // - maxAge: how long the cookie lasts (1 hour = 3600000 ms)
  //
  // This is safer than storing the token in localStorage,
  // because malicious scripts can't steal httpOnly cookies.
  // ============================================================
  res.cookie('token', token, {
    httpOnly: true,       // Can't be accessed by browser JavaScript
    secure: false,        // Set to true in production (requires HTTPS)
    sameSite: 'strict',   // Only sent for same-site requests (CSRF protection)
    maxAge: 3600000       // 1 hour in milliseconds (1000ms * 60s * 60min)
  });

  // Step 8: Send a success response with user info (but NOT the token!).
  res.status(200).json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

// ============================================================
// ROUTE 3: LOGOUT
// POST /api/auth/logout
// ============================================================
// Logging out just means deleting the token cookie.
// Without the cookie, the browser can't make authenticated requests.
router.post('/logout', (req, res) => {

  // res.clearCookie() tells the browser to delete the cookie.
  res.clearCookie('token');

  res.status(200).json({
    success: true,
    message: 'You have been logged out successfully.'
  });
});

// Export the router so server.js can use it.
module.exports = router;
