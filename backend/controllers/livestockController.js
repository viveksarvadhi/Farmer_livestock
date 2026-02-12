const { Livestock, DiseaseRecord, Vaccination } = require('../models');
const fs = require('fs');

const addLivestock = async (req, res) => {
    try {
        // req.user is set by authenticateFarmer middleware
        const { name, type, breed, age, weight } = req.body;
        const image = req.file;

        if (!name || !type) {
            if (image) fs.unlinkSync(image.path);
            return res.status(400).json({ success: false, message: 'Name and type are required' });
        }

        // supported types validation could go here
        const supportedTypes = ['cow', 'buffalo', 'goat', 'sheep', 'pig', 'chicken'];
        if (!supportedTypes.includes(type.toLowerCase())) {
            if (image) fs.unlinkSync(image.path);
            return res.status(400).json({ success: false, message: `Invalid livestock type. Supported: ${supportedTypes.join(', ')}` });
        }

        const imageUrl = image ? `/uploads/${image.filename}` : null;

        const livestock = await Livestock.create({
            farmerId: req.user.id,
            name,
            type,
            breed,
            age,
            weight,
            imageUrl,
            healthStatus: 'Healthy'
        });

        res.status(201).json({
            success: true,
            livestock
        });

    } catch (error) {
        console.error('Error adding livestock:', error);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ success: false, message: 'Server error adding livestock' });
    }
};

const getLivestock = async (req, res) => {
    try {
        const livestock = await Livestock.findAll({
            where: { farmerId: req.user.id }
        });

        res.json({
            success: true,
            livestock
        });
    } catch (error) {
        console.error('Error fetching livestock:', error);
        res.status(500).json({ success: false, message: 'Server error fetching livestock' });
    }
};

const getLivestockById = async (req, res) => {
    try {
        const { id } = req.params;
        const livestock = await Livestock.findByPk(id);

        if (!livestock) {
            return res.status(404).json({ success: false, message: 'Livestock not found' });
        }

        if (livestock.farmerId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to view this livestock' });
        }

        res.json({
            success: true,
            livestock
        });
    } catch (error) {
        console.error('Error fetching livestock details:', error);
        res.status(500).json({ success: false, message: 'Server error fetching livestock details' });
    }
};

const updateLivestock = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, breed, age, weight } = req.body; // Allow updating basic info

        const livestock = await Livestock.findByPk(id);

        if (!livestock) {
            return res.status(404).json({ success: false, message: 'Livestock not found' });
        }

        if (livestock.farmerId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to update this livestock' });
        }

        // Update fields if provided
        if (name) livestock.name = name;
        if (breed) livestock.breed = breed;
        if (age) livestock.age = age;
        if (weight) livestock.weight = weight;

        // Note: healthStatus is NOT updated here directly, only via disease/vaccination

        await livestock.save();

        res.json({
            success: true,
            livestock
        });
    } catch (error) {
        console.error('Error updating livestock:', error);
        res.status(500).json({ success: false, message: 'Server error updating livestock' });
    }
};

const getHealthTimeline = async (req, res) => {
    try {
        const { id } = req.params;
        const farmerId = req.user.id;

        // Verify livestock belongs to farmer
        const livestock = await Livestock.findOne({
            where: { id, farmerId }
        });

        if (!livestock) {
            return res.status(404).json({ 
                success: false, 
                message: 'Livestock not found' 
            });
        }

        // Get all disease records
        const diseases = await DiseaseRecord.findAll({
            where: { livestockId: id },
            order: [['diagnosisDate', 'DESC']]
        });

        // Get all vaccinations
        const vaccinations = await Vaccination.findAll({
            where: { livestockId: id },
            order: [['vaccinationDate', 'DESC']]
        });

        // Combine into timeline
        const timeline = [];

        diseases.forEach(disease => {
            timeline.push({
                type: 'disease',
                date: disease.diagnosisDate,
                title: disease.diseaseName,
                description: disease.symptoms || 'No symptoms recorded',
                severity: disease.severity,
                data: disease
            });
        });

        vaccinations.forEach(vaccination => {
            timeline.push({
                type: 'vaccination',
                date: vaccination.vaccinationDate,
                title: vaccination.vaccineName,
                description: `Status: ${vaccination.status || 'pending'}`,
                nextDue: vaccination.nextDueDate,
                status: vaccination.status || 'pending',
                notes: vaccination.notes || null,
                completedDate: vaccination.completedDate || null,
                data: vaccination
            });
        });

        // Sort by date (most recent first)
        timeline.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.json({
            success: true,
            livestock: {
                id: livestock.id,
                name: livestock.name,
                type: livestock.type,
                breed: livestock.breed
            },
            timeline
        });

    } catch (error) {
        console.error('Get health timeline error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch health timeline' 
        });
    }
};

module.exports = {
    addLivestock,
    getLivestock,
    getLivestockById,
    updateLivestock,
    getHealthTimeline
};
