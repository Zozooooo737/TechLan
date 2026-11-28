const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Création du token JWT
function creerToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

// Inscription
async function register(req, res) {
  const { nom, prenom, email, password } = req.body;

  const existant = await User.findOne({ where: { email } });
  if (existant) {
    return res.status(409).json({ message: 'Cet email est déjà utilisé' });
  }

  // Création sans rôle : toujours user
  const nouveau = await User.create({ nom, prenom, email, password });

  const user = await User.findByPk(nouveau.id);
  res.status(201).json({ token: creerToken(user), user });
}

// Connexion
async function login(req, res) {
  const { email, password } = req.body;

  // Même message si l'email ou le mot de passe est faux
  const userAvecPassword = await User.scope('withPassword').findOne({ where: { email } });
  if (!userAvecPassword || !(await bcrypt.compare(password, userAvecPassword.password))) {
    return res.status(401).json({ message: 'Identifiants invalides' });
  }

  const user = await User.findByPk(userAvecPassword.id);
  res.json({ token: creerToken(user), user });
}

// Utilisateur connecté
function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
