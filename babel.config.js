module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],
          extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
          alias: {
            '@src': './src',
            '@components': './src/components',
            '@ui': './src/components/ui',
            '@cards': './src/components/cards',
            '@forms': './src/components/forms',
            '@shared': './src/components/shared',
            '@stores': './src/stores',
            '@services': './src/services',
            '@app-types': './src/types',
            '@api': './src/api',
            '@hooks': './src/hooks',
            '@theme': './src/theme',
            '@i18n': './src/i18n',
            '@utils': './src/utils',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
