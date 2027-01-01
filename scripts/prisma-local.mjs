import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const envPath = path.join(root, ".env");
const schemaPath = path.join(root, "prisma", "schema.prisma");
const localSchemaPath = path.join(root, "prisma", "schema.local.prisma");

let databaseUrl = process.env.DATABASE_URL || "";
if (!databaseUrl && fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("DATABASE_URL=")) {
      databaseUrl = line
        .slice("DATABASE_URL=".length)
        .trim()
        .replace(/^["']|["']$/g, "");
      break;
    }
  }
}

if (databaseUrl.startsWith("file:")) {
  const schema = fs.readFileSync(schemaPath, "utf8");
  const sqliteSchema = schema.replace(
    /provider\s*=\s*"postgresql"/,
    'provider = "sqlite"'
  );
  fs.writeFileSync(localSchemaPath, sqliteSchema, "utf8");
  console.log("[prisma-local] Detected SQLite DATABASE_URL -> syncing dev.db");
  execSync(
    "npx prisma db push --schema=prisma/schema.local.prisma --skip-generate",
    { stdio: "inherit" }
  );
  execSync("npx prisma generate --schema=prisma/schema.local.prisma", {
    stdio: "inherit",
  });
} else {
  execSync("npx prisma generate", { stdio: "inherit" });
}
