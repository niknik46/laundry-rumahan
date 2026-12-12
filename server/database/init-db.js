import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔧 Initializing database...');

// Read and execute schema
const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');

// Split by semicolon and execute each statement
const statements = schema
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0);

(async () => {
  try {
    for (const statement of statements) {
      try {
        await db.exec(statement + ';');
      } catch (error) {
        console.error('Error executing statement:', statement.substring(0, 50));
        console.error(error.message);
      }
    }

    console.log('✅ Database initialized successfully!');

    // Show table counts
    const tables = ['users', 'outlet', 'services', 'customers', 'transactions', 'expenses'];
    console.log('\n📊 Table Status:');
    
    for (const table of tables) {
      try {
        const result = await db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get();
        console.log(`  - ${table}: ${result.count} records`);
      } catch (error) {
        console.log(`  - ${table}: table not found or error`);
      }
    }

    await db.close();
    console.log('\n✨ Done!');
    process.exit(0);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
})();
