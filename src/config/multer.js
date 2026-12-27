const multer = require("multer");
const CustomError = require("../shared/errors/CustomError");

const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        cb(null, uniqueName);
    }
});

const memoryStorage = multer.memoryStorage();

const imageFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(new CustomError("Only JPEG, PNG and WEBP images are allowed.", 400));
    }

    cb(null, true);
};

const uploadImage = multer({
    storage: memoryStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

const uploadAny = multer({
    storage: diskStorage,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});

module.exports = { uploadImage, uploadAny, multer };