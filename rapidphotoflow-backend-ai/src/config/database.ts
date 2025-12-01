import { Sequelize } from 'sequelize';
import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const dbName = process.env.DB_NAME || 'rapidphotoflow-db';
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'root';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '5432');

// Create database if not exists
const createDatabaseIfNotExists = async (): Promise<void> => {
  const client = new Client({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: 'postgres', // Connect to default postgres database
  });

  try {
    await client.connect();
    
    // Check if database exists
    const result = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (result.rows.length === 0) {
      // Create database
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`✅ Database "${dbName}" created`);
    } else {
      console.log(`✅ Database "${dbName}" exists`);
    }
  } catch (error: any) {
    // If database already exists, ignore error
    if (error.code !== '42P04') {
      console.error('❌ Error creating database:', error.message);
    }
  } finally {
    await client.end();
  }
};

// Sequelize instance
const sequelize = new Sequelize({
  dialect: 'postgres',
  host: dbHost,
  port: dbPort,
  database: dbName,
  username: dbUser,
  password: dbPassword,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 20,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: true,
  },
});

// Connect to database (creates if not exists)
export const connectDatabase = async (): Promise<void> => {
  try {
    // First, create database if it doesn't exist
    await createDatabaseIfNotExists();

    // Then connect with Sequelize
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL');

    // Sync models (force: true to recreate tables if schema changed)
    const forceSync = process.env.DB_FORCE_SYNC === 'true';
    await sequelize.sync({ alter: true });
    console.log('✅ Models synchronized');

    // Initialize model associations
    const { initializeModelAssociations } = await import('./model-associations.js');
    initializeModelAssociations();
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
};

export const syncDatabase = async (force: boolean = false): Promise<void> => {
  try {
    await sequelize.sync({ force });
    console.log('✅ Database synchronized');
  } catch (error) {
    console.error('❌ Database sync failed:', error);
    throw error;
  }
};

export { sequelize };
export default sequelize;
