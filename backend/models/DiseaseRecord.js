const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DiseaseRecord = sequelize.define('DiseaseRecord', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        livestockId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        diseaseName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        symptoms: {
            type: DataTypes.TEXT
        },
        severity: {
            type: DataTypes.ENUM('Low', 'Medium', 'High'),
            allowNull: false
        },
        diagnosisDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        }
    });

    return DiseaseRecord;
};
