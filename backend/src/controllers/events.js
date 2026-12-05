const { sequelize, Event, Reservation, Equipment, User } = require('../models');
const { aujourdhui } = require('../utils/dates');

function filtreProprietaire(req, id) {
  if (req.user.role === 'admin') {
    return { id };
  }
  return { id, organisateurId: req.user.id };
}

async function listerEvents(req, res) {
  const voirTous = req.query.all === 'true';

  if (voirTous && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès refusé' });
  }

  const where = voirTous ? {} : { organisateurId: req.user.id };
  const events = await Event.findAll({
    where,
    include: [{ model: User, as: 'organisateur', attributes: ['id', 'nom', 'prenom', 'email'] }],
    order: [['dateDebut', 'DESC'], ['id', 'DESC']],
  });

  res.json({ events });
}

async function getEvent(req, res) {
  const event = await Event.findOne({
    where: filtreProprietaire(req, req.params.id),
    include: [{ model: User, as: 'organisateur', attributes: ['id', 'nom', 'prenom', 'email'] }],
  });

  if (!event) {
    return res.status(404).json({ message: 'Event introuvable' });
  }

  res.json({ event });
}

async function listerReservationsEvent(req, res) {
  const event = await Event.findOne({
    where: filtreProprietaire(req, req.params.id),
  });

  if (!event) {
    return res.status(404).json({ message: 'Event introuvable' });
  }

  const reservations = await Reservation.findAll({
    where: { eventId: event.id },
    include: [
      { model: Equipment, attributes: ['id', 'nom', 'categorie'] },
      { model: User, attributes: ['id', 'nom', 'prenom', 'email'] },
    ],
    order: [['id', 'ASC']],
  });

  res.json({ reservations });
}

async function creerEvent(req, res) {
  const { nom, description, dateDebut, dateFin, lieu, nbParticipants } = req.body;

  if (dateDebut < aujourdhui()) {
    return res.status(400).json({ message: 'La date de début ne peut pas être dans le passé' });
  }

  const event = await Event.create({
    nom,
    description: description ?? null,
    dateDebut,
    dateFin,
    lieu: lieu ?? null,
    nbParticipants: nbParticipants ?? null,
    organisateurId: req.user.id,
  });

  res.status(201).json({ event });
}

async function modifierEvent(req, res) {
  const event = await Event.findOne({
    where: filtreProprietaire(req, req.params.id),
  });

  if (!event) {
    return res.status(404).json({ message: 'Event introuvable' });
  }

  if (event.statut === 'annule') {
    return res.status(409).json({ message: 'Impossible de modifier un event annulé' });
  }

  const { nom, description, dateDebut, dateFin, lieu, nbParticipants } = req.body;
  const datesModifiees =
    (dateDebut !== undefined && dateDebut !== event.dateDebut) ||
    (dateFin !== undefined && dateFin !== event.dateFin);

  if (datesModifiees) {
    const nbConfirmees = await Reservation.count({
      where: { eventId: event.id, statut: 'confirmee' },
    });

    if (nbConfirmees > 0) {
      return res.status(409).json({
        message: 'Impossible de modifier les dates : des réservations confirmées sont liées à cet event',
      });
    }

    const nouvelleDateDebut = dateDebut ?? event.dateDebut;
    if (nouvelleDateDebut < aujourdhui()) {
      return res.status(400).json({ message: 'La date de début ne peut pas être dans le passé' });
    }
  }

  const modifications = {};
  if (nom !== undefined) modifications.nom = nom;
  if (description !== undefined) modifications.description = description;
  if (dateDebut !== undefined) modifications.dateDebut = dateDebut;
  if (dateFin !== undefined) modifications.dateFin = dateFin;
  if (lieu !== undefined) modifications.lieu = lieu;
  if (nbParticipants !== undefined) modifications.nbParticipants = nbParticipants;

  await event.update(modifications);

  res.json({ event });
}

async function annulerEvent(req, res) {
  const event = await Event.findOne({
    where: filtreProprietaire(req, req.params.id),
  });

  if (!event) {
    return res.status(404).json({ message: 'Event introuvable' });
  }

  if (event.statut === 'annule') {
    return res.status(409).json({ message: 'Cet event est déjà annulé' });
  }

  if (event.statutCalcule === 'termine') {
    return res.status(409).json({ message: 'Impossible d\'annuler un event terminé' });
  }

  await sequelize.transaction(async (transaction) => {
    await event.update({ statut: 'annule' }, { transaction });
    await Reservation.update(
      { statut: 'annulee' },
      { where: { eventId: event.id, statut: 'confirmee' }, transaction }
    );
  });

  res.json({ event });
}

async function supprimerEvent(req, res) {
  const event = await Event.findOne({
    where: filtreProprietaire(req, req.params.id),
  });

  if (!event) {
    return res.status(404).json({ message: 'Event introuvable' });
  }

  const nbReservations = await Reservation.count({
    where: { eventId: event.id },
  });

  if (nbReservations > 0) {
    return res.status(409).json({ message: 'Impossible de supprimer cet event : des réservations y sont liées' });
  }

  await event.destroy();
  res.status(204).send();
}

module.exports = {
  listerEvents,
  getEvent,
  listerReservationsEvent,
  creerEvent,
  modifierEvent,
  annulerEvent,
  supprimerEvent,
};