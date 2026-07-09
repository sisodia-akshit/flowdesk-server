const getTokenExpiry = (expiresIn) => {
    const expiry = new Date();

    const value = parseInt(expiresIn, 10);
    const unit = expiresIn.replace(value, "");

    switch (unit) {
        case "m":
            expiry.setMinutes(expiry.getMinutes() + value);
            break;

        case "h":
            expiry.setHours(expiry.getHours() + value);
            break;

        case "d":
            expiry.setDate(expiry.getDate() + value);
            break;

        default:
            throw new Error("Invalid expiresIn format");
    }

    return expiry;
};

module.exports = {
    getTokenExpiry,
};