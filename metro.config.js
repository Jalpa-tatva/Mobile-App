const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const obfuscatorPlugin = require('obfuscator-io-metro-plugin');

const jsoMetroPlugin = obfuscatorPlugin(
  {
    compact: true,
    sourceMap: false,
    // Keep false for React Native Reanimated / Worklets runtime stability
    controlFlowFlattening: false,
    deadCodeInjection: false,
    numbersToExpressions: false,
    simplify: true,
    stringArray: true,
    stringArrayShuffle: true,
    stringArrayEncoding: ['base64'],
    splitStrings: false,
    stringArrayThreshold: 0.75,
  },
  {
    runInDev: false,
    logObfuscatedFiles: true,
  },
);

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  ...jsoMetroPlugin,
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
