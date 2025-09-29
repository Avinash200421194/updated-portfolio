const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());
// CHANGED: Serve files from current directory instead of admin-public
app.use(express.static(__dirname));

// In-memory storage
let loginData = [];
let remarks = [];

// Route to fetch data from main backend
app.get("/sync-data", async (req, res) => {
  try {
    // In a real setup, you'd fetch from http://localhost:3000/api/data
    // For now, we'll simulate the sync
    res.json({ 
      message: "Data synced successfully", 
      visitors: loginData.length, 
      remarks: remarks.length 
    });
  } catch (error) {
    console.error("Error syncing data:", error);
    res.status(500).json({ error: "Failed to sync data" });
  }
});

// Route to get all visitor data
app.get("/api/visitors", (req, res) => {
  res.json(loginData);
});

// Route to get all remarks
app.get("/api/remarks", (req, res) => {
  res.json(remarks);
});

// Route to get dashboard stats
app.get("/api/stats", (req, res) => {
  const stats = {
    totalVisitors: loginData.length,
    totalRemarks: remarks.length,
    recentVisitors: loginData.slice(-5).reverse(),
    recentRemarks: remarks.slice(-5).reverse()
  };
  res.json(stats);
});

// Route to clear data (optional)
app.delete("/api/clear", (req, res) => {
  const { type } = req.query;
  
  if (type === "visitors") {
    loginData = [];
    res.json({ message: "Visitors data cleared" });
  } else if (type === "remarks") {
    remarks = [];
    res.json({ message: "Remarks data cleared" });
  } else {
    loginData = [];
    remarks = [];
    res.json({ message: "All data cleared" });
  }
});

// CHANGED: Serve admin dashboard from current directory
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Admin Backend running at http://localhost:${PORT}`);
  console.log(`Dashboard available at http://localhost:${PORT}`);
});