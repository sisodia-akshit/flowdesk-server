const hasCooldownPassed = (date, minutes) => {
  if (!date) return true;
  return Date.now() - new Date(date).getTime() >= minutes * 60 * 1000;
};

module.exports = {
  hasCooldownPassed,
};
