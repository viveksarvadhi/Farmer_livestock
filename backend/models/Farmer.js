const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Farmer = sequelize.define('Farmer', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        phone: {
            type: DataTypes.STRING
        },
        location: {
            type: DataTypes.STRING
        },
        state: {
            type: DataTypes.STRING
        },
        profilePhotoUrl: {
            type: DataTypes.STRING
        },
        deviceToken: {
            type: DataTypes.STRING,
            allowNull: true
        },
        vetName: {
            type: DataTypes.STRING,
            allowNull: true
        },
        vetPhone: {
            type: DataTypes.STRING,
            allowNull: true
        },
        vetEmail: {
            type: DataTypes.STRING,
            allowNull: true
        }
    });

    return Farmer;
};
