const crypto = require("crypto");

const generateOrganizationCode = (organizationName) => {
    const prefix = organizationName
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 12);

    const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();

    return `${prefix || "ORG"}-${suffix}`;
};

module.exports = generateOrganizationCode;