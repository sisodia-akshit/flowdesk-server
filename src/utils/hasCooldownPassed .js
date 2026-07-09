const hasCooldownPassed = (date, minutes) => {
  return Date.now() - date.getTime() >= minutes * 60 * 1000;
};

module.exports = {
  hasCooldownPassed,
};