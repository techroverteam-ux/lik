'use strict';

/**
 * Match rows store their two members sorted (userAId < userBId) and a unique
 * pairKey "A_B", so the same pair always maps to the same row no matter who
 * swiped first — that unique key is what stops two simultaneous mutual likes
 * from creating two matches.
 */
function sortedPair(userIdA, userIdB) {
  return [String(userIdA), String(userIdB)].sort();
}

function buildPairKey(userIdA, userIdB) {
  return sortedPair(userIdA, userIdB).join('_');
}

/** Prisma `where` fragment: matches the given user belongs to. */
function memberOf(userId) {
  return { OR: [{ userAId: String(userId) }, { userBId: String(userId) }] };
}

function otherMemberId(match, userId) {
  return match.userAId === String(userId) ? match.userBId : match.userAId;
}

module.exports = { sortedPair, buildPairKey, memberOf, otherMemberId };
