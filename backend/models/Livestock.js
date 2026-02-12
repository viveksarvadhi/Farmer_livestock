const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Livestock = sequelize.define('Livestock', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        farmerId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false
        },
        breed: {
            type: DataTypes.STRING
        },
        age: {
            type: DataTypes.INTEGER
        },
        weight: {
            type: DataTypes.DECIMAL(10, 2)
        },
        healthStatus: {
            type: DataTypes.STRING,
            defaultValue: 'Healthy'
        },
        imageUrl: {
            type: DataTypes.STRING
        }
    });

    return Livestock;
};
