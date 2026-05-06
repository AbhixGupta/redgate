// Load .env file in development only
if (process.env.NODE_ENV !== 'production') {
  await import('dotenv/config');
}

import { buildApp } from './app.js';

const PORT = parseInt(process.env.API_PORT || '3001', 10);
const HOST = process.env.API_HOST || '0.0.0.0';

async function start() {
  try {
    const app = await buildApp();

    await app.listen({ port: PORT, host: HOST });

    console.log('');
    console.log('🚀 RedGate Session Tracker API v2.0');
    console.log('═══════════════════════════════════════');
    console.log(`✓ Server running at http://${HOST}:${PORT}`);
    console.log(`✓ Health check: http://${HOST}:${PORT}/health`);
    console.log(`✓ API endpoint: http://${HOST}:${PORT}/api`);
    console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('═══════════════════════════════════════');
    console.log('');

    // Graceful shutdown
    const signals = ['SIGINT', 'SIGTERM'] as const;
    signals.forEach((signal) => {
      process.on(signal, async () => {
        console.log(`\n${signal} received, shutting down gracefully...`);
        await app.close();
        process.exit(0);
      });
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
