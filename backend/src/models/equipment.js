const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CATEGORIES = ['pc', 'souris', 'clavier', 'casque', 'ecran', 'console', 'reseau'];

const Equipment = sequelize.define('Equipment', {
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true },
  },
  categorie: {
    type: DataTypes.ENUM(...CATEGORIES),
    allowNull: false,
    validate: { isIn: [CATEGORIES] },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { notEmpty: true },
  },
  // Stock et maintenance
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { isInt: true, min: 0 },
  },
  enMaintenance: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: { isInt: true, min: 0 },
  },
  photo: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: { isUrl: true },
  },
}, {
  // Suppression logique
  paranoid: true,
  validate: {
    // Pas plus de maintenance que de stock
    maintenanceDansLeStock() {
      if (this.enMaintenance > this.stock) {
        throw new Error('Le nombre en maintenance ne peut pas dépasser le stock');
      }
    },
  },
});

module.exports = Equipment;
