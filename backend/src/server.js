import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

await connectDB();
const app = createApp();

app.listen(env.PORT, () => {
  console.log(`PlacementAI backend listening on port ${env.PORT} (${env.NODE_ENV})`);
});
