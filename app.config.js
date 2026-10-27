const baseConfig = require('./app.json');

module.exports = ({ config }) => {
  const isProd = process.env.EXPO_PUBLIC_APP_ENV === 'production';

  return {
    ...config,
    ...baseConfig.expo,
    android: {
      ...baseConfig.expo.android,
      // Desabilita HTTP para produção (Play Store requer HTTPS)
      usesCleartextTraffic: !isProd,
    },
  };
};
