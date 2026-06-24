

## 📁 Project Structure

```
jwt-login-app/
│
├── server.js                  ← Entry point. Run this to start the server.
├── package.json               ← Lists all dependencies (like a shopping list)
│
├── middleware/
│   └── verifyToken.js         ← Gatekeeper: checks if a JWT token is valid
│
├── routes/
│   ├── auth.js                ← Handles register, login, logout
│   └── dashboard.js           ← Protected route (only for logged-in users)
│
└── public/                    ← Static files served directly to the browser
    ├── index.html             ← Login + Register page
    └── dashboard.html         ← Dashboard (protected, requires login)
```

---

## 📦 Step 1 — Install Node.js

Node.js lets you run JavaScript outside a browser (on your computer / server).

1. Go to: **https://nodejs.org**
2. Download the **LTS version** (recommended for most users)
3. Run the installer — click Next → Next → Install
4. Verify it worked — open a terminal and type:

```bash
node --version
# Should print something like: v20.11.0

npm --version
# Should print something like: 10.2.4
```

> **npm** = Node Package Manager. It installs libraries (like bcrypt, express) from the internet.

---

## 📂 Step 2 — Create the Project Folder

Open a terminal (Command Prompt / PowerShell on Windows, Terminal on Mac/Linux):

```bash
# Navigate to where you want the project (e.g., Desktop)
cd Desktop

# Create a new folder
mkdir jwt-login-app

# Go into that folder
cd jwt-login-app
```

---

## 📄 Step 3 — Create All the Files

Copy each file from this project into the correct location:

```
jwt-login-app/
├── server.js
├── package.json
├── middleware/verifyToken.js
├── routes/auth.js
├── routes/dashboard.js
├── public/index.html
└── public/dashboard.html
```

You can create subdirectories with:
```bash
mkdir middleware
mkdir routes
mkdir public
```

---

## 📥 Step 4 — Install Dependencies

In the terminal, inside the `jwt-login-app` folder, run:

```bash
npm install
```

This reads `package.json` and downloads all listed packages into a `node_modules` folder.

**What each package does:**

| Package       | What it does                                             |
|---------------|----------------------------------------------------------|
| `express`     | Web framework — makes building servers easy             |
| `jsonwebtoken`| Creates and verifies JWT tokens                         |
| `bcryptjs`    | Hashes passwords (turns "password123" into gibberish)   |
| `cookie-parser`| Reads cookies from incoming requests                   |
| `nodemon`*    | Auto-restarts server when you save a file (dev only)   |

*nodemon is in `devDependencies` — only used during development.

---

## 🚀 Step 5 — Start the Server

```bash
node server.js
```

You should see:
```
✅ Server is running!
🌐 Open your browser and visit: http://localhost:3000
📋 Press CTRL+C to stop the server
```

For **auto-reload** during development (recommended):
```bash
npx nodemon server.js
```
This restarts the server every time you save a file.

---

## 🌐 Step 6 — Use the App

1. Open your browser → go to **http://localhost:3000**
2. You'll see the login page
3. Use the demo account:
   - **Email:** `demo@example.com`
   - **Password:** `password123`
4. Click **Sign In** → you'll be redirected to the Dashboard
5. Click **Sign out** → you're logged out and redirected back

---

## 🔑 How JWT Authentication Works

```
┌─────────────┐         POST /api/auth/login          ┌─────────────┐
│             │  ─────── { email, password } ───────► │             │
│   Browser   │                                        │   Server    │
│ (Frontend)  │  ◄────── Set-Cookie: token=JWT ──────  │  (Node.js)  │
└─────────────┘                                        └─────────────┘

         Later: Browser visits /api/dashboard/data
┌─────────────┐         GET /api/dashboard/data         ┌─────────────┐
│             │  ─── Cookie: token=JWT (automatic) ───► │             │
│   Browser   │                                         │  verifyToken│
│             │  ◄─────── 200 OK: { data: ... } ──────  │  middleware │
└─────────────┘                                         └─────────────┘
```

### What is a JWT?

A JWT (JSON Web Token) looks like this:

