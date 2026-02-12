const aiService = require('../services/aiService');
const fs = require('fs');

const scanImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Image is required' });
        }

        const imagePath = req.file.path;
        const suggestions = await aiService.analyzeImage(imagePath);

        // Construct accessible image URL
        const scanImageUrl = `/uploads/${req.file.filename}`;

        res.json({
            success: true,
            suggestions,
            scanImageUrl
        });

    } catch (error) {
        console.error('Scan Error:', error);
        // Attempt to clean up file on error
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: 'Error analyzing image' });
    }
};

module.exports = { scanImage };
