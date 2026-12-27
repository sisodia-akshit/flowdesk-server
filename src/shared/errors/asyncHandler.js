module.exports = (fn) => {
    return async (...args) => {
        try {
            return await fn(...args);
        } catch (error) {
            console.error("ERROR:" + error)
            throw new Error("Something went wrong. Please try again later");
        }
    };
};
