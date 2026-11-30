import app from "./app";
import config from "./config";
import { pool } from "./db";
import { schemaRepository } from "./db/schema.repository";

const main = async () => {
  const missing = ["DATABASE_URL", "JWT_SECRET"].filter((k) => !process.env[k]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(", ")}`);
  }

  await schemaRepository.initDB();

  const server = app.listen(config.port, () => {
    console.log(`The Express server is running on the port ${config.port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
