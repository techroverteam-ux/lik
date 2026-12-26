'use strict';

const { env } = require('../config');
const { ApiError } = require('../utils/apiResponse');
const { prisma } = require('../config/db');
const { getSettings } = require('./settingsService');

const SYSTEM_PROMPT = `You are Saathi, a warm, practical dating and matchmaking companion inside the Lik app (India, marriage-minded dating). Help the user write better bios and prompts, plan first dates in their city, think through compatibility questions, and navigate conversations with matches — including Kundli/family expectations where relevant. Keep replies concise (2-4 short paragraphs or a short list), warm, and specific to what they asked. Never give legal, medical, or financial advice beyond general pointers, and never impersonate a real person. Be open that you are an AI. Never claim to read minds or diagnose psychological conditions, never encourage dependence on you, and never help pressure or manipulate anyone.`;

async function callAnthropic(messages, system) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: env.SAATHI_ANTHROPIC_MODEL,
      max_tokens: 600,
      system,
      messages: messages.map((m) => ({ role: m.role, content: m.text })),
    }),
  });
  if (!res.ok) throw new Error(`Anthropic request failed: ${res.status}`);
  const data = await res.json();
  return data.content?.[0]?.text || '';
}

async function callOpenAI(messages, system) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 600,
      messages: [{ role: 'system', content: system }, ...messages.map((m) => ({ role: m.role, content: m.text }))],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI request failed: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function sendMessage(userId, { text, voiceInput = false }) {
  if (env.SAATHI_PROVIDER === 'disabled') {
    throw new ApiError(503, 'Saathi is not enabled on this server yet', { code: 'SAATHI_DISABLED' });
  }

  const settings = await getSettings();
  if (!settings.companionEnabled) {
    throw new ApiError(503, 'Saathi is paused right now', { code: 'SAATHI_DISABLED' });
  }
  const system = settings.companionGuidance ? `${SYSTEM_PROMPT}\n\n${settings.companionGuidance}` : SYSTEM_PROMPT;

  // Bounded context window: the last 19 stored turns + this new message.
  const history = await prisma.saathiMessage.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 19,
    select: { role: true, text: true },
  });
  const recentContext = [...history.reverse(), { role: 'user', text }];

  let replyText;
  try {
    replyText =
      env.SAATHI_PROVIDER === 'openai' ? await callOpenAI(recentContext, system) : await callAnthropic(recentContext, system);
  } catch (err) {
    throw new ApiError(502, 'Saathi is having trouble responding right now — try again in a moment.', {
      code: 'SAATHI_PROVIDER_ERROR',
      details: err.message,
    });
  }

  // Store the user turn and the reply together, only once the provider
  // answered — a failed call leaves no dangling unanswered message.
  const now = Date.now();
  await prisma.saathiMessage.createMany({
    data: [
      { userId, role: 'user', text, voiceInput, createdAt: new Date(now) },
      { userId, role: 'assistant', text: replyText, createdAt: new Date(now + 1) },
    ],
  });
  const conversationLength = await prisma.saathiMessage.count({ where: { userId } });
  return { reply: replyText, conversationLength };
}

async function getHistory(userId, limit = 50) {
  const rows = await prisma.saathiMessage.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { role: true, text: true, voiceInput: true, createdAt: true },
  });
  return rows.reverse();
}

async function clearHistory(userId) {
  await prisma.saathiMessage.deleteMany({ where: { userId } });
}

module.exports = { sendMessage, getHistory, clearHistory };
