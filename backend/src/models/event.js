const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { aujourdhui, nbJours } = require('../utils/dates');

const Event = sequelize.define('Event', {
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  dateDebut: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  dateFin: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  lieu: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  nbParticipants: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: { isInt: true, min: 1 },
  },
  // Organisateur de l'event
  organisateurId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  // Statut stocké
  statut: {
    type: DataTypes.ENUM('a_venir', 'annule'),
    allowNull: false,
    defaultValue: 'a_venir',
    validate: { isIn: [['a_venir', 'annule']] },
  },
  // Statut calculé selon les dates
  statutCalcule: {
    type: DataTypes.VIRTUAL,
    get() {
      if (this.statut === 'annule') {
        return 'annule';
      }
      const jour = aujourdhui();
      if (jour < this.dateDebut) {
        return 'a_venir';
      }
      if (jour > this.dateFin) {
        return 'termine';
      }
      return 'en_cours';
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
        throw new Error('Un event ne peut pas dépasser 30 jours');
      }
    },
  },
});

module.exports = Event;
