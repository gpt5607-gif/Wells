// PGlite (Postgres in WebAssembly) as the database for `npm run dev` and tests.
import { PGlite } from '@electric-sql/pglite';

export async function localDriver(dir) {
  const db = await PGlite.create(dir);
  return {
    query: (s, p) => db.query(s, p),
    tx: (fn) => db.transaction((t) => fn({ query: (s, p) => t.query(s, p), exec: (s) => t.exec(s) })),
    close: () => db.close()
  };
}
