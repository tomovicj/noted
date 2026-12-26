const DEFAULT_PORT = 3000;

function readPort(): number {
  const rawPort = process.env.PORT?.trim();
  if (!rawPort) {
    console.warn(`No PORT in env. Using default port: ${DEFAULT_PORT}`);
    return DEFAULT_PORT;
  }

  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be an integer from 1 to 65535. Received: ${rawPort}`);
  }

  return port;
}

function readJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set in env and be at least 32 characters long.");
  }
  return secret;
}

const config = {
  port: readPort(),
  jwtSecret: readJwtSecret(),
};

export default config;