const { Op } = require('sequelize');
const { Equipment, Reservation } = require('../models');
const { getDisponible } = require('../services/availability');
const { aujourdhui, nbJours } = require('../utils/dates');
const { creerErreur } = require('../middlewares/errorHandler');

// Période demandée dans l'URL
function lirePeriode(req) {
  const { dateDebut, dateFin } = req.query;
  if (!dateDebut && !dateFin) {
    return null;
  }
  if (!dateDebut || !dateFin) {
    throw creerErreur(400, 'Les dates de début et de fin vont ensemble');
  }
  if (dateDebut < aujourdhui()) {
    throw creerErreur(400, 'La date de début est déjà passée');
  }
  if (dateFin < dateDebut) {
    throw creerErreur(400, 'La date de fin est avant la date de début');
  }
  if (nbJours(dateDebut, dateFin) > 30) {
    throw creerErreur(400, 'La période ne peut pas dépasser 30 jours');
  }
  return { dateDebut, dateFin };
}

// Liste du catalogue
async function getAll(req, res) {
  const { categorie } = req.query;
  const search = (req.query.search || '').trim();
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const periode = lirePeriode(req);

  // Filtres catégorie et recherche par nom
  const where = {};
  if (categorie) {
    where.categorie = categorie;
  }
  if (search) {
    where.nom = { [Op.iLike]: `%${search}%` };
  }

  // Page demandée
  const { count, rows } = await Equipment.findAndCountAll({
    where,
    order: [['nom', 'ASC']],
    limit,
    offset: (page - 1) * limit,
  });

  // Quantité disponible de chaque matériel sur la période
  const equipments = [];
  for (const equipment of rows) {
    const donnees = equipment.toJSON();
    if (periode) {
      donnees.disponible = await getDisponible(equipment.id, periode.dateDebut, periode.dateFin);
    }
    equipments.push(donnees);
  }

  res.json({
    equipments,
    total: count,
    page,
    nbPages: Math.max(1, Math.ceil(count / limit)),
  });
}

// Détail d'un matériel
async function getById(req, res) {
  const periode = lirePeriode(req);
  const equipment = await Equipment.findByPk(req.params.id);
  if (!equipment) {
    return res.status(404).json({ message: 'Matériel introuvable' });
  }

  // Quantité disponible sur la période
  const donnees = equipment.toJSON();
  if (periode) {
    donnees.disponible = await getDisponible(equipment.id, periode.dateDebut, periode.dateFin);
  }
  res.json({ equipment: donnees });
}

// Ajout d'un matériel
async function create(req, res) {
  const { nom, categorie, description, stock, enMaintenance, photo } = req.body;
  const equipment = await Equipment.create({
    nom,
    categorie,
    description,
    stock,
    enMaintenance: enMaintenance || 0,
    photo: photo || null,
  });
  res.status(201).json({ equipment });
}

// Modification d'un matériel
async function update(req, res) {
  const equipment = await Equipment.findByPk(req.params.id);
  if (!equipment) {
    return res.status(404).json({ message: 'Matériel introuvable' });
  }

  // Stock et maintenance exclus : route dédiée
  const { nom, categorie, description, photo } = req.body;
  await equipment.update({ nom, categorie, description, photo: photo || null });
  res.json({ equipment });
}

// Suppression logique d'un matériel
async function remove(req, res) {
  const equipment = await Equipment.findByPk(req.params.id);
  if (!equipment) {
    return res.status(404).json({ message: 'Matériel introuvable' });
  }

  // Refus s'il reste des réservations confirmées à venir
  const nbAVenir = await Reservation.count({
    where: {
      equipmentId: equipment.id,
      statut: 'confirmee',
      dateFin: { [Op.gte]: aujourdhui() },
    },
  });
  if (nbAVenir > 0) {
    return res.status(409).json({ message: 'Ce matériel a encore des réservations à venir' });
  }

  await equipment.destroy();
  res.status(204).end();
}

module.exports = { getAll, getById, create, update, remove };
