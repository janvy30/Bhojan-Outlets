const http = require("http");
const { spawn } = require("child_process");
const net = require("net");
const path = require("path");

const IS_WINDOWS = process.platform === "win32";
const NPX_CMD = IS_WINDOWS ? "npx.cmd" : "npx";
const WINDOWS_NPX_PATH = process.env.NPX_CMD_PATH || path.join(process.env.ProgramFiles || "C:\\Program Files", "nodejs", "npx.cmd");
const ADB_CMD = IS_WINDOWS ? "adb.exe" : "adb";
const METRO_STATUS = "packager-status:running";
const DEFAULT_PORT = Number(process.env.RN_METRO_PORT || 8081);
const DEFAULT_API_PORT = Number(process.env.API_REVERSE_PORT || 5000);

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: options.stdio || "pipe",
      shell: false,
      ...options,
    });

    let stdout = "";
    let stderr = "";

    if (child.stdout) {
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });
    }

    if (child.stderr) {
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });
    }

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }

      reject(
        new Error(
          `${command} ${args.join(" ")} failed with exit code ${code}\n${stderr || stdout}`.trim()
        )
      );
    });
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isPortOpen(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();

    socket.setTimeout(1000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });

    socket.connect(port, "127.0.0.1");
  });
}

function getMetroStatus(port) {
  return new Promise((resolve) => {
    const request = http.get(
      {
        host: "127.0.0.1",
        port,
        path: "/status",
        timeout: 1500,
      },
      (response) => {
        let data = "";

        response.on("data", (chunk) => {
          data += chunk.toString();
        });

        response.on("end", () => {
          resolve(data.trim() === METRO_STATUS);
        });
      }
    );

    request.on("error", () => resolve(false));
    request.on("timeout", () => {
      request.destroy();
      resolve(false);
    });
  });
}

async function findMetroPort(startPort) {
  for (let port = startPort; port < startPort + 20; port += 1) {
    const inUse = await isPortOpen(port);

    if (!inUse) {
      return { port, metroRunning: false };
    }

    if (await getMetroStatus(port)) {
      return { port, metroRunning: true };
    }
  }

  throw new Error("Could not find a usable Metro port between 8081 and 8100.");
}

function startMetroDetached(port) {
  if (IS_WINDOWS) {
    const command =
      `Start-Process -FilePath 'cmd.exe' ` +
      `-ArgumentList '/c ""${WINDOWS_NPX_PATH}" react-native start --port ${port}"' ` +
      `-WorkingDirectory '${process.cwd()}' -WindowStyle Hidden`;

    const child = spawn("powershell.exe", ["-NoProfile", "-Command", command], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });

    child.unref();
    return;
  }

  const child = spawn(NPX_CMD, ["react-native", "start", "--port", String(port)], {
    detached: true,
    stdio: "ignore",
    shell: false,
  });

  child.unref();
}

async function waitForMetro(port) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (await getMetroStatus(port)) {
      return;
    }

    await sleep(1000);
  }

  throw new Error(`Metro did not become ready on port ${port}.`);
}

async function getConnectedDevices() {
  const { stdout } = await run(ADB_CMD, ["devices"]);

  return stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("List of devices attached"))
    .map((line) => line.split(/\s+/))
    .filter((parts) => parts[1] === "device")
    .map((parts) => parts[0]);
}

async function reversePortForDevices(port) {
  const devices = await getConnectedDevices();

  if (devices.length === 0) {
    throw new Error("No Android device detected by adb. Connect your phone with USB debugging enabled and try again.");
  }

  for (const device of devices) {
    await run(ADB_CMD, ["-s", device, "reverse", `tcp:${port}`, `tcp:${port}`]);
  }
}

async function reversePortsForDevices(ports) {
  const uniquePorts = [...new Set(ports.filter(Boolean).map(Number))];
  for (const port of uniquePorts) {
    console.log(`Applying adb reverse for port ${port}...`);
    await reversePortForDevices(port);
  }
}

async function main() {
  const { port, metroRunning } = await findMetroPort(DEFAULT_PORT);

  if (metroRunning) {
    console.log(`Using existing Metro server on port ${port}.`);
  } else {
    console.log(`Starting Metro on port ${port}...`);
    startMetroDetached(port);
    await waitForMetro(port);
  }

  await reversePortsForDevices([port, DEFAULT_API_PORT]);

  console.log(`Launching Android app with Metro port ${port}...`);
  const runArgs = [
    "react-native",
    "run-android",
    "--active-arch-only",
    "--port",
    String(port),
    "--no-packager",
  ];
  const child = IS_WINDOWS
    ? spawn("cmd.exe", ["/c", NPX_CMD, ...runArgs], { stdio: "inherit" })
    : spawn(NPX_CMD, runArgs, { stdio: "inherit", shell: false });

  child.on("close", (code) => {
    process.exit(code || 0);
  });
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
