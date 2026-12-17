import type { ConfigContext, ExpoConfig } from 'expo/config';

// L'URL de l'API Odoo peut être surchargée à la compilation : API_URL=https://... eas build
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  extra: {
    ...config.extra,
    apiUrl: process.env.API_URL ?? config.extra?.apiUrl,
  },
});
