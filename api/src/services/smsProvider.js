'use strict';

const { env } = require('../config');
const logger = require('../config/logger');

/**
 * Adapter pattern so swapping SMS vendors (MSG91, Twilio, 2Factor — all
 * popular for Indian DLT-registered OTP sending) never touches the auth
 * flow. Each adapter exposes the same sendOtp(phoneE164, code) contract.
 */
const adapters = {
  async console(phoneE164, code) {
    // Development default: no SMS account needed to test the whole flow.
    logger.info(`[sms:console] OTP for ${phoneE164}: ${code}`);
    return { provider: 'console', accepted: true };
  },

  async msg91(phoneE164, code) {
    const res = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authkey: env.MSG91_AUTH_KEY },
      body: JSON.stringify({
        template_id: env.MSG91_TEMPLATE_ID,
        mobile: phoneE164.replace('+', ''),
        sender: env.MSG91_SENDER_ID,
        otp: code,
      }),
    });
    if (!res.ok) throw new Error(`MSG91 send failed: ${res.status}`);
    return { provider: 'msg91', accepted: true };
  },

  async twilio(phoneE164, code) {
    const sid = env.TWILIO_ACCOUNT_SID;
    const auth = Buffer.from(`${sid}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: phoneE164,
        From: env.TWILIO_FROM_NUMBER,
        Body: `${code} is your Lik verification code. It expires in ${Math.round(env.OTP_TTL_SECONDS / 60)} minutes. Never share this code.`,
      }),
    });
    if (!res.ok) throw new Error(`Twilio send failed: ${res.status}`);
    return { provider: 'twilio', accepted: true };
  },

  async '2factor'(phoneE164, code) {
    const localNumber = phoneE164.replace('+91', '');
    const res = await fetch(
      `https://2factor.in/API/V1/${env.MSG91_AUTH_KEY}/SMS/${localNumber}/${code}/OTP1`,
    );
    if (!res.ok) throw new Error(`2Factor send failed: ${res.status}`);
    return { provider: '2factor', accepted: true };
  },
};

async function sendOtp(phoneE164, code) {
  const adapter = adapters[env.SMS_PROVIDER] || adapters.console;
  return adapter(phoneE164, code);
}

module.exports = { sendOtp };
