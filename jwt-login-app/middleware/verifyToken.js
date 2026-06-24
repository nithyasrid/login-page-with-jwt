// ============================================================
// middleware/verifyToken.js — The GATEKEEPER
// ============================================================
// This middleware checks if the user has a valid JWT token
// before letting them access protected pages (like the dashboard).
//
// Think of it like a bouncer at a club:
// - No wristband (token)? You're not getting in.
// - Fake wristband? You're not getting in.
// - Valid wristband? Welcome in!
// ============================================================

// 'jsonwebtoken' is the library that creates and verifies JWT tokens.
const jwt = require('jsonwebtoken');

// This is a secret key used to sign and verify tokens.
// In a real app, store this in an environment variable (.env file),
// never hardcode it in your source code!
const JWT_SECRET = 'my_super_secret_key_change_this_in_production';

// ============================================================
// verifyToken — Middleware function
// ============================================================
// Parameters explained:
//   req  = the incoming REQUEST from the browser (contains cookies, headers, etc.)
//   res  = the RESPONSE we send back to the browser
//   next = a function that says "move on to the next step" (the actual route)
// ============================================================
function verifyToken(req, res, next) {

  // Step 1: Try to find the token.
  // We'll store the token in a cookie called "token".
  // req.cookies is an object of all cookies the browser sent.
  const token = req.cookies.token;

  // Step 2: If there's no token, the user is not logged in.
  if (!token) {
    // 401 = "Unauthorized" — you need to log in first
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token found. Please log in.'
    });
  }

  // Step 3: If a token exists, verify it's real and not expired.
  try {
    // jwt.verify() checks:
    //   - Was this token created with our secret key? (is it authentic?)
    //   - Has it expired? (is it still valid?)
    // If both pass, it returns the "payload" — data we stored in the token.
    const decoded = jwt.verify(token, JWT_SECRET);

    // Step 4: Attach the decoded user info to the request object.
    // Now the next function (the route handler) can use req.user
    // to know who is logged in.
    req.user = decoded;

    // Step 5: Call next() to move on to the actual route handler.
    next();

  } catch (error) {
    // If jwt.verify() throws an error, the token is invalid or expired.
    // 403 = "Forbidden" — your token was rejected
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.'
    });
  }
}

// Export this function so other files can use it.
module.exports = { verifyToken, JWT_SECRET };
