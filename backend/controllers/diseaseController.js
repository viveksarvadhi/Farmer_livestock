const { DiseaseRecord, Livestock } = require('../models');

const addDisease = async (req, res) => {
    try {
        const { livestockId, diseaseName, symptoms, severity, diagnosisDate } = req.body;

        if (!livestockId || !diseaseName || !severity || !diagnosisDate) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const validSeverities = ['Low', 'Medium', 'High'];
        if (!validSeverities.includes(severity)) {
            return res.status(400).json({ success: false, message: 'Invalid severity level' });
        }

        // specific livestock
        const livestock = await Livestock.findByPk(livestockId);
        if (!livestock) {
            return res.status(404).json({ success: false, message: 'Livestock not found' });
        }

        // Verify ownership
        if (livestock.farmerId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        // Create disease record
        const diseaseRecord = await DiseaseRecord.create({
            livestockId,
            diseaseName,
            symptoms,
            severity,
            diagnosisDate
        });

        // Update livestock health status
        livestock.healthStatus = 'Sick';
        await livestock.save();

        res.status(201).json({
            success: true,
            diseaseRecord,
            livestockUpdated: {
                id: livestock.id,
                healthStatus: livestock.healthStatus
            }
        });

    } catch (error) {
        console.error('Error adding disease record:', error);
        res.status(500).json({ success: false, message: 'Server error adding disease record' });
    }
};

const getDiseaseHistory = async (req, res) => {
    try {
        const { livestockId } = req.params;

        const livestock = await Livestock.findByPk(livestockId);
        if (!livestock) {
            return res.status(404).json({ success: false, message: 'Livestock not found' });
        }

        if (livestock.farmerId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const diseases = await DiseaseRecord.findAll({
            where: { livestockId },
            order: [['diagnosisDate', 'DESC']]
        });

        res.json({
            success: true,
            diseases
        });

    } catch (error) {
        console.error('Error fetching disease history:', error);
        res.status(500).json({ success: false, message: 'Server error fetching disease history' });
    }
};

module.exports = {
    addDisease,
    getDiseaseHistory
};
