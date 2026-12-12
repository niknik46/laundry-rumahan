import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DATABASE_PATH || join(__dirname, 'laundry.db');

// Promisify sqlite3 untuk async/await
const promisify = (fn) => {
  return function(...args) {
    return new Promise((resolve, reject) => {
      fn.apply(this, [...args, function(err, result) {
        if (err) reject(err);
        else resolve(result);
      }]);
    });
  };
};

class Database {
  constructor(path) {
    this.db = new sqlite3.Database(path, (err) => {
      if (err) {
        console.error('Database connection error:', err);
      } else {
        console.log(`📦 Database connected: ${path}`);
        
        // Enable foreign keys
        this.db.run('PRAGMA foreign_keys = ON');
        this.db.run('PRAGMA journal_mode = WAL');
      }
    });
  }

  prepare(sql) {
    return {
      run: (...params) => {
        return new Promise((resolve, reject) => {
          this.db.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ lastInsertRowid: this.lastID, changes: this.changes });
          });
        });
      },
      get: (...params) => {
        return new Promise((resolve, reject) => {
          this.db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
          });
        });
      },
      all: (...params) => {
        return new Promise((resolve, reject) => {
          this.db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows || []);
          });
        });
      }
    };
  }

  exec(sql) {
    return new Promise((resolve, reject) => {
      this.db.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

const db = new Database(dbPath);

export default db;
