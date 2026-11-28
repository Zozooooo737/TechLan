const { validationResult } = require('express-validator');

// Arrêt de la requête si les données sont invalides
function validate(req, res, next) {
  const resultat = validationResult(req);
  if (!resultat.isEmpty()) {
    return res.status(400).json({
      message: 'Données invalides',
      erreurs: resultat.array().map((erreur) => ({ champ: erreur.path, message: erreur.msg })),
    });
  }
  next();
}

module.exports = validate;