```
eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjF9.abc123xyz
       ↑                    ↑                 ↑
    HEADER               PAYLOAD           SIGNATURE
  (algorithm)          (your data)    (proves it's real)
```

The three parts are Base64-encoded and separated by dots.

**The Payload stores data like:**
```json
{
  "userId": 1,
  "name": "Demo User",
  "email": "demo@example.com",
  "iat": 1704067200,   ← issued at (Unix timestamp)
  "exp": 1704070800    ← expires at (1 hour later)
}
```

**The Signature** is created by:
```
HMAC-SHA256(base64(header) + "." + base64(payload), SECRET_KEY)
```

If anyone changes the payload, the signature no longer matches → token is rejected.

---

## 📤 How the Frontend Sends Login Requests

In `public/index.html`, the `loginUser()` function does this:

```javascript
const response = await fetch('/api/auth/login', {
  method: 'POST',                              // Sending data
  headers: { 'Content-Type': 'application/json' },  // Telling server it's JSON
  credentials: 'include',                      // Send/receive cookies
  body: JSON.stringify({ email, password })    // The actual data
});
```

`fetch()` is the browser's built-in HTTP client. It returns a Promise.

`await` pauses execution until the fetch completes (instead of using confusing callbacks).

---

## 🛡️ How the Backend Generates and Verifies JWT Tokens

### Generating (on login):

```javascript
// In routes/auth.js
const token = jwt.sign(
  { userId: user.id, name: user.name, email: user.email },  // payload
  'MY_SECRET_KEY',                                           // secret
  { expiresIn: '1h' }                                        // expiry
);

res.cookie('token', token, {
  httpOnly: true,   // JS can't read it → safer against XSS attacks
  sameSite: 'strict', // Only sent for same-site requests → CSRF protection
  maxAge: 3600000   // 1 hour in milliseconds
});
```

### Verifying (on every protected request):

```javascript
// In middleware/verifyToken.js
const token = req.cookies.token;            // Read cookie
const decoded = jwt.verify(token, SECRET);  // Verify + decode
req.user = decoded;                         // Attach user info
next();                                     // Move to route handler
```

---

## 🔒 Password Hashing with bcrypt

**Never store passwords as plain text!**

```javascript
// When registering: hash the password
const hash = await bcrypt.hash('password123', 10);
// Stores: "$2b$10$Xk9sZ3rH..."

// When logging in: compare entered password to hash
const match = await bcrypt.compare('password123', hash);
// Returns: true (they match!)
```

The number `10` is the "salt rounds" — the higher it is, the slower (and harder to crack).

---

## 🧪 Test Different Scenarios

| Test | What to do | Expected result |
|------|-----------|----------------|
| Valid login | demo@example.com / password123 | Redirect to dashboard |
| Wrong password | demo@example.com / wrongpass | Error message |
| No account | fake@email.com / anything | "Invalid credentials" |
| Direct dashboard | Visit /dashboard without logging in | Redirect to login |
| Register | Use Register tab, create account, login | Works! |
| Logout | Click Sign out button | Redirect to login, cookie cleared |

---

## 🚨 For Production (Real Apps): Security Checklist

- [ ] Move `JWT_SECRET` to an environment variable (`.env` file, use `dotenv`)
- [ ] Use a real database (PostgreSQL, MongoDB, etc.)
- [ ] Enable HTTPS (`secure: true` on cookies)
- [ ] Use stronger token expiry logic (refresh tokens)
- [ ] Add rate limiting to prevent brute force attacks
- [ ] Validate and sanitize all user inputs
- [ ] Add CSRF protection (for form submissions)

---

## 🛠️ Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot find module 'express'` | npm install not run | Run `npm install` |
| `EADDRINUSE: port 3000 already in use` | Another process on port 3000 | Kill other process, or change PORT in server.js |
| Login always fails | Server not running | Run `node server.js` first |
| Dashboard redirects to login | Cookie not set | Check `credentials: 'include'` in fetch calls |
| `SyntaxError: Unexpected token` | JSON parse error | Check network tab in browser DevTools |
