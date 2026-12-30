/* ------------------------------------------------------------------
   LES INFOS DE TOMETTE
   C'est le seul fichier à modifier pour mettre le site à jour.

   - Tout est inventé pour l'instant : adresse, téléphone, e-mail,
     horaires, plats et prix. À remplacer par les vôtres.
   - Photos : illustrations Unsplash. Pour mettre les vôtres, posez
     l'image à côté de ce fichier et écrivez par exemple
     photo: 'cote-de-boeuf.jpg'.
------------------------------------------------------------------- */

const PHOTO = 'https://images.unsplash.com/photo-';

window.INFOS = {
  telephone: '04 65 71 19 30',            // numéro d'exemple
  email: 'bonjour@tomette.example',       // reçoit les demandes de réservation
  adresse: ['1 rue de l’Exemple', '69001 Lyon'],
  couvertsMax: 8,                         // au-delà, le site invite à téléphoner

  // [] = fermé. Les heures proposées à la réservation en découlent :
  // une toutes les 30 minutes, la dernière 30 minutes avant la fin du service.
  horaires: [
    { jour: 'Lundi',    services: [] },
    { jour: 'Mardi',    services: [['12:00', '14:00'], ['19:00', '22:30']] },
    { jour: 'Mercredi', services: [['12:00', '14:00'], ['19:00', '22:30']] },
    { jour: 'Jeudi',    services: [['12:00', '14:00'], ['19:00', '22:30']] },
    { jour: 'Vendredi', services: [['12:00', '14:00'], ['19:00', '22:30']] },
    { jour: 'Samedi',   services: [['12:00', '14:00'], ['19:00', '22:30']] },
    { jour: 'Dimanche', services: [] },
  ],

  carte: {
    'À partager': [
      { nom: 'Pain au levain', texte: 'Cuit le matin, beurre fumé', prix: '6 €', photo: PHOTO + '1714735655425-3ba510c2f8f7' },
      { nom: 'Oignons brûlés', texte: 'Grillés entiers, vinaigrette noisette', prix: '9 €', photo: PHOTO + '1604925486821-5fcfb915985c' },
      { nom: 'Courge au thym', texte: 'Amandes effilées, huile d’olive', prix: '11 €', photo: PHOTO + '1603208127327-4ec6a65095b1' },
      { nom: 'Racines rôties', texte: 'Carottes, panais, betterave', prix: '10 €', photo: PHOTO + '1552958837-114170ad6370' },
    ],
    'Au feu': [
      { nom: 'Chou-fleur entier', texte: 'Rôti deux heures, sauce au poivron', prix: '19 €', photo: PHOTO + '1622619314592-51c47342dc74' },
      { nom: 'Poulpe grillé', texte: 'Épeautre, tomates rôties, roquette', prix: '26 €', photo: PHOTO + '1797396101826-6eb67adf73fb' },
      { nom: 'Poisson du jour', texte: 'Poireaux, sauce au beurre', prix: '24 €', photo: PHOTO + '1794867884841-6bb1429fdb29' },
      { nom: 'Côte de bœuf', texte: 'Pour deux, saisie sur la braise', prix: '78 €', photo: PHOTO + '1633862033814-180f66b0bf76' },
    ],
    'Douceurs': [
      { nom: 'Cheesecake brûlé', texte: 'Noir dessus, coulant dedans', prix: '10 €', photo: PHOTO + '1638519651608-412009302a02' },
      { nom: 'Tarte Tatin', texte: 'Glace à la vanille', prix: '10 €', photo: PHOTO + '1797397170930-8812ca1adcc7' },
      { nom: 'Poire aux épices', texte: 'Pochée, son sirop réduit', prix: '9 €', photo: PHOTO + '1541950747932-b59b50dcc0d5' },
      { nom: 'Mousse au chocolat', texte: 'Copeaux de chocolat noir', prix: '9 €', photo: PHOTO + '1574473322501-1e5e28104f27' },
    ],
  },

  salle: [
    { nom: 'Le comptoir', texte: 'Huit tabourets, sans réservation', photo: PHOTO + '1790689893646-ce7b54d6d9b4' },
    { nom: 'Le passe', texte: 'Les assiettes partent d’ici', photo: PHOTO + '1577219492769-b63a779fac28' },
    { nom: 'La grande salle', texte: 'Le mur en briques, le soleil de cinq heures', photo: PHOTO + '1461365570812-b7d5ebe71766' },
    { nom: 'La banquette', texte: 'Le coin calme, près de la porte', photo: PHOTO + '1777383503766-b1c5252b9f7f' },
    { nom: 'La fenêtre', texte: 'Deux tables, à demander', photo: PHOTO + '1774683272173-4f72fd508739' },
  ],
};
