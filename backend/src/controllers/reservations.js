const { Op } = require('sequelize');
const { sequelize, Equipment, Reservation } = require('../models');
const { getDisponible } = require('../services/availability');
const { aujourdhui, nbJours } = require('../utils/dates');
const { creerErreur } = require('../middlewares/errorHandler');

// Validation du panier
async function create(req, res) {
  const { lignes } = req.body;
  const jour = aujourdhui();

  // Contrôle des dates de chaque ligne
  for (let i = 0; i < lignes.length; i++) {
    const { dateDebut, dateFin } = lignes[i];
    if (dateDebut < jour) {
      return res.status(400).json({ message: `Ligne ${i + 1} : la date de début est déjà passée` });
    }
    if (dateFin < dateDebut) {
      return res.status(400).json({ message: `Ligne ${i + 1} : la date de fin est avant la date de début` });
    }
    if (nbJours(dateDebut, dateFin) > 30) {
      return res.status(400).json({ message: `Ligne ${i + 1} : une réservation ne peut pas dépasser 30 jours` });
    }
  }

  // Matériels du panier sans doublon
  const ids = [];
  for (const ligne of lignes) {
    if (!ids.includes(ligne.equipmentId)) {
      ids.push(ligne.equipmentId);
    }
  }

  const reservations = [];
  const erreurs = [];
  const t = await sequelize.transaction();
  try {
    // Verrouillage des matériels triés par id
    const equipments = await Equipment.findAll({
      where: { id: { [Op.in]: ids } },
      order: [['id', 'ASC']],
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    // Lignes traitées dans l'ordre
    for (let i = 0; i < lignes.length; i++) {
      const { equipmentId, quantite, dateDebut, dateFin } = lignes[i];

      // Matériel inexistant ou supprimé
      if (!equipments.find((equipment) => equipment.id === equipmentId)) {
        throw creerErreur(404, `Ligne ${i + 1} : matériel introuvable`);
      }

      const disponible = await getDisponible(equipmentId, dateDebut, dateFin, { transaction: t });
      if (quantite > disponible) {
        erreurs.push({ index: i, equipmentId, demande: quantite, disponible });
      } else {
        const reservation = await Reservation.create({
          userId: req.user.id,
          equipmentId,
          quantite,
          dateDebut,
          dateFin,
          statut: 'confirmee',
        }, { transaction: t });
        reservations.push(reservation);
      }
    }
  } catch (err) {
    await t.rollback();
    throw err;
  }

  // Tout ou rien
  if (erreurs.length > 0) {
    await t.rollback();
    return res.status(409).json({ message: 'Matériel indisponible', erreurs });
  }

  await t.commit();
  res.status(201).json({ reservations });
}

module.exports = { create };
