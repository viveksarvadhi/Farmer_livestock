const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Vaccination = sequelize.define('Vaccination', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        livestockId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        vaccineName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        vaccinationDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        nextDueDate: {
            type: DataTypes.DATEONLY
        },
        status: {
            type: DataTypes.ENUM('pending', 'completed', 'overdue'),
            defaultValue: 'pending'
        },
        completedDate: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        certificateUrl: {
            type: DataTypes.STRING,
            allowNull: true
        },
        cost: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        }
    });

    return Vaccination;
};
