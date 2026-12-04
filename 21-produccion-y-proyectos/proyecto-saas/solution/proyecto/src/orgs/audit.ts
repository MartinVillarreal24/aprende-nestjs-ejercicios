import { auditEvents } from '../db/schema.js';
import type { Database } from '../db/database.js';

// A transaction has the same query methods as the database itself.
export type Executor = Pick<Database, 'insert'>;

export function audit(tx: Executor, orgId: number, actorId: number, action: string, detail = '') {
  return tx.insert(auditEvents).values({ orgId, actorId, action, detail });
}
