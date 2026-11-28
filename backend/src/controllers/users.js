const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User } = require('../models');

// Profil de l'utilisateur connecté
function getMe(req, res) {
  res.json({ user: req.user });
}

// Modification de son propre profil
async function updateMe(req, res) {
  const { nom, prenom, email, password, ancienPassword } = req.body;

  if (email !== undefined) {
    const existant = await User.findOne({ where: { email, id: { [Op.ne]: req.user.id } } });
    if (existant) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }
  }

  // Changement de mot de passe : vérification de l'ancien
  if (password !== undefined) {
    const userAvecPassword = await User.scope('withPassword').findByPk(req.user.id);
    if (!ancienPassword || !(await bcrypt.compare(ancienPassword, userAvecPassword.password))) {
      return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
    }
  }

  // Seuls ces champs sont modifiables
  const modifications = {};
  if (nom !== undefined) modifications.nom = nom;
  if (prenom !== undefined) modifications.prenom = prenom;
  if (email !== undefined) modifications.email = email;
  if (password !== undefined) modifications.password = password;

  await req.user.update(modifications);

  const user = await User.findByPk(req.user.id);
  res.json({ user });
}

module.exports = { getMe, updateMe };
