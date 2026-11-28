const { Op } = require('sequelize');
const { Equipment, Reservation } = require('../models');
const { aujourdhui, ajouterJours } = require('../utils/dates');
const { creerErreur } = require('../middlewares/errorHandler');

// Pic d'occupation jour par jour sur une période
function calculerPic(reservations, dateDebut, dateFin) {
  let pic = 0;
  for (let jour = dateDebut; jour <= dateFin; jour = ajouterJours(jour, 1)) {
    // Exemplaires déjà pris ce jour-là
    let occupes = 0;
    for (const reservation of reservations) {
      if (reservation.dateDebut <= jour && reservation.dateFin >= jour) {
        occupes += reservation.quantite;
      }
    }
    if (occupes > pic) {
      pic = occupes;
    }
  }
  return pic;
}

// Quantité disponible d'un matériel sur une période
async function getDisponible(equipmentId, dateDebut, dateFin, { transaction } = {}) {
  const equipment = await Equipment.findByPk(equipmentId, { transaction });
  if (!equipment) {
    throw creerErreur(404, 'Matériel introuvable');
  }

  // Réservations confirmées qui chevauchent la période
  const reservations = await Reservation.findAll({
    where: {
      equipmentId,
      statut: 'confirmee',
      dateDebut: { [Op.lte]: dateFin },
      dateFin: { [Op.gte]: dateDebut },
    },
    transaction,
  });

  const capacite = equipment.stock - equipment.enMaintenance;
  const disponible = capacite - calculerPic(reservations, dateDebut, dateFin);
  return Math.max(0, disponible);
}

// Pic d'occupation sur toutes les réservations confirmées à venir
async function getPicFutur(equipmentId, { transaction } = {}) {
  const debut = aujourdhui();
  const reservations = await Reservation.findAll({
    where: {
      equipmentId,
      statut: 'confirmee',
      dateFin: { [Op.gte]: debut },
    },
    transaction,
  });

  // Fin de la dernière réservation
  let fin = debut;
  for (const reservation of reservations) {
    if (reservation.dateFin > fin) {
      fin = reservation.dateFin;
    }
  }

  return calculerPic(reservations, debut, fin);
}

module.exports = { calculerPic, getDisponible, getPicFutur };
