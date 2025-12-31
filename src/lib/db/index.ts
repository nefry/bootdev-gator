import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { reset } from "drizzle-seed";

import * as schema from "./schema";
import { readConfig } from "../../config";

const config = readConfig();
const conn = postgres(config.dbUrl);

export const db = drizzle(conn, { schema });

export async function resetDB(): Promise<void> {
    await reset(db, schema);
}