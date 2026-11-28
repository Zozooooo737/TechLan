const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Vérification du token et chargement de l'utilisateur
async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Connexion requise' });
  }

  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch (erreur) {
    return res.status(401).json({ message: 'Session invalide ou expirée' });
  }

  // Utilisateur relu en base à chaque requête
  const user = await User.findByPk(payload.id);
  if (!user) {
    return res.status(401).json({ message: 'Session invalide ou expirée' });
  }

  req.user = user;
  next();
}

// Accès réservé à un rôle
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Accès refusé' });
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
