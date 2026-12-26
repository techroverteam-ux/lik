'use strict';

const chatService = require('../services/chatService');
const { ok, created } = require('../utils/apiResponse');

async function getMessages(req, res) {
  const { matchId } = req.params;
  const result = await chatService.listMessages(req.userId, matchId, req.query);
  return ok(res, result);
}

async function postMessage(req, res) {
  const { matchId } = req.params;
  const message = await chatService.sendMessage(req.userId, matchId, req.body);
  return created(res, { message });
}

async function postRead(req, res) {
  const { matchId } = req.params;
  await chatService.markRead(req.userId, matchId);
  return ok(res, { message: 'ok' });
}

module.exports = { getMessages, postMessage, postRead };
