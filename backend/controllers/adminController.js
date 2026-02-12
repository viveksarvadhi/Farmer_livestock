const { Farmer, Livestock, DiseaseRecord, sequelize } = require('../models');
const { Op } = require('sequelize');

// GET /api/admin/dashboard-stats
// GET /api/admin/dashboard-stats
const getDashboardStats = async (req, res) => {
    try {
        const totalCases = await DiseaseRecord.count();
        const totalFarmers = await Farmer.count();
        const totalLivestock = await Livestock.count();

        // Get most common disease
        const diseaseCounts = await DiseaseRecord.findAll({
            attributes: [
                'diseaseName',
                [sequelize.fn('COUNT', sequelize.col('diseaseName')), 'count']
            ],
            group: ['diseaseName'],
            order: [[sequelize.literal('count'), 'DESC']],
            limit: 1
        });

        const mostCommonDisease = diseaseCounts.length > 0
            ? diseaseCounts[0].getDataValue('diseaseName')
            : 'None';

        // Get affected states count
        // Use a simpler query to get all disease records with farmer details
        const diseaseRecords = await DiseaseRecord.findAll({
            attributes: ['id'],
            include: [{
                model: Livestock,
                attributes: ['id'],
                include: [{
                    model: Farmer,
                    attributes: ['state']
                }]
            }]
        });

        const uniqueStates = new Set();
        diseaseRecords.forEach(record => {
            const state = record.Livestock?.Farmer?.state;
            if (state) {
                uniqueStates.add(state);
            }
        });

        const stateCount = uniqueStates.size;

        res.json({
            success: true,
            stats: {
                totalCases,
                totalFarmers,
                totalLivestock,
                mostCommonDisease,
                affectedStates: stateCount
            }
        });

    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
};

// GET /api/admin/state-disease-analysis
const getStateDiseaseAnalysis = async (req, res) => {
    try {
        // We need to group by State and Disease
        // Query: Select Farmer.state, DiseaseRecord.diseaseName, COUNT(*) 
        //        FROM DiseaseRecords 
        //        JOIN Livestock ON ... 
        //        JOIN Farmers ON ...
        //        GROUP BY Farmer.state, DiseaseRecord.diseaseName

        // Fetch all disease records with their associated farmer state
        const { disease } = req.query;
        const whereClause = {};
        if (disease) {
            whereClause.diseaseName = disease;
        }

        const results = await DiseaseRecord.findAll({
            attributes: [
                [sequelize.col('Livestock.Farmer.state'), 'state'],
                'diseaseName',
                [sequelize.fn('COUNT', sequelize.col('DiseaseRecord.id')), 'cases'],
                'severity'
            ],
            where: whereClause,
            include: [{
                model: Livestock,
                attributes: [],
                include: [{
                    model: Farmer,
                    attributes: [],
                }]
            }],
            group: ['Livestock.Farmer.state', 'diseaseName', 'severity'],
            raw: true
        });

        // Post-process to aggregated format:
        // [ { state: 'Maharashtra', most_common_disease: 'FMD', total_cases: 10, severity: 'High' } ]

        const stateMap = {};

        results.forEach(row => {
            const state = row.state || 'Unknown';
            if (!stateMap[state]) {
                stateMap[state] = {
                    state,
                    diseases: {},
                    total_cases: 0,
                    severity_score: 0 // Weighted sum: Low=1, Med=2, High=3
                };
            }

            const count = parseInt(row.cases);
            stateMap[state].total_cases += count;

            // Track disease counts
            if (!stateMap[state].diseases[row.diseaseName]) stateMap[state].diseases[row.diseaseName] = 0;
            stateMap[state].diseases[row.diseaseName] += count;

            // Calc severity score
            let weight = 1;
            if (row.severity === 'Medium') weight = 2;
            if (row.severity === 'High') weight = 3;
            stateMap[state].severity_score += (count * weight);
        });

        const analysis = Object.values(stateMap).map(data => {
            // Find most common disease
            let mostCommon = 'N/A';
            let maxCount = 0;
            for (const [disease, count] of Object.entries(data.diseases)) {
                if (count > maxCount) {
                    maxCount = count;
                    mostCommon = disease;
                }
            }

            // Determine overall severity
            // Avg Score = Total Score / Total Cases
            const avgSeverity = data.total_cases > 0 ? (data.severity_score / data.total_cases) : 0;
            let overallSeverity = 'Low';
            if (avgSeverity > 2.2) overallSeverity = 'High';
            else if (avgSeverity > 1.5) overallSeverity = 'Medium';

            return {
                state: data.state,
                most_common_disease: mostCommon,
                cases: maxCount,  // For single disease filter, show that disease's case count
                total_cases: data.total_cases,
                severity: overallSeverity
            };
        });

        res.json({ success: true, results: analysis });

    } catch (error) {
        console.error('State Analysis Error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch state analysis' });
    }
}

// GET /api/admin/diseases
const getUniqueDiseases = async (req, res) => {
    try {
        const diseases = await DiseaseRecord.findAll({
            attributes: [
                [sequelize.fn('DISTINCT', sequelize.col('diseaseName')), 'diseaseName']
            ],
            order: [['diseaseName', 'ASC']]
        });

        const diseaseList = diseases.map(d => d.diseaseName);
        res.json({ success: true, diseases: diseaseList });
    } catch (error) {
        console.error('Fetch Diseases Error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch diseases' });
    }
};

module.exports = {
    getDashboardStats,
    getStateDiseaseAnalysis,
    getUniqueDiseases
};
