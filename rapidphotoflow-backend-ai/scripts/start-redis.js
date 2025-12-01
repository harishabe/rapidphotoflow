#!/usr/bin/env node

/**
 * Redis Auto-Starter for Windows
 * Attempts to start Redis or provides instructions if not available
 */

import { spawn } from 'child_process';
import { platform } from 'os';
import net from 'net';

const REDIS_PORT = 6379;
const REDIS_HOST = 'localhost';

/**
 * Check if Redis is already running
 */
async function isRedisRunning() {
  return new Promise((resolve) => {
    const client = new net.Socket();
    
    client.setTimeout(2000);
    
    client.on('connect', () => {
      client.destroy();
      resolve(true);
    });
    
    client.on('timeout', () => {
      client.destroy();
      resolve(false);
    });
    
    client.on('error', () => {
      resolve(false);
    });
    
    client.connect(REDIS_PORT, REDIS_HOST);
  });
}

/**
 * Try to start Redis in WSL2
 */
function startRedisWSL() {
  console.log('🔄 Attempting to start Redis in WSL2...');
  
  const wsl = spawn('wsl', [
    'bash',
    '-c',
    'redis-server --daemonize yes --port 6379 2>/dev/null || echo "Redis not installed"'
  ]);
  
  wsl.stdout.on('data', (data) => {
    console.log(data.toString());
  });
  
  wsl.on('close', async (code) => {
    setTimeout(async () => {
      const running = await isRedisRunning();
      if (running) {
        console.log('✅ Redis started successfully in WSL2!');
      } else {
        showInstructions();
      }
    }, 2000);
  });
  
  wsl.on('error', () => {
    console.log('⚠️ WSL2 not available');
    showInstructions();
  });
}

/**
 * Show setup instructions
 */
function showInstructions() {
  console.log('\n' + '='.repeat(60));
  console.log('⚠️ Redis Not Running');
  console.log('='.repeat(60));
  console.log('\nThe app will work WITHOUT Redis, but features will be limited:');
  console.log('  ❌ No background job queues');
  console.log('  ❌ Slower image classification');
  console.log('  ✅ All other features work normally\n');
  
  console.log('To enable full features, install Redis:');
  console.log('\n📋 Option 1: WSL2 + Redis (Recommended for Windows)');
  console.log('  1. wsl --install');
  console.log('  2. wsl');
  console.log('  3. sudo apt-get update && sudo apt-get install redis-server');
  console.log('  4. redis-server --port 6379');
  
  console.log('\n📋 Option 2: Memurai (Native Windows Redis)');
  console.log('  Download: https://www.memurai.com/get-memurai');
  
  console.log('\n📋 Option 3: Use Docker (if you have Docker Desktop)');
  console.log('  docker run -d -p 6379:6379 redis:alpine');
  
  console.log('\n' + '='.repeat(60) + '\n');
}

/**
 * Main function
 */
async function main() {
  console.log('🔍 Checking Redis status...');
  
  const running = await isRedisRunning();
  
  if (running) {
    console.log('✅ Redis is already running on port 6379');
    process.exit(0);
  }
  
  console.log('⚠️ Redis is not running');
  
  // Try to auto-start on different platforms
  if (platform() === 'win32') {
    // On Windows, try WSL2
    startRedisWSL();
  } else {
    // On Linux/Mac, try starting locally
    console.log('💡 Run: redis-server --port 6379');
    showInstructions();
  }
}

main();

