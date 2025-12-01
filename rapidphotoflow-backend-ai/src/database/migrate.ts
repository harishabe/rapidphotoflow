import dotenv from 'dotenv';
import { connectDatabase, syncDatabase } from '../config/database.js';

// Import models to register them
import '../features/users/user.model.js';
import '../features/photos/photo.model.js';

dotenv.config();

async function runMigrations() {
  try {
    console.log('🚀 Running migrations...\n');

    await connectDatabase();

    const forceSync = process.argv.includes('--force');
    const alterSync = process.argv.includes('--alter');

    if (forceSync) {
      console.log('⚠️  Force sync - dropping tables...');
      await syncDatabase(true);
    } else if (alterSync) {
      console.log('📝 Alter sync...');
      const { sequelize } = await import('../config/database.js');
      await sequelize.sync({ alter: true });
    } else {
      await syncDatabase(false);
    }

    console.log('\n✅ Migrations complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
