# Development

How Lord Licorice works and how to change him. To add him to a server, see the [README](README.md).

## How it runs

The bot is a [Cloudflare Worker](https://developers.cloudflare.com/workers/). Discord sends each
command to the Worker's URL, and the Worker replies. To hear ordinary chat, one Durable Object
(`src/gateway.js`) keeps a live connection to Discord, which also shows the bot as online. It checks
the connection every 40 seconds and reconnects if it drops. If it is down, commands still work.

## Run your own copy

Needs Node.js 22.19 or later and a Cloudflare account.

1. Create an app in the [Discord Developer Portal](https://discord.com/developers/applications).
   On the **Bot** page, turn on **Message Content Intent** so it can read questions in chat.
2. Under **OAuth2 > URL Generator**, pick the `bot` and `applications.commands` scopes and the
   **View Channels**, **Send Messages**, **Send Messages in Threads**, **Embed Links** and
   **Read Message History** permissions. Open the URL to invite the bot.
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

After changing the code, run `npm run deploy` again. He leaves chat for up to a minute while he
restarts. Without the `immediate` option in that script, he could run the old code for another 5
minutes. Run `npm run register` only when a command's name, description or options change.

## Where things are

| To change | Edit |
| --- | --- |
| His insults, comebacks and other lines | `src/lines.js` |
| Candy Fest prompts, and how people ask about them | `src/candy-fest.js` |
| Reading tracker steps, and how people ask about them | `src/reading-tracker.js` |
| What he takes as an insult | `src/insults.js` |
| The normal chat limits, and what `/limits` can change | `src/limits.js` |
| How he decides whether to answer in chat | `src/chat.js` |
| Commands | `src/commands.js` |

Run the tests with `npm test`.

He is deliberately cautious in chat, so that he does not interrupt conversations about books.
`test/ordinary-chat.txt` lists messages he must ignore: if he butts in somewhere, add the message
there and adjust the patterns.
