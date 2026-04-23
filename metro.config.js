const path = require("path");
const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

const defaultConfig = getDefaultConfig(__dirname);
const srcRoot = path.resolve(__dirname, "src");

module.exports = mergeConfig(defaultConfig, {
  resolver: {
    resolveRequest: (context, moduleName, platform) => {
      if (moduleName.startsWith("@/")) {
        return context.resolveRequest(
          context,
          path.resolve(srcRoot, moduleName.slice(2)),
          platform
        );
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
  watchFolders: [srcRoot],
});