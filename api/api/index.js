'use strict';

// Vercel entry point. Local and long-running hosts use src/server.js instead.
const http = require('http');
const app = require('../src/app');
const { initSockets } = require('../src/sockets');

const server = http.createServer(app);
initSockets(server);

module.exports = server;
