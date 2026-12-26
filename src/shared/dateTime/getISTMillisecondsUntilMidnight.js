const getMillisecondsUntilMidnight = () => {
    const now = Date.now();

    const IST_OFFSET = 5.5 * 60 * 60 * 1000;
    const DAY = 24 * 60 * 60 * 1000;

    const istTime = now + IST_OFFSET;

    const nextMidnight =
        Math.floor(istTime / DAY) * DAY + DAY;

    return nextMidnight - istTime;
};

module.exports = getMillisecondsUntilMidnight;