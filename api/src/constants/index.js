'use strict';

const INTENT = ['Dating', 'Serious dating', 'Marriage-minded', 'Not sure yet'];

const GENDER = ['Man', 'Woman', 'Non-binary'];

const SHOW_ME = ['Men', 'Women', 'Everyone'];

const ONBOARDING_STEP = [
  'mobile_number',
  'otp_verified',
  'basics',
  'location',
  'photos',
  'lifestyle_work',
  'intent',
  'prompts',
  'preferences',
  'kyc_consent',
  'selfie_match',
  'id_check',
  'completed',
];

const VERIFICATION_STATUS = ['unverified', 'pending', 'verified', 'rejected'];

const SWIPE_ACTION = ['like', 'superlike', 'pass'];

const MATCH_STATUS = ['active', 'unmatched', 'blocked'];

const MESSAGE_TYPE = ['text', 'image', 'voice', 'video', 'system', 'icebreaker'];

const STORY_MEDIA_TYPE = ['image', 'video'];

const REPORT_REASON = [
  'fake_profile',
  'inappropriate_photos',
  'harassment',
  'asking_for_money',
  'underage_suspected',
  'spam',
  'offline_scam',
  'other',
];

const REPORT_SEVERITY = ['LOW', 'MEDIUM', 'HIGH'];

const REPORT_STATUS = ['open', 'in_review', 'actioned', 'dismissed'];

const SUBSCRIPTION_PLAN = ['free', 'gold_monthly', 'gold_quarterly', 'gold_yearly'];

const SUBSCRIPTION_STATUS = ['active', 'expired', 'cancelled', 'pending'];

const PAYMENT_STATUS = ['created', 'authorized', 'captured', 'failed', 'refunded'];

const REFERRAL_STATUS = ['invited', 'signed_up', 'verified'];

const MEDIA_KIND = ['profile_photo', 'profile_video', 'status', 'chat_attachment', 'id_document', 'selfie_check'];

const ADMIN_ROLE = ['moderator', 'admin', 'super_admin'];

const MARITAL_STATUS = ['Never married', 'Divorced', 'Widowed', 'Awaiting divorce'];

const CHILDREN_PREF = ['Want kids', 'Open to kids', "Don't want kids", 'Have kids'];

const DIET = ['Vegetarian', 'Non-vegetarian', 'Eggetarian', 'Vegan', 'Jain'];

const HABIT = ['Never', 'Occasionally', 'Socially', 'Regularly'];

module.exports = {
  INTENT,
  GENDER,
  SHOW_ME,
  ONBOARDING_STEP,
  VERIFICATION_STATUS,
  SWIPE_ACTION,
  MATCH_STATUS,
  MESSAGE_TYPE,
  STORY_MEDIA_TYPE,
  REPORT_REASON,
  REPORT_SEVERITY,
  REPORT_STATUS,
  SUBSCRIPTION_PLAN,
  SUBSCRIPTION_STATUS,
  PAYMENT_STATUS,
  REFERRAL_STATUS,
  MEDIA_KIND,
  ADMIN_ROLE,
  MARITAL_STATUS,
  CHILDREN_PREF,
  DIET,
  HABIT,
};
