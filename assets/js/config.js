/*
 * ============================================================
 *  CONFIGURATION DU SITE PARATECH — le seul fichier à modifier
 * ============================================================
 *  Project-On et Pgraphics sont gratuits. La publicité (Google
 *  AdSense) est prévue mais éteinte : voir « ads » plus bas.
 */
window.PARATECH_CONFIG = {
  contact: {
    // Numéro WhatsApp au format international, chiffres seulement
    whatsapp: "243812436993",
    email: "contact@paratechsarl.com",
    phoneDisplay: "+243 812 436 993",
    address: "265 Av. Kabambare, Q. La Voix du Peuple, Lingwala, Kinshasa, RDC",
    facebook: "",
    youtube: "",
    linkedin: ""
  },

  // Liens de téléchargement. Un lien vide ("") affiche « Bientôt ».
  downloads: {
    projecton: "https://github.com/elieNy7/paratech-web/releases/download/project-on-v3.1.2/ProjectOn_3.1.2_Setup.exe",
    pgraphics: "https://github.com/elieNy7/paratech-web/releases/download/pgraphics-v1.12.0/Pgraphics_1.12.0_Setup.exe"
  },

  // Version et poids affichés sur l'accueil, à changer avec le lien ci-dessus.
  versions: {
    projecton: { version: "3.1.2", mo: 267 },
    pgraphics: { version: "1.12.0", mo: 295 }
  },

  /*
   * PUBLICITÉ — Google AdSense
   * 1. Créez un compte sur https://adsense.google.com avec le domaine du site.
   * 2. Collez votre identifiant éditeur dans « client » (ex. "ca-pub-1234567890123456"),
   *    et le même numéro dans le fichier ads.txt à la racine du site.
   * 3. Facultatif : créez des blocs d'annonces et collez leurs numéros dans « slots ».
   *    Sans numéro de bloc, les « annonces automatiques » d'AdSense placent les pubs.
   * Tant que « client » est vide, aucune publicité ni aucun emplacement n'apparaît.
   * Pour voir les emplacements avant l'activation : ajoutez ?ads=apercu à l'adresse.
   */
  ads: {
    client: "",
    slots: {
      home1: "",
      home2: "",
      product: ""
    }
  },

  legal: {
    company: "STE PARADOXE TECHNOLOGIE SARL",
    rccm: "KNG/RCCM/24-A-03192"
  }
};
