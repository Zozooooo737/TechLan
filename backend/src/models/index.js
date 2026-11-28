const sequelize = require('../config/database');
const User = require('./user');
const Equipment = require('./equipment');
const Event = require('./event');
const Reservation = require('./reservation');

// Associations entre les modèles
User.hasMany(Reservation, { foreignKey: 'userId', onDelete: 'RESTRICT' });
Reservation.belongsTo(User, { foreignKey: 'userId', onDelete: 'RESTRICT' });

User.hasMany(Event, { foreignKey: 'organisateurId', as: 'events', onDelete: 'RESTRICT' });
Event.belongsTo(User, { foreignKey: 'organisateurId', as: 'organisateur', onDelete: 'RESTRICT' });

Equipment.hasMany(Reservation, { foreignKey: 'equipmentId', onDelete: 'RESTRICT' });
Reservation.belongsTo(Equipment, { foreignKey: 'equipmentId', onDelete: 'RESTRICT' });

Event.hasMany(Reservation, { foreignKey: 'eventId', onDelete: 'RESTRICT' });
Reservation.belongsTo(Event, { foreignKey: 'eventId', onDelete: 'RESTRICT' });

module.exports = { sequelize, User, Equipment, Event, Reservation };
