'use strict';

const saathiService = require('../services/saathiService');
const { ok, created } = require('../utils/apiResponse');

async function send(req, res) {
  const result = await saathiService.sendMessage(req.userId, req.body);
  return created(res, result);
}

async function history(req, res) {
  const messages = await saathiService.getHistory(req.userId);
  return ok(res, { messages });
}

async function clear(req, res) {
  await saathiService.clearHistory(req.userId);
  return ok(res, { message: 'Cleared' });
}

module.exports = { send, history, clear };
