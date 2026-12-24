const supabase = require("../config/supabase");
const { randomUUID } = require("crypto");
const { fileTypeFromBuffer } = require("file-type");

const uploadLostFoundImage = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can upload Lost & Found images."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image to upload."
            });
        }

        const detectedType = await fileTypeFromBuffer(req.file.buffer);

        const allowedTypes = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp"
        };

        if (!detectedType || !allowedTypes[detectedType.mime]) {
            return res.status(400).json({
                message: "Invalid image. Only JPEG, PNG, and WebP are allowed."
            });
        }

        const fileExtension = allowedTypes[detectedType.mime];
        const fileName = `${req.user.id}/${randomUUID()}.${fileExtension}`;

        const { error } = await supabase.storage
            .from("lost-found-images")
            .upload(fileName, req.file.buffer, {
                contentType: detectedType.mime,
                upsert: false
            });

        if (error) throw error;

        const { data } = supabase.storage
            .from("lost-found-images")
            .getPublicUrl(fileName);

        return res.status(201).json({
            message: "Image uploaded successfully.",
            image_url: data.publicUrl
        });

    } catch (error) {
        console.error("Lost & Found image upload error:", error);

        return res.status(500).json({
            message: "Failed to upload image."
        });
    }
};

module.exports = { uploadLostFoundImage };
