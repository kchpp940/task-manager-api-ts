import dotenv from 'dotenv';
import { buildApp } from './app/index.js';
import { connectServices, setupGracefulShutdown } from './bootstrap/index.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

(async () => {
  const app = buildApp();
  await connectServices();

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Health: http://localhost:${PORT}/health`);
  });

  setupGracefulShutdown(server);
})();
