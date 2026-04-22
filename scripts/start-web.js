const net = require("net");
const { spawn } = require("child_process");
const path = require("path");

const host = process.env.WEB_HOST || "127.0.0.1";
const preferredPorts = [10082, 10083, 10084, 10085];

function canListen(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, host);
  });
}

async function findPort() {
  for (const port of preferredPorts) {
    if (await canListen(port)) {
      return port;
    }
  }

  throw new Error(`No free web port found in: ${preferredPorts.join(", ")}`);
}

async function main() {
  const port = process.env.WEB_PORT ? Number(process.env.WEB_PORT) : await findPort();
  const webpackCli = path.resolve(
    __dirname,
    "..",
    "node_modules",
    "webpack-cli",
    "bin",
    "cli.js"
  );
  const args = [webpackCli, "serve", "--config", "webpack.config.js", "--mode", "development", "--host", host];

  console.log(`Starting web on http://${host}:${port}`);

  process.env.PLATFORM = "web";

  const child = spawn(process.execPath, args, {
    stdio: "inherit",
    cwd: path.resolve(__dirname, ".."),
    env: {
      ...process.env,
      WEB_HOST: host,
      WEB_PORT: String(port),
      PLATFORM: "web",
    },
    shell: false,
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });

  child.on("error", (error) => {
    console.error(error.message);
    process.exit(1);
  });
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
