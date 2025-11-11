const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const KNOWLEDGE_BASE_PATH = path.join(__dirname, "knowledge-base.json");

// Middleware
app.use(cors()); // Allow cross-origin requests from the client/extensions
app.use(bodyParser.json());

// Initialize knowledge-base.json if it doesn't exist
if (!fs.existsSync(KNOWLEDGE_BASE_PATH)) {
  fs.writeFileSync(KNOWLEDGE_BASE_PATH, JSON.stringify([]));
}

// --- API Endpoints ---

// Endpoint to get all saved queries
app.get("/api/queries", (req, res) => {
  try {
    const data = fs.readFileSync(KNOWLEDGE_BASE_PATH);
    res.json(JSON.parse(data));
  } catch (error) {
    console.error("Error reading knowledge base:", error);
    res.status(500).send("Internal Server Error");
  }
});

// Endpoint to add a new query (used by the Chrome extension)
app.post("/api/queries", (req, res) => {
  const newQuery = {
    id: Date.now(),
    ...req.body,
    timestamp: new Date().toISOString(),
  };

  try {
    const data = fs.readFileSync(KNOWLEDGE_BASE_PATH);
    const queries = JSON.parse(data);
    queries.push(newQuery);
    fs.writeFileSync(KNOWLEDGE_BASE_PATH, JSON.stringify(queries, null, 2));
    res.status(201).json(newQuery);
  } catch (error) {
    console.error("Error writing to knowledge base:", error);
    res.status(500).send("Internal Server Error");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
