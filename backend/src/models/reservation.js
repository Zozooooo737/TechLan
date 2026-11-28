const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { aujourdhui, nbJours } = require('../utils/dates');

const Reservation = sequelize.define('Reservation', {
  // Propriétaire de la réservation
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  equipmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  // Event optionnel
  eventId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  quantite: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { isInt: true, min: 1 },
  },
  dateDebut: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  dateFin: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  // Statut stocké
  statut: {
    type: DataTypes.ENUM('confirmee', 'annulee'),
    allowNull: false,
    defaultValue: 'confirmee',
    validate: { isIn: [['confirmee', 'annulee']] },
  },
  dateCreation: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  // Statut calculé selon les dates
  statutCalcule: {
    type: DataTypes.VIRTUAL,
    get() {
      if (this.statut === 'annulee') {
        return 'annulee';
      }
      const jour = aujourdhui();
      if (jour > this.dateFin) {
        return 'terminee';
      }
      if (jour >= this.dateDebut) {
        return 'en_cours';
      }
      return 'confirmee';
    },
  },
}, {
  validate: {
    // Vérification des dates
    datesValides() {
      if (this.dateFin < this.dateDebut) {
        throw new Error('La date de fin doit être après la date de début');
      }
      if (nbJours(this.dateDebut, this.dateFin) > 30) {
        throw new Error('Une réservation ne peut pas dépasser 30 jours');
      }
    },
  },
});

module.exports = Reservation;
