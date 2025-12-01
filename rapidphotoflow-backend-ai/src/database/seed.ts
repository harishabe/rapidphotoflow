import dotenv from 'dotenv';
import { connectDatabase } from '../config/database.js';
import { User } from '../features/users/model/user.model.js';

dotenv.config();

async function seed() {
  try {
    console.log('🌱 Seeding database...\n');

    await connectDatabase();

    // Create admin
    const [admin, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@rapidphotoflow.com' },
      defaults: {
        email: 'admin@rapidphotoflow.com',
        password: 'Admin@123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
      },
    });

    if (adminCreated) {
      console.log('✅ Admin created: admin@rapidphotoflow.com / Admin@123');
    } else {
      console.log('⏭️  Admin exists');
    }

    // Create demo user
    const [user, userCreated] = await User.findOrCreate({
      where: { email: 'user@rapidphotoflow.com' },
      defaults: {
        email: 'user@rapidphotoflow.com',
        password: 'User@123',
        firstName: 'Demo',
        lastName: 'User',
        role: 'user',
      },
    });

    if (userCreated) {
      console.log('✅ User created: user@rapidphotoflow.com / User@123');
    } else {
      console.log('⏭️  User exists');
    }

    console.log('\n✅ Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
