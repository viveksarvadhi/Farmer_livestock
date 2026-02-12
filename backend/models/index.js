const { sequelize } = require('../config/database');

const Farmer = require('./Farmer')(sequelize);
const Livestock = require('./Livestock')(sequelize);
const DiseaseRecord = require('./DiseaseRecord')(sequelize);
const Vaccination = require('./Vaccination')(sequelize);
const Admin = require('./Admin')(sequelize);
const Notification = require('./Notification')(sequelize);

// Associations
Farmer.hasMany(Livestock, { foreignKey: 'farmerId', onDelete: 'CASCADE' });
Livestock.belongsTo(Farmer, { foreignKey: 'farmerId' });

Livestock.hasMany(DiseaseRecord, { foreignKey: 'livestockId', onDelete: 'CASCADE' });
DiseaseRecord.belongsTo(Livestock, { foreignKey: 'livestockId' });

Livestock.hasMany(Vaccination, { foreignKey: 'livestockId', onDelete: 'CASCADE' });
Vaccination.belongsTo(Livestock, { foreignKey: 'livestockId' });

Farmer.hasMany(Notification, { foreignKey: 'farmerId', onDelete: 'CASCADE' });
Notification.belongsTo(Farmer, { foreignKey: 'farmerId' });

module.exports = {
    sequelize,
    Farmer,
    Livestock,
    DiseaseRecord,
    Vaccination,
    Admin,
    Notification
};
