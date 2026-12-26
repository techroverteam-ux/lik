'use strict';

const storyService = require('../services/storyService');
const { ok } = require('../utils/apiResponse');

async function getFeed(req, res) {
  const feed = await storyService.getStoriesFeed(req.userId);
  return ok(res, { feed });
}

async function view(req, res) {
  await storyService.viewStory(req.userId, req.params.storyId);
  return ok(res, { message: 'ok' });
}

async function remove(req, res) {
  await storyService.deleteStory(req.userId, req.params.storyId);
  return ok(res, { message: 'Deleted' });
}

module.exports = { getFeed, view, remove };
