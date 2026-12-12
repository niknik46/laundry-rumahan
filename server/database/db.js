
import { createClient } from '@libsql/client';

const useTurso = Boolean(process.env.TURSO_DATABASE_URL);

if (process.env.NODE_ENV === 'production' && !useTurso) {
  throw new Error('TURSO_DATABASE_URL belum dikonfigurasi di Vercel');
}

const client = useTurso
  ? createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
  })
  : createClient({
    url: `file:${process.env.DATABASE_PATH || './server/database/laundry.db'}`
  });

class Database {
  prepare(sql) {
    return {
      run: async (...params) => {
        const result = await client.execute({
          sql,
          args: params
        });

        return {
          lastInsertRowid: Number(result.lastInsertRowid || 0),
          changes: Number(result.rowsAffected || 0)
        };
      },

      get: async (...params) => {
        const result = await client.execute({
          sql,
          args: params
        });

        return result.rows[0] || undefined;
      },

      all: async (...params) => {
        const result = await client.execute({
          sql,
          args: params
        });

        return result.rows;
      }
    };
  }

  exec(sql) {
    return client.executeMultiple(sql);
  }

  async close() {
    await client.close();
  }
}

const db = new Database();

export default db;
