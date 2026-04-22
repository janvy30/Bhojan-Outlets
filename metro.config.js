const fs = require("fs");
const path = require("path");
const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");
const { resolve } = require("metro-resolver");

const config = getDefaultConfig(__dirname);
if (config.server && "tls" in config.server) {
  delete config.server.tls;
}

const extensions = [".ts", ".tsx", ".js", ".jsx", ".json"];

function resolveSourceFile(basePath) {
  for (const extension of extensions) {
    const candidate = `${basePath}${extension}`;
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  for (const extension of extensions) {
    const candidate = path.join(basePath, `index${extension}`);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

module.exports = mergeConfig(config, {
  resolver: {
    resolveRequest(context, moduleName, platform) {
      if (moduleName.startsWith("@/")) {
        const mappedPath = resolveSourceFile(
          path.resolve(__dirname, "src", moduleName.slice(2))
        );

        if (mappedPath) {
          return {
            type: "sourceFile",
            filePath: mappedPath,
          };
        }
      }

      return resolve(context, moduleName, platform);
    },
  },
});
