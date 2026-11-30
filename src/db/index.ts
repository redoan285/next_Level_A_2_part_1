import { Pool, type PoolClient } from "pg";
import config from "../config";

export const pool = new Pool({
  connectionString: config.connection_string,
});

export type Queryable = Pool | PoolClient;
