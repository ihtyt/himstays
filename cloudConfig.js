const path = require("path");
const fs = require("fs");
const multer = require("multer");
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require("@fluidjs/multer-cloudinary");

const cloudinaryConfigured = Boolean(
    process.env.CLOUD_NAME && process.env.CLOUD_API_KEY && process.env.CLOUD_API_SECRET
);

let storage;
if (cloudinaryConfigured) {
    cloudinary.config({
        cloud_name:process.env.CLOUD_NAME,
        api_key:process.env.CLOUD_API_KEY,
        api_secret:process.env.CLOUD_API_SECRET,
    });
    storage = new CloudinaryStorage({
        cloudinary: cloudinary,
        params: {
        folder: "wanderlust_dev",  // your Cloudinary folder
        allowed_formats: ["jpg", "png", "jpeg"],
        },
    });
} else {
    // Demo/dev fallback: no Cloudinary credentials, so keep uploads on local disk
    // and expose them under /uploads (served from public/).
    console.log("Cloudinary not configured - storing uploaded images in public/uploads");
    const dir = path.join(__dirname, "public", "uploads");
    fs.mkdirSync(dir, { recursive: true });
    const disk = multer.diskStorage({
        destination: dir,
        filename: (req, file, cb) =>
            cb(null, `${Date.now()}-${file.originalname.replace(/[^\w.-]/g, "_")}`),
    });
    storage = {
        _handleFile(req, file, cb) {
            disk._handleFile(req, file, (err, info) =>
                err ? cb(err) : cb(null, { ...info, path: `/uploads/${info.filename}` })
            );
        },
        _removeFile(req, file, cb) {
            disk._removeFile(req, file, cb);
        },
    };
}

module.exports = {
    cloudinary,
    storage,
};
