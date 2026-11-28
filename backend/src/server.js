// Chargement du .env
require('dotenv').config({ quiet: true });

const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

// Démarrage de l'API
async function demarrer() {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`API TechLAN démarrée sur http://localhost:${PORT}`);
  });
}

demarrer().catch((erreur) => {
  console.error('Impossible de démarrer l\'API :', erreur.message);
  process.exit(1);
});
