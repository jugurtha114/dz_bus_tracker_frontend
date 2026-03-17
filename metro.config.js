const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Path alias resolution (mirrors tsconfig.json paths)
const srcDir = path.resolve(__dirname, 'src');
config.resolver.alias = {
  '@src': srcDir,
  '@components': path.resolve(srcDir, 'components'),
  '@ui': path.resolve(srcDir, 'components/ui'),
  '@cards': path.resolve(srcDir, 'components/cards'),
  '@forms': path.resolve(srcDir, 'components/forms'),
  '@shared': path.resolve(srcDir, 'components/shared'),
  '@stores': path.resolve(srcDir, 'stores'),
  '@services': path.resolve(srcDir, 'services'),
  '@app-types': path.resolve(srcDir, 'types'),
  '@api': path.resolve(srcDir, 'api'),
  '@hooks': path.resolve(srcDir, 'hooks'),
  '@theme': path.resolve(srcDir, 'theme'),
  '@i18n': path.resolve(srcDir, 'i18n'),
  '@utils': path.resolve(srcDir, 'utils'),
};

// Web-safe mocks for native-only packages
const webMocks = {
  'react-native-maps': path.resolve(__dirname, 'src/mocks/react-native-maps.web.js'),
  '@gorhom/bottom-sheet': path.resolve(__dirname, 'src/mocks/bottom-sheet.web.js'),
  '@shopify/flash-list': path.resolve(__dirname, 'src/mocks/flash-list.web.js'),
};

const originalResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && webMocks[moduleName]) {
    return { filePath: webMocks[moduleName], type: 'sourceFile' };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css' });
