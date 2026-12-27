const { uploadImage, uploadAny, multer } = require("../config/multer");
const CustomError = require("../shared/errors/CustomError");
const uploadToCloudinary = require("../config/cloudinary");

const upload = (field = "file", limit = 1) => {
    return (req, res, next) => {
        const maxCount = Number(limit);

        if (!Number.isInteger(maxCount) || maxCount < 1) {
            return next(new CustomError("Invalid upload limit.", 400));
        }

        const uploader = ["file", "files"].includes(field) ? uploadAny : uploadImage;

        const middleware = maxCount > 1
            ? uploader.array(field, maxCount)
            : uploader.single(field);

        middleware(req, res, async (error) => {
            if (error) {
                if (error instanceof multer.MulterError) {
                    const messages = {
                        LIMIT_FILE_SIZE: "File size limit exceeded.",
                        LIMIT_FILE_COUNT: `Maximum ${maxCount} files allowed.`,
                        LIMIT_UNEXPECTED_FILE: `Unexpected file field: ${error.field}`
                    };

                    return next(
                        new CustomError(messages[error.code] || error.message, 400)
                    );
                }

                return next(error);
            }

            const files = req.files || (req.file ? [req.file] : []);

            if (!files.length) return next();

            try {
                const uploadedFiles = await Promise.all(
                    files.map(file => uploadToCloudinary(file))
                );

                if (req.files) {
                    req.files = uploadedFiles.map(result => ({
                        url: result.secure_url,
                        publicId: result.public_id,
                        resourceType: result.resource_type
                    }));
                } else {
                    req.file = {
                        url: uploadedFiles[0].secure_url,
                        publicId: uploadedFiles[0].public_id,
                        resourceType: uploadedFiles[0].resource_type
                    };
                }

                next();
            } catch (error) {
                next(error);
            }
        });
    };
};

module.exports = upload;