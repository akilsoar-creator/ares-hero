// Standalone Ares Hero 1v1 WebSocket Server (Render / Railway / Fly.io / VPS / PC)
// Run locally: node server.js
const fs = require('fs');
const path = require('path');
const localCore = path.join(__dirname, 'wsServer.cjs');
const { createAresOnlineServer } = require(fs.existsSync(localCore) ? './wsServer.cjs' : '../electron/wsServer.cjs');

const PORT = Number(process.env.PORT) || 8787;
const srv = createAresOnlineServer();

srv
  .start(PORT, '0.0.0.0')
  .then((info) => {
    console.log(`Ares Hero Online 1v1 Server listening on port ${info.port}`);
    console.log(`  Local: ${info.localUrl}`);
    info.lanUrls.forEach((u) => console.log(`  LAN:   ${u}`));
  })
  .catch((err) => {
    console.error('Failed to start Ares Hero Online Server:', err);
    process.exit(1);
  });
