'use strict';

const otpService = require('../services/otpService');
const authService = require('../services/authService');
const userService = require('../services/userService');
const { ok, created } = require('../utils/apiResponse');

async function requestOtp(req, res) {
  const { phone, countryCode } = req.body;
  const result = await otpService.requestOtp({ countryCode, phone, purpose: 'login', ip: req.ip });
  return ok(res, {
    message: 'Code sent',
    expiresInSeconds: result.expiresInSeconds,
    // Never echo the code itself — even in dev, it went out via the SMS
    // adapter's console log, not the HTTP response.
  });
}

async function verifyOtp(req, res) {
  const { phone, countryCode, code, referralCode, device } = req.body;
  const { phoneHash, phoneEncrypted } = await otpService.verifyOtp({ countryCode, phone, code, purpose: 'login' });

  const { user, isNew } = await userService.findOrCreateByPhone({
    phoneHash,
    phoneEncrypted,
    countryCode: countryCode || '+91',
    referredByCode: referralCode,
  });

  const { accessToken, refreshToken } = await authService.issueTokenPair(user.id, device);

  return created(res, {
    isNewUser: isNew,
    onboardingStep: user.onboardingStep,
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      onboardingStep: user.onboardingStep,
      referralCode: user.referralCode,
    },
  });
}

async function refresh(req, res) {
  const { refreshToken } = req.body;
  const result = await authService.rotateRefreshToken(refreshToken, req.body.device || {});
  return ok(res, { accessToken: result.accessToken, refreshToken: result.refreshToken });
}

async function logout(req, res) {
  const { refreshToken } = req.body;
  if (refreshToken) await authService.revokeRefreshToken(refreshToken);
  return ok(res, { message: 'Logged out' });
}

async function logoutAllDevices(req, res) {
  await authService.revokeAllForUser(req.userId);
  return ok(res, { message: 'Logged out on all devices' });
}

module.exports = { requestOtp, verifyOtp, refresh, logout, logoutAllDevices };
