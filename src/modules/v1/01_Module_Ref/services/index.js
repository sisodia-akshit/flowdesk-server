const REPOSITORY = require("../repositories");
exports.create = async (payload, user) => {
    return await REPOSITORY.create(payload)
}