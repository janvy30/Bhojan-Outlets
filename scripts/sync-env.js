const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

const projectRoot = path.resolve(__dirname, "..");
const envPath = path.resolve(projectRoot, ".env.development");
const outputPath = path.resolve(projectRoot, "src", "config", "runtime-env.ts");

let env = {};

if (fs.existsSync(envPath)) {
  env = dotenv.parse(fs.readFileSync(envPath));
}

const keys = [
  "API_URL",
  "EXPO_PUBLIC_API_URL",
  "EXPO_PUBLIC_SEED_ADMIN_EMAIL",
  "EXPO_PUBLIC_SEED_ADMIN_USERNAME",
  "EXPO_PUBLIC_SEED_ADMIN_PHONE",
];

const lines = [
  "export const RUNTIME_ENV = {",
  ...keys.map((key) => {
    const value = env[key];
    return `  ${key}: ${value ? JSON.stringify(value) : "undefined"},`;
  }),
  "} as const;",
  "",
];

fs.writeFileSync(outputPath, lines.join("\n"));

console.log(`Synced runtime env from ${path.basename(envPath)} to src/config/runtime-env.ts`);
