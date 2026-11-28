require('dotenv').config({ quiet: true });

const { sequelize, User, Equipment, Event, Reservation } = require('./models');
const { aujourdhui, ajouterJours } = require('./utils/dates');

// Date dans N jours
function dansJours(nombre) {
  return ajouterJours(aujourdhui(), nombre);
}

async function seed() {
  // Réinitialisation de la base
  await sequelize.sync({ force: true });

  // Comptes de démo
  await User.create({
    nom: 'Admin',
    prenom: 'TechLAN',
    email: 'admin@techlan.fr',
    password: 'Admin1234',
    role: 'admin',
  });
  const lea = await User.create({
    nom: 'Dupont',
    prenom: 'Léa',
    email: 'lea.dupont@mail.com',
    password: 'User1234',
  });
  const tom = await User.create({
    nom: 'Martin',
    prenom: 'Tom',
    email: 'tom.martin@mail.com',
    password: 'User1234',
  });

  // Matériels du catalogue
  const [pcGamer, pcFixe, sourisFilaire, sourisSansFil, clavier, casque, ecran, ps5, switchReseau, routeur] = await Equipment.bulkCreate([
    { nom: 'PC Gamer RTX 4070', categorie: 'pc', description: 'PC portable gaming, 16 Go de RAM, RTX 4070, écran 165 Hz.', stock: 5 },
    { nom: 'PC fixe Ryzen 7', categorie: 'pc', description: 'Tour gaming Ryzen 7, 32 Go de RAM, RTX 4060, livrée sans écran.', stock: 3, enMaintenance: 1 },
    { nom: 'Souris gaming filaire', categorie: 'souris', description: 'Souris filaire 16 000 DPI, 6 boutons programmables.', stock: 15 },
    { nom: 'Souris sans fil', categorie: 'souris', description: 'Souris sans fil légère, autonomie 70 heures.', stock: 10 },
    { nom: 'Clavier mécanique', categorie: 'clavier', description: 'Clavier mécanique AZERTY, switchs rouges, rétroéclairage RGB.', stock: 10, enMaintenance: 1 },
    { nom: 'Casque gaming 7.1', categorie: 'casque', description: 'Casque filaire son surround 7.1 avec micro antibruit.', stock: 8 },
    { nom: 'Écran 27 pouces 144 Hz', categorie: 'ecran', description: 'Écran IPS 27 pouces, 1440p, 144 Hz, HDMI et DisplayPort.', stock: 6 },
    { nom: 'Console PS5', categorie: 'console', description: 'Console PS5 avec deux manettes sans fil.', stock: 2 },
    { nom: 'Switch réseau 24 ports', categorie: 'reseau', description: 'Switch Gigabit 24 ports pour LAN party.', stock: 4 },
    { nom: 'Routeur Wi-Fi 6', categorie: 'reseau', description: 'Routeur Wi-Fi 6 double bande, 4 ports Ethernet.', stock: 3 },
  ], { validate: true });

  // Event de démo
  const lanParty = await Event.create({
    nom: 'LAN Party Hiver',
    description: 'Tournoi CS2 et CTF débutant.',
    dateDebut: dansJours(7),
    dateFin: dansJours(8),
    lieu: 'Campus ESILV',
    nbParticipants: 12,
    organisateurId: lea.id,
  });

  await Reservation.bulkCreate([
    // Exemple de la règle 5.2
    { userId: tom.id, equipmentId: pcGamer.id, quantite: 3, dateDebut: dansJours(3), dateFin: dansJours(4) },
    // Réservations liées à l'event
    { userId: lea.id, equipmentId: pcGamer.id, eventId: lanParty.id, quantite: 3, dateDebut: lanParty.dateDebut, dateFin: lanParty.dateFin },
    { userId: lea.id, equipmentId: casque.id, eventId: lanParty.id, quantite: 4, dateDebut: lanParty.dateDebut, dateFin: lanParty.dateFin },
    { userId: lea.id, equipmentId: switchReseau.id, eventId: lanParty.id, quantite: 1, dateDebut: lanParty.dateDebut, dateFin: lanParty.dateFin },
    { userId: lea.id, equipmentId: sourisSansFil.id, eventId: lanParty.id, quantite: 5, dateDebut: lanParty.dateDebut, dateFin: lanParty.dateFin },
    // Réservations sans event
    { userId: tom.id, equipmentId: sourisFilaire.id, quantite: 2, dateDebut: dansJours(1), dateFin: dansJours(2) },
    { userId: tom.id, equipmentId: routeur.id, quantite: 1, dateDebut: dansJours(10), dateFin: dansJours(12) },
    { userId: tom.id, equipmentId: ecran.id, quantite: 1, dateDebut: dansJours(5), dateFin: dansJours(6), statut: 'annulee' },
    { userId: lea.id, equipmentId: clavier.id, quantite: 1, dateDebut: dansJours(-1), dateFin: dansJours(1) },
    { userId: tom.id, equipmentId: ps5.id, quantite: 1, dateDebut: dansJours(-10), dateFin: dansJours(-8) },
    // Exemple de la règle 5.4
    { userId: lea.id, equipmentId: pcFixe.id, quantite: 2, dateDebut: dansJours(14), dateFin: dansJours(20) },
  ], { validate: true });

  const nbUsers = await User.count();
  const nbEquipments = await Equipment.count();
  const nbEvents = await Event.count();
  const nbReservations = await Reservation.count();
  console.log(`Base réinitialisée : ${nbUsers} utilisateurs, ${nbEquipments} matériels, ${nbEvents} event, ${nbReservations} réservations.`);
}

// Lancement du seed
seed()
  .catch((erreur) => {
    console.error('Échec du seed :', erreur.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
