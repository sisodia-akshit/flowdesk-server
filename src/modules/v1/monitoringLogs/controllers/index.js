const logRepository = require("../repositories");

exports.getLogs = async (req, res) => {
	try {
		let {
			date,
			level,
			method,
			statusCode,
			db,
			startTime,
			endTime,
			search,
		} = req.query;

		const page = Math.max(1, Number(req.query.page) || 1);

		const limit = Math.min(
			200,
			Math.max(1, Number(req.query.limit) || 50)
		);

		date = date || new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Kolkata",
		}).format(new Date());

		if (!date) {
			throw new Error("Log date is required");
		}

		const files = logRepository.getLogFiles(date);

		if (!files.length) {
			return {
				logs: [],
				pagination: {
					page,
					limit,
					total: 0,
					totalPages: 0,
				},
			};
		}

		const result = await logRepository.readLogFiles(files, {
			level,
			method,
			statusCode,
			db,
			search,
			startTime,
			endTime,
			page,
			limit,
		});

		res.status(200).json({
			success: true,
			data: result,
		});
	} catch (error) {
		res.status(error.statusCode ?? 400).json({
			success: false,
			result: error.message ?? "Something went wrong. Please Try again later.",
			message: "Something went wrong. Please Try again later.",
		});
	}
};
