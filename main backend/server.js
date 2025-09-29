const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = 3000;

const MONGO_URI = "mongodb://localhost:27017";
const DATABASE_NAME = "portfolio_db";

let db;


async function connectToMongoDB() {
  try {
    const client = new MongoClient(MONGO_URI);
    await client.connect();
    db = client.db(DATABASE_NAME);
    console.log(" Connected to MongoDB successfully!");
    
    
    await db.admin().ping();
    console.log(" Database ping successful!");
  } catch (error) {
    console.error(" MongoDB connection failed:", error);
    process.exit(1);
  }
}


app.use(cors());
app.use(express.json());


app.use(express.static(__dirname));


app.post("/api/login", async (req, res) => {
  try {
    const { name, company } = req.body;
    
    
    if (!name || !company) {
      return res.status(400).json({ error: "Name and company are required" });
    }

    
    const visitor = {
      name: name.trim(),
      company: company.trim(),
      time: new Date(),
      ipAddress: req.ip || req.connection.remoteAddress
    };

    // Insert into MongoDB
    const result = await db.collection("visitors").insertOne(visitor);
    
    console.log(" New Visitor:", name, "from", company);
    console.log(" Document ID:", result.insertedId);
    
    res.status(200).json({ 
      message: "Visitor information saved successfully",
      id: result.insertedId
    });
    
  } catch (error) {
    console.error(" Error saving visitor:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/remark", async (req, res) => {
  try {
    const { remark } = req.body;
    
    
    if (!remark || remark.trim().length === 0) {
      return res.status(400).json({ error: "Remark is required" });
    }

    
    const remarkDoc = {
      remark: remark.trim(),
      time: new Date(),
      ipAddress: req.ip || req.connection.remoteAddress
    };

    
    const result = await db.collection("remarks").insertOne(remarkDoc);
    
    console.log(" New Remark:", remark.substring(0, 50) + "...");
    console.log(" Document ID:", result.insertedId);
    
    res.status(200).json({ 
      message: "Remark saved successfully",
      id: result.insertedId
    });
    
  } catch (error) {
    console.error(" Error saving remark:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.get("/api/data", async (req, res) => {
  try {
    
    const visitors = await db.collection("visitors")
      .find({})
      .sort({ time: -1 }) 
      .toArray();
      
    const remarks = await db.collection("remarks")
      .find({})
      .sort({ time: -1 }) 
      .toArray();

    
    const stats = {
      totalVisitors: visitors.length,
      totalRemarks: remarks.length,
      todayVisitors: getTodayCount(visitors),
      todayRemarks: getTodayCount(remarks)
    };

    console.log(" Data requested - Visitors:", visitors.length, "Remarks:", remarks.length);
    
    res.json({ 
      visitors, 
      remarks, 
      stats,
      lastUpdated: new Date()
    });
    
  } catch (error) {
    console.error(" Error fetching data:", error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});


app.get("/api/analytics", async (req, res) => {
  try {
    const visitors = await db.collection("visitors").find({}).toArray();
    const remarks = await db.collection("remarks").find({}).toArray();
    
    
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();
      
      const dayVisitors = visitors.filter(v => 
        new Date(v.time).toDateString() === dateString
      ).length;
      
      last7Days.push({
        date: dateString,
        visitors: dayVisitors
      });
    }
    
    
    const companyCount = {};
    visitors.forEach(v => {
      companyCount[v.company] = (companyCount[v.company] || 0) + 1;
    });
    
    const topCompanies = Object.entries(companyCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([company, count]) => ({ company, count }));
    
    res.json({
      last7Days,
      topCompanies,
      totalStats: {
        totalVisitors: visitors.length,
        totalRemarks: remarks.length,
        averageRemarksPerVisitor: visitors.length > 0 ? (remarks.length / visitors.length).toFixed(2) : 0
      }
    });
    
  } catch (error) {
    console.error(" Error fetching analytics:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// Helper function to count today's entries
function getTodayCount(array) {
  const today = new Date().toDateString();
  return array.filter(item => 
    new Date(item.time).toDateString() === today
  ).length;
}


app.get("/api/health", async (req, res) => {
  try {
    
    await db.admin().ping();
    res.json({ 
      status: "healthy", 
      database: "connected",
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ 
      status: "unhealthy", 
      database: "disconnected",
      error: error.message 
    });
  }
});

/
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});


app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});


app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});


app.use((error, req, res, next) => {
  console.error(" Server Error:", error);
  res.status(500).json({ error: "Internal server error" });
});


async function startServer() {
  await connectToMongoDB();
  
  app.listen(PORT, () => {
    console.log(` Server running at http://localhost:${PORT}`);
    console.log(` Portfolio: http://localhost:${PORT}`);
    console.log(`  Admin Dashboard: http://localhost:${PORT}/admin`);
    console.log(` Health Check: http://localhost:${PORT}/api/health`);
    console.log("=====================================");
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n Received SIGINT. Graceful shutdown...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n Received SIGTERM. Graceful shutdown...');
  process.exit(0);
});

// Start the application
startServer().catch(error => {
  console.error(" Failed to start server:", error);
  process.exit(1);
});