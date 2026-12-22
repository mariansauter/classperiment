import { defineConfig } from "drizzle-kit"

// DATABASE_URL comes from the environment (deploy.sh sources .env.production
// on the server; locally export it before running drizzle-kit migrate).
export default defineConfig({
    schema: "./src/lib/server/schema.ts",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: {
        url: process.env.DATABASE_URL ?? "postgres://localhost:5432/cogclass"
    }
})
