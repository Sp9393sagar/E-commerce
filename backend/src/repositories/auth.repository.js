const RefreshToken = require('../models/refreshToken.model');

const findActiveToken = async (tokenHash) => RefreshToken.findOne({ tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } });

const revokeToken = async (tokenHash) => {
  await RefreshToken.updateOne({ tokenHash }, { revokedAt: new Date() });
};

module.exports = {
  findActiveToken,
  revokeToken,
};
