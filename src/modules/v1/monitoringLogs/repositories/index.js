const fs = require("fs");
const path = require("path");
const readline = require("readline");

const LOG_DIRECTORY = path.resolve(process.cwd(), "logs");

exports.getLogFiles = (date) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
		throw new Error("Invalid log date");
	}

	const files = fs.readdirSync(LOG_DIRECTORY);

	const regex = new RegExp(
		`^application\\.${date}(?:\\.(\\d+))?\\.log$`
	);

	return files
		.map((filename) => {
			const match = filename.match(regex);

			if (!match) return null;

			return {
				filename,
				index: Number(match[1] || 0),
			};
		})
		.filter(Boolean)
		.sort((a, b) => a.index - b.index)
		.map((file) => path.join(LOG_DIRECTORY, file.filename));
};

exports.readLogFiles = async (files, filters) => {
	const {
		level,
		method,
		statusCode,
		db,
		search,
		startTime,
		endTime,
		page,
		limit,
	} = filters;

	const skip = (page - 1) * limit;

	const startTimestamp = startTime
		? new Date(startTime).getTime()
		: null;

	const endTimestamp = endTime
		? new Date(endTime).getTime()
		: null;

	if (
		startTimestamp !== null &&
		Number.isNaN(startTimestamp)
	) {
		throw new Error("Invalid start time");
	}

	if (
		endTimestamp !== null &&
		Number.isNaN(endTimestamp)
	) {
		throw new Error("Invalid end time");
	}

	if (
		startTimestamp !== null &&
		endTimestamp !== null &&
		startTimestamp > endTimestamp
	) {
		throw new Error("Start time cannot be greater than end time");
	}

	let total = 0;
	const matchingLogs = [];

	for (const file of files) {
		const stream = fs.createReadStream(file);

		const reader = readline.createInterface({
			input: stream,
			crlfDelay: Infinity,
		});

		try {
			for await (const line of reader) {
				if (!line.trim()) continue;

				let log;

				try {
					log = JSON.parse(line);
				} catch {
					continue;
				}

				if (level && log.level !== Number(level)) continue;

				if (
					method &&
					log.req?.method?.toUpperCase() !== method.toUpperCase()
				) continue;

				if (
					statusCode &&
					log.res?.statusCode !== Number(statusCode)
				) continue;

				if (db && log.db !== db) continue;

				if (
					startTimestamp !== null ||
					endTimestamp !== null
				) {
					const logTime = new Date(log.time).getTime();

					if (Number.isNaN(logTime)) continue;

					if (
						startTimestamp !== null &&
						logTime < startTimestamp
					) continue;

					if (
						endTimestamp !== null &&
						logTime > endTimestamp
					) continue;
				}

				if (
					search &&
					!line.toLowerCase().includes(search.toLowerCase())
				) continue;

				total++;

				matchingLogs.push(log);

				if (matchingLogs.length > skip + limit) {
					matchingLogs.shift();
				}
			}
		} finally {
			reader.close();
			stream.destroy();
		}
	}

	const logs = matchingLogs.slice(
		Math.max(0, matchingLogs.length - limit)
	);

	return {
		logs: logs.reverse(),
		pagination: {
			page,
			limit,
			total,
			totalPages: Math.ceil(total / limit),
		},
	};
};
