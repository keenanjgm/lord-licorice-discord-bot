# lord-licorice-discord-bot

Lord Licorice of Candy Land, echoing your server's most foolish questions.

## Commands

| Command | Who can use it | What it does |
| --- | --- | --- |
| Right-click a message > Apps > **Echo Stupid Question** | Everyone who can post in the channel (15s cooldown) | Quotes the message back with a random insult |
| `/echo message [channel]` | Manage Server | Says anything as Lord Licorice, here or in another channel |

On mobile, long-press the message instead of right-clicking. Echoes never ping anyone.
Change who can use each command in Server Settings > Integrations.

## Setup

Needs Node.js 22.9 or later.

1. Create an app in the [Discord Developer Portal](https://discord.com/developers/applications)
   and copy its token from the **Bot** page. No privileged intents are needed.
2. Under **OAuth2 > URL Generator**, pick the `bot` and `applications.commands` scopes and the
   **View Channels**, **Send Messages**, **Send Messages in Threads** and **Embed Links**
   permissions. Open the URL to invite the bot.
3. Run it:

   ```bash
   npm install
   cp .env.example .env   # then paste the token into .env
   npm start
   ```

Commands register themselves at startup. Lord Licorice's lines are in `src/lines.js`.

Run the tests with `npm test`.
