// Tells Discord which commands exist and, if given, where the Worker lives.
// Usage: npm run register -- https://lord-licorice.<your-subdomain>.workers.dev
import { commands } from '../src/commands.js';
import { callDiscord } from '../src/discord.js';

const token = process.env.DISCORD_TOKEN;
const url = process.argv[2];

async function call(method, path, body) {
  const response = await callDiscord(token, method, path, body);
  if (!response.ok) {
    console.error(`${method} ${path} failed (${response.status}): ${await response.text()}`);
    process.exit(1);
  }
  return response.json();
}

const app = await call('GET', '/applications/@me');
const definitions = [...commands.values()].map(({ definition }) => definition);
await call('PUT', `/applications/${app.id}/commands`, definitions);
console.log(`Registered ${definitions.length} commands for ${app.name}.`);

if (url) {
  await call('PATCH', '/applications/@me', { interactions_endpoint_url: url });
  console.log(`Discord now sends commands to ${url}`);
}
