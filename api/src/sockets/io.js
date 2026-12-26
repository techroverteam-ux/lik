'use strict';

/**
 * Thin accessor around the Socket.io server instance so controllers (REST
 * side) can push realtime events without importing the full sockets/index
 * bootstrap (which would create a require cycle: sockets need models/auth,
 * controllers need sockets). server.js calls setIO() once at startup.
 */
let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
}

/** Every authenticated socket joins a `user:<id>` room — this is how we
 * reach "the current user on all of their devices" without tracking raw
 * socket ids anywhere else in the codebase. */
function emitToUser(userId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}

module.exports = { setIO, getIO, emitToUser };
