import { db } from "../server/db.ts";

/** How to count each limit of your own in product.config.ts. Only open cases count. "members" and "storageMb" are counted in src/server. */
export const counters: Record<string, (workspaceId: string) => number> = {
  "open cases": (id) => (db().prepare("select count(*) n from client_case where workspace_id = ? and closed = 0").get(id) as { n: number }).n,
};
