const { Op } = require('sequelize');
const { sequelize, Equipment, Reservation } = require('../models');
const { getDisponible, getPicFutur } = require('../services/availability');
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

// Occupation future d'un matériel
async function getOccupation(req, res) {
  const equipment = await Equipment.findByPk(req.params.id);
  if (!equipment) {
    return res.status(404).json({ message: 'Matériel introuvable' });
  }

  const capacite = equipment.stock - equipment.enMaintenance;
  const picFutur = await getPicFutur(equipment.id);
  res.json({ capacite, picFutur, reductionMax: Math.max(0, capacite - picFutur) });
}

// Ajustement du stock et de la maintenance
async function updateStock(req, res) {
  const { stock, enMaintenance } = req.body;
  if (enMaintenance > stock) {
    return res.status(400).json({ message: 'Le nombre en maintenance ne peut pas dépasser le stock' });
  }

  const t = await sequelize.transaction();
  try {
    // Verrouillage du matériel
    const equipment = await Equipment.findByPk(req.params.id, { lock: t.LOCK.UPDATE, transaction: t });
    if (!equipment) {
      await t.rollback();
      return res.status(404).json({ message: 'Matériel introuvable' });
    }

    // Les exemplaires réservés ne peuvent pas être retirés
    const picFutur = await getPicFutur(equipment.id, { transaction: t });
    if (stock - enMaintenance < picFutur) {
      await t.rollback();
      return res.status(409).json({
        message: `Impossible : ${picFutur} exemplaire(s) sont déjà réservés sur une même journée à venir`,
        picFutur,
      });
    }

    await equipment.update({ stock, enMaintenance }, { transaction: t });
    await t.commit();
    res.json({ equipment });
  } catch (err) {
    await t.rollback();
    throw err;
  }
}

module.exports = { getAll, getById, create, update, remove, getOccupation, updateStock };
