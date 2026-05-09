const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Ensure upload directory exists
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        let name = `${Date.now()}-${file.originalname}`;
        // If it's an audio file and doesn't have an extension, add .m4a
        if (file.mimetype.startsWith('audio') && !path.extname(file.originalname)) {
            name += '.m4a';
        }
        cb(null, name);
    },
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|mp3|wav|m4a|mp4/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (extname || mimetype) {
            return cb(null, true);
        } else {
            cb('Error: Only images, audio and video files are allowed!');
        }
    },
});

// @desc    Upload multiple files
// @route   POST /api/upload
// @access  Private
router.post('/', protect, (req, res) => {
    upload.array('files', 10)(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ success: false, error: `Multer error: ${err.message}` });
        } else if (err) {
            return res.status(400).json({ success: false, error: err });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, error: 'No files uploaded' });
        }

        const fileUrls = req.files.map(file => ({
            url: `/uploads/${file.filename}`,
            type: file.mimetype.startsWith('audio') ? 'audio' : (file.mimetype.startsWith('video') ? 'video' : 'image')
        }));

        res.status(200).json({
            success: true,
            data: fileUrls
        });
    });
});

module.exports = router;
