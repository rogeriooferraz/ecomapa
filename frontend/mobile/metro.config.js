// Permite ao Expo incluir a base comum na raiz do repositório.
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.watchFolders = [
  ...config.watchFolders,
  path.resolve(__dirname, "../.."),
];

module.exports = config;
