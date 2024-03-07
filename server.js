// Load environment variables from a .env file
require("dotenv").config();

// Extract command-line arguments and set the global port variable
global.argv = process.argv.slice(2);
global.port = global.argv[0] || process.env.APP_PORT;

// Check if the port is defined, exit if not
if (!global.port) {
  console.log("port is not defined. argv =", global.argv);
  process.exit(128);
}

// Import required modules
const express = require('express');
const cors = require('cors');
const app = express();
const { createServer } = require('http');

// Enable JSON and URL-encoded request body parsing with extended size limits
app.use(express.json({ limit: '50mb', extended: true }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Enable Cross-Origin Resource Sharing (CORS)
app.use(cors());

// Establish PostgreSQL connection
require('./config/db-connection');

// Declare application routes
app.use('/', require('./routes'));

// Handle 404 - Route not found
app.use(function (req, res, next) {
  res.status(404).json({ error: 'Unable to find the requested resource!' });
});

// Create a server instance
const server = createServer(app);

// Establish socket.io connection
const io = require('./config/socket').connect_to_socket(server);

// Handle 500 - Any server error
process.on("uncaughtException", function (err) {
  console.error("Uncaught exception:", err);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, p) => {
  console.error("Unhandled rejection at:", p, "reason:", reason);
});

// Start the server only if not running in test environment
if (process.env.NODE_ENV !== "test") {
  server.listen(global.port, () => {
    const NODE_ENV = process.env.NODE_ENV;
    console.log(`${NODE_ENV} Server is listening on port ${global.port}`);
  });
}

module.exports = { app, server, io };