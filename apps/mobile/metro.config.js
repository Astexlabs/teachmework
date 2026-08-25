import { getDefaultConfig } from "expo/metro-config";

const root = path.resolve(__dirname, "../..");

const config = getDefaultConfig(__dirname);

config.watchFolders = [root];
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, "node_modules"),
  path.resolve(root, "node_modules"),
];

module.exports = config;
