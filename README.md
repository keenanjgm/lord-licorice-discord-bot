# lord-licorice-discord-bot

Lord Licorice of Candy Land, echoing your server's most foolish questions.

## Commands

| Command | Who can use it | What it does |
| --- | --- | --- |
| Right-click a message > Apps > **Echo Stupid Question** | Everyone who can post in the channel (about 10s cooldown) | Quotes the message back with a random insult |
| `/echo message [channel]` | Manage Server | Says anything as Lord Licorice, here or in another channel |

On mobile, long-press the message instead of right-clicking. Echoes never ping anyone.
Change who can use each command in Server Settings > Integrations.

## How it runs

The bot is a [Cloudflare Worker](https://developers.cloudflare.com/workers/). Discord sends each
command to the Worker's URL, and the Worker replies. Nothing runs in between, so the bot shows as
offline in the member list even though its commands work.

## Setup

Needs Node.js 22.19 or later and a Cloudflare account.

1. Create an app in the [Discord Developer Portal](https://discord.com/developers/applications).
   No privileged intents are needed.
2. Under **OAuth2 > URL Generator**, pick the `bot` and `applications.commands` scopes and the
   **View Channels**, **Send Messages**, **Send Messages in Threads** and **Embed Links**
   permissions. Open the URL to invite the bot.
3. Run `npm install` and `cp .env.example .env`, then fill in the two values in `.env`.
4. Sign in to Cloudflare and deploy. This prints the Worker's URL:

   ```bash
   npx cf auth login
   npm run deploy
   ```

5. Register the commands and point Discord at the Worker:

   ```bash
   npm run register -- https://lord-licorice.<your-subdomain>.workers.dev
   ```

After changing the code, run `npm run deploy` again. Run `npm run register` only when a command's
name, description or options change.

Lord Licorice's lines are in `src/lines.js`. Run the tests with `npm test`.
