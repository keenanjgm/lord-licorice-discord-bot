# lord-licorice-discord-bot

Lord Licorice of Candy Land, echoing your server's most foolish questions.

## Commands

| Command | Who can use it | What it does |
| --- | --- | --- |
| Right-click a message > Apps > **Echo Stupid Question** | Everyone who can post in the channel (about 10s cooldown) | Quotes the message back with a random insult |
| `/echo message [channel]` | Manage Server | Says anything as Lord Licorice, here or in another channel |
| `/embed [channel]` | Manage Server | Posts a longer message in a licorice-red box |
| `/fest prompt` | Everyone | Explains a Candy Fest reading prompt. Everyone sees it if a mod (Manage Messages or Manage Server) uses it, otherwise only the person asking does |

On mobile, long-press the message instead of right-clicking. Echoes never ping anyone.
`/embed` opens a popup with room for an optional title and up to 4000 characters.
Change who can use each command in Server Settings > Integrations.

## Answers in chat

He also answers direct questions about the challenge without a command:

- **Reading tracker:** "how do I use the reading tracker?", "can someone explain the reading tracker?"
- **Candy Fest prompts:** "what counts as a winter sport?", "does this count for the snow prompt?"

He is deliberately cautious, so that he does not interrupt conversations about books.
`test/ordinary-chat.txt` lists messages he must ignore: if he butts in somewhere, add the message
there and adjust the patterns. He answers at most once every 5 minutes per channel, and gives the
same Candy Fest answer at most every 30 minutes there. The limits are in `src/chat.js`, the steps in
`src/reading-tracker.js` and the prompts in `src/candy-fest.js`.

## How it runs

The bot is a [Cloudflare Worker](https://developers.cloudflare.com/workers/). Discord sends each
command to the Worker's URL, and the Worker replies. To hear ordinary chat, one Durable Object
(`src/gateway.js`) keeps a live connection to Discord, which also shows the bot as online. It checks
the connection every 40 seconds and reconnects if it drops. If it is down, commands still work.

## Setup

Needs Node.js 22.19 or later and a Cloudflare account.

1. Create an app in the [Discord Developer Portal](https://discord.com/developers/applications).
   On the **Bot** page, turn on **Message Content Intent** so it can read questions in chat.
2. Under **OAuth2 > URL Generator**, pick the `bot` and `applications.commands` scopes and the
   **View Channels**, **Send Messages**, **Send Messages in Threads**, **Embed Links** and **Read Message History**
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
