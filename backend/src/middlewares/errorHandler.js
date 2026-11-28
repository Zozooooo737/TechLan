// Création d'une erreur HTTP
function creerErreur(status, message) {
  const erreur = new Error(message);
  erreur.status = status;
  return erreur;
}

// Route inconnue
function routeInconnue(req, res) {
  res.status(404).json({ message: 'Route introuvable' });
}

// Gestion centrale des erreurs
function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON invalide' });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      message: 'Données invalides',
      erreurs: err.errors.map((erreur) => ({ champ: erreur.path, message: erreur.message })),
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Cette valeur est déjà utilisée' });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ message: 'Opération impossible : des données y sont liées' });
  }

  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  // Erreur inattendue : détail dans le terminal uniquement
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}

module.exports = { creerErreur, routeInconnue, errorHandler };
