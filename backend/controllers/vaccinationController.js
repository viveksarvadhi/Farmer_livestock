const { Vaccination, Livestock } = require('../models');

const getAllVaccinations = async (req, res) => {
    try {
        const farmerId = req.user.id;

        // Get all livestock for this farmer
        const livestocks = await Livestock.findAll({
            where: { farmerId }
        });

        if (livestocks.length === 0) {
            return res.status(200).json({
                success: true,
                vaccinations: []
            });
        }

        const livestockIds = livestocks.map(l => l.id);

        // Get all vaccinations for these livestocks
        const vaccinations = await Vaccination.findAll({
            where: { livestockId: livestockIds },
            include: [{
                model: Livestock,
                attributes: ['id', 'name', 'type']
            }],
            order: [['vaccinationDate', 'DESC']]
        });

        res.status(200).json({
            success: true,
            vaccinations
        });
    } catch (error) {
        console.error('Error fetching vaccinations:', error);
        res.status(500).json({ success: false, message: 'Server error fetching vaccinations' });
    }
};

const addVaccination = async (req, res) => {
    try {
        const { livestockId, vaccineName, vaccinationDate, nextDueDate, cost, certificateUrl } = req.body;

        if (!livestockId || !vaccineName || !vaccinationDate) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const livestock = await Livestock.findByPk(livestockId);
        if (!livestock) {
            return res.status(404).json({ success: false, message: 'Livestock not found' });
        }

        if (livestock.farmerId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const vaccination = await Vaccination.create({
            livestockId,
            vaccineName,
            vaccinationDate,
            nextDueDate,
            cost: cost || null,
            certificateUrl: certificateUrl || null
        });

        res.status(201).json({
            success: true,
            vaccination
        });

    } catch (error) {
        console.error('Error adding vaccination:', error);
        res.status(500).json({ success: false, message: 'Server error adding vaccination' });
    }
};

const getVaccinationHistory = async (req, res) => {
    try {
        const { livestockId } = req.params;

        const livestock = await Livestock.findByPk(livestockId);
        if (!livestock) {
            return res.status(404).json({ success: false, message: 'Livestock not found' });
        }

        if (livestock.farmerId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const vaccinations = await Vaccination.findAll({
            where: { livestockId },
            order: [['vaccinationDate', 'DESC']]
        });

        res.json({
            success: true,
            vaccinations
        });

    } catch (error) {
        console.error('Error fetching vaccination history:', error);
        res.status(500).json({ success: false, message: 'Server error fetching vaccination history' });
    }
};

const markVaccinationCompleted = async (req, res) => {
    try {
        const { id } = req.params;
        const { notes, certificateUrl, cost } = req.body || {};
        const farmerId = req.user.id;

        const vaccination = await Vaccination.findOne({
            where: { id },
            include: [{
                model: Livestock,
                where: { farmerId }
            }]
        });

        if (!vaccination) {
            return res.status(404).json({ 
                success: false, 
                message: 'Vaccination not found' 
            });
        }

        const updateData = {
            status: 'completed',
            completedDate: new Date()
        };
        
        if (notes) updateData.notes = notes;
        if (certificateUrl) updateData.certificateUrl = certificateUrl;
        if (cost !== undefined) updateData.cost = cost;

        await vaccination.update(updateData);

        res.json({
            success: true,
            message: 'Vaccination marked as completed',
            vaccination
        });

    } catch (error) {
        console.error('Mark vaccination completed error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to mark vaccination as completed' 
        });
    }
};

const uploadCertificate = async (req, res) => {
    try {
        const { id } = req.params;
        const farmerId = req.user.id;

        const vaccination = await Vaccination.findOne({
            where: { id },
            include: [{
                model: Livestock,
                where: { farmerId }
            }]
        });

        if (!vaccination) {
            return res.status(404).json({ 
                success: false, 
                message: 'Vaccination not found' 
            });
        }

        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                message: 'No file uploaded' 
            });
        }

        const certificateUrl = `/uploads/${req.file.filename}`;
        await vaccination.update({ certificateUrl });

        res.json({
            success: true,
            message: 'Certificate uploaded successfully',
            certificateUrl,
            vaccination
        });

    } catch (error) {
        console.error('Upload certificate error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to upload certificate' 
        });
    }
};

module.exports = {
    getAllVaccinations,
    addVaccination,
    getVaccinationHistory,
    markVaccinationCompleted,
    uploadCertificate
};
