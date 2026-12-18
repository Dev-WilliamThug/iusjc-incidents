// L'URL de l'API Odoo peut être surchargée à la compilation : API_URL=https://... eas build
// (fichier en JavaScript : eas-cli ne sait pas charger un app.config.ts avec ce Node).

/** @param {import('expo/config').ConfigContext} ctx @returns {import('expo/config').ExpoConfig} */
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    apiUrl: process.env.API_URL ?? config.extra?.apiUrl,
  },
});
