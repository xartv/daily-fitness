import fp from "fastify-plugin";
import { createClient } from "../prisma/db";

export default fp(
  async (app) => {
    const db = createClient();

    app.decorate("db", db);

    app.addHook("onClose", async () => {
      await db.close();
      app.log.info("Database connection closed");
    });
  },
  { name: "prisma" },
);

declare module "fastify" {
  interface FastifyInstance {
    db: ReturnType<typeof createClient>;
  }
}
