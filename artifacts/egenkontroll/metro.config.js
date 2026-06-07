const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const fs = require("fs");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

function realpathOf(name) {
  const symlinkPath = path.resolve(projectRoot, "node_modules", name);
  try {
    return fs.realpathSync(symlinkPath);
  } catch {
    return null;
  }
}

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

config.resolver.unstable_enableSymlinks = true;

const realExpoPrint = realpathOf("expo-print");
const realExpoSharing = realpathOf("expo-sharing");

config.resolver.extraNodeModules = {
  ...(realExpoPrint ? { "expo-print": realExpoPrint } : {}),
  ...(realExpoSharing ? { "expo-sharing": realExpoSharing } : {}),
};

module.exports = config;
