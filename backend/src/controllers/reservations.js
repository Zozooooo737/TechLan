const { Op } = require('sequelize');
const { sequelize, User, Equipment, Event, Reservation } = require('../models');
const { getDisponible } = require('../services/availability');
const { aujourdhui, nbJours } = require('../utils/dates');
const { creerErreur } = require('../middlewares/errorHandler');

// Données jointes à chaque réservation
const inclusions = [
  { model: Equipment, paranoid: false },
  { model: Event },
  { model: User, attributes: ['id', 'nom', 'prenom', 'email'] },
];

// Liste des réservations
async function getAll(req, res) {
  const where = {};

  // Toutes les réservations : admin uniquement
  if (req.query.all === 'true') {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Accès refusé' });
    }
  } else {
    where.userId = req.user.id;
  }

  const reservations = await Reservation.findAll({
    where,
    include: inclusions,
    order: [['dateDebut', 'ASC'], ['id', 'ASC']],
  });
  res.json({ reservations });
}

// Détail d'une réservation
async function getById(req, res) {
  const where = { id: req.params.id };

  // Propriétaire ou admin
  if (req.user.role !== 'admin') {
    where.userId = req.user.id;
  }

  const reservation = await Reservation.findOne({ where, include: inclusions });
  if (!reservation) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  res.json({ reservation });
}

// Validation du panier
async function create(req, res) {
  const { lignes } = req.body;
  const jour = aujourdhui();

  // Contrôle des dates des lignes sans event
  for (let i = 0; i < lignes.length; i++) {
    const { eventId, dateDebut, dateFin } = lignes[i];
    if (eventId) {
      continue;
    }
    if (!dateDebut || !dateFin) {
      return res.status(400).json({ message: `Ligne ${i + 1} : les dates de début et de fin sont obligatoires` });
    }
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
      const { equipmentId, quantite } = lignes[i];
      let { dateDebut, dateFin } = lignes[i];
      let eventId = null;

      // Matériel inexistant ou supprimé
      if (!equipments.find((equipment) => equipment.id === equipmentId)) {
        throw creerErreur(404, `Ligne ${i + 1} : matériel introuvable`);
      }

      // Event de l'utilisateur uniquement
      if (lignes[i].eventId) {
        const event = await Event.findOne({
          where: { id: lignes[i].eventId, organisateurId: req.user.id },
          lock: t.LOCK.UPDATE,
          transaction: t,
        });
        if (!event) {
          throw creerErreur(404, `Ligne ${i + 1} : event introuvable`);
        }
        if (event.statut === 'annule') {
          throw creerErreur(400, `Ligne ${i + 1} : cet event est annulé`);
        }
        if (event.dateDebut <= jour) {
          throw creerErreur(400, `Ligne ${i + 1} : cet event a déjà commencé`);
        }

        // Dates imposées par l'event
        eventId = event.id;
        dateDebut = event.dateDebut;
        dateFin = event.dateFin;
      }

      const disponible = await getDisponible(equipmentId, dateDebut, dateFin, { transaction: t });
      if (quantite > disponible) {
        erreurs.push({ index: i, equipmentId, demande: quantite, disponible });
      } else {
        const reservation = await Reservation.create({
          userId: req.user.id,
          equipmentId,
          eventId,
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

// Annulation d'une réservation
async function cancel(req, res) {
  const where = { id: req.params.id };

  // Propriétaire ou admin
  if (req.user.role !== 'admin') {
    where.userId = req.user.id;
  }

  const reservation = await Reservation.findOne({ where, include: inclusions });
  if (!reservation) {
    return res.status(404).json({ message: 'Réservation introuvable' });
  }
  if (reservation.statut === 'annulee') {
    return res.status(409).json({ message: 'Cette réservation est déjà annulée' });
  }

  // User : seulement avant le début
  const jour = aujourdhui();
  if (req.user.role !== 'admin' && reservation.dateDebut <= jour) {
    return res.status(409).json({ message: 'Une réservation commencée ne peut plus être annulée' });
  }

  // Admin : pas une réservation terminée
  if (req.user.role === 'admin' && reservation.dateFin < jour) {
    return res.status(409).json({ message: 'Une réservation terminée ne peut pas être annulée' });
  }

  await reservation.update({ statut: 'annulee' });
  res.json({ reservation });
}

module.exports = { getAll, getById, create, cancel };
