const { Op } = require('sequelize');
const { Equipment } = require('../models');

// Liste du catalogue
async function getAll(req, res) {
  const { categorie } = req.query;
  const search = (req.query.search || '').trim();
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;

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

  res.json({
    equipments: rows,
    total: count,
    page,
    nbPages: Math.max(1, Math.ceil(count / limit)),
  });
}

// Détail d'un matériel
async function getById(req, res) {
  const equipment = await Equipment.findByPk(req.params.id);
  if (!equipment) {
    return res.status(404).json({ message: 'Matériel introuvable' });
  }
  res.json({ equipment });
}

module.exports = { getAll, getById };
