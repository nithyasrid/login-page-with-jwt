// ============================================================
// routes/dashboard.js — PROTECTED ROUTES
// ============================================================
// These routes can ONLY be accessed by logged-in users.
// The verifyToken middleware acts as a gatekeeper.
//
// How it works:
//   Browser → GET /api/dashboard/data → verifyToken → this file
//   If token is valid: returns user data
//   If token is missing/invalid: returns 401 or 403 error
// ============================================================

const express = require('express');
const router = express.Router();

// Import our gatekeeper middleware.
// We'll use it to protect routes below.
const { verifyToken } = require('../middleware/verifyToken');

// ============================================================
// ROUTE: Get Dashboard Data
// GET /api/dashboard/data
// ============================================================
// 'verifyToken' is passed as the second argument — this means
// Express will run verifyToken FIRST. If it calls next(),
// THEN the main function runs. If not, the request is rejected.
router.get('/data', verifyToken, (req, res) => {

  // At this point, verifyToken has already run and confirmed
  // the token is valid. It also added the user info to req.user.

  // We can now safely use req.user because verifyToken verified it.
  const { name, email, userId } = req.user;

  // Build some fake "dashboard data" to show in the UI.
  // In a real app, you'd query a database here.
  const dashboardData = {
    user: {
      id: userId,
      name: name,
      email: email,
      memberSince: '2024',
      plan: 'Free Tier'
    },
    stats: {
      projectsCompleted: 12,
      tasksThisWeek: 5,
      hoursLogged: 48,
      teamMembers: 3
    },
    recentActivity: [
      { action: 'Logged in', time: 'Just now', icon: '🔐' },
      { action: 'Completed project setup', time: '2 hours ago', icon: '✅' },
      { action: 'Updated profile settings', time: 'Yesterday', icon: '⚙️' },
      { action: 'Created new project', time: '3 days ago', icon: '🚀' },
      { action: 'Joined the platform', time: '1 week ago', icon: '🎉' }
    ]
  };

  // 200 = OK — everything worked fine
  res.status(200).json({
    success: true,
    data: dashboardData
  });
});

module.exports = router;
