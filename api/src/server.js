'use strict';

const http = require('http');
const app = require('./app');
const { env } = require('./config');
const logger = require('./config/logger');
const { connectDB, disconnectDB } = require('./config/db');
const { initSockets } = require('./sockets');
const { startJobs } = require('./jobs');

const server = http.createServer(app);

async function start() {
  await connectDB();
  initSockets(server);
  startJobs();

  server.listen(env.PORT, () => {
    logger.info(`[server] ${env.APP_NAME} API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });
}

start().catch((err) => {
  logger.error({ err }, '[server] failed to start');
  process.exit(1);
});

async function shutdown(signal) {
  logger.info(`[server] received ${signal}, shutting down gracefully`);
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
  // Force-exit if graceful shutdown hangs (e.g. a socket won't close).
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, '[server] unhandled promise rejection');
});
process.on('uncaughtException', (err) => {
  logger.error({ err }, '[server] uncaught exception');
  process.exit(1);
});

module.exports = server;
