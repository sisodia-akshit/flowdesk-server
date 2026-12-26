const getISTTimestamp = () => {
	const date = new Date();

	const istDate = date.toLocaleString("sv-SE", {
		timeZone: "Asia/Kolkata",
		hour12: false,
	});

	return `,"time":"${istDate}.${String(date.getMilliseconds()).padStart(3, "0")}+05:30"`;
};

module.exports = getISTTimestamp