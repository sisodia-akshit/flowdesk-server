const SonicBoom = require("sonic-boom");
const fs = require("fs");
const path = require("path");
const getISTDate = require("../shared/dateTime/getISTDate");
const getISTMillisecondsUntilMidnight = require("../shared/dateTime/getISTMillisecondsUntilMidnight");

const getFilePath = (date, index = 0, directory, filename) => {
	const suffix = index > 0 ? `.${index}` : "";

	return path.join(
		directory,
		`${filename}.${date}${suffix}.log`
	);
};
const findExistingFiles = (date, directory, filename) => {
	const escaped = filename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

	const regex = new RegExp(
		`^${escaped}\\.${date}(?:\\.(\\d+))?\\.log$`
	);

	return fs.readdirSync(directory)
		.map((name) => {
			const match = name.match(regex);

			if (!match) return null;

			return {
				index: Number(match[1] || 0),
				path: path.join(directory, name),
			};
		})
		.filter(Boolean)
		.sort((a, b) => a.index - b.index);
};

const cleanupOldLogs = (currentDate, retentionDays, directory, filename) => {
	const cutoff = new Date(
		`${currentDate}T00:00:00.000Z`
	);

	cutoff.setUTCDate(
		cutoff.getUTCDate() - (retentionDays - 1)
	);

	const cutoffDate = cutoff.toISOString().slice(0, 10);

	const escaped = filename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

	const regex = new RegExp(
		`^${escaped}\\.(\\d{4}-\\d{2}-\\d{2})(?:\\.\\d+)?\\.log$`
	);

	for (const name of fs.readdirSync(directory)) {
		const match = name.match(regex);

		if (match && match[1] < cutoffDate) {
			fs.unlinkSync(path.join(directory, name));
		}
	}
};

module.exports = async function ({
	file,
	maxSize = 100 * 1024 * 1024,
	retentionDays = 7,
}) {
	const directory = path.dirname(file);
	const filename = path.basename(file);

	fs.mkdirSync(directory, { recursive: true });

	let currentDate = getISTDate();
	let currentIndex = 0;

	const existingFiles = findExistingFiles(currentDate, directory, filename);

	if (existingFiles.length) {
		const latest = existingFiles[existingFiles.length - 1];

		currentIndex = latest.index;

		if (fs.statSync(latest.path).size >= maxSize) {
			currentIndex++;
		}
	}

	let currentPath = getFilePath(currentDate, currentIndex, directory, filename);

	let currentSize = fs.existsSync(currentPath)
		? fs.statSync(currentPath).size
		: 0;

	const stream = new SonicBoom({
		dest: currentPath,
		append: true,
		mkdir: true,
	});

	let rotationPending = false;
	let timer;

	// Rotate to a new file
	const rotate = (newDate, sizeRotation = false) => {
		if (stream.destroyed) return;

		if (newDate !== currentDate) {
			currentDate = newDate;
			currentIndex = 0;
		} else {
			currentIndex++;
		}

		currentPath = getFilePath(currentDate, currentIndex, directory, filename);

		currentSize = 0;
		rotationPending = false;

		stream.reopen(currentPath);

		cleanupOldLogs(currentDate, retentionDays, directory, filename);
	};

	// Track actual bytes written
	stream.on("write", (bytes) => {
		currentSize += bytes;

		if (currentSize >= maxSize && !rotationPending) {
			rotationPending = true;

			// Wait for the current write cycle to drain
			stream.once("drain", () => {
				if (
					!rotationPending ||
					currentSize < maxSize
				) {
					return;
				}

				rotate(currentDate, true);
			});
		}
	});

	// Schedule midnight IST rotation
	const scheduleRotation = () => {
		timer = setTimeout(() => {
			const newDate = getISTDate();

			if (newDate !== currentDate) {
				rotate(newDate);
			}

			scheduleRotation();
		}, getISTMillisecondsUntilMidnight());

		timer.unref();
	};

	cleanupOldLogs(currentDate, retentionDays, directory, filename);
	scheduleRotation();

	stream.on("error", (error) => {
		console.error("Log transport error:", error);
	});

	stream.on("close", () => {
		clearTimeout(timer);
	});

	return stream;
};