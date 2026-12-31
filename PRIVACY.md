# Privacy Policy

Last updated: December 31, 2026

This policy explains what the Lord Licorice Discord bot ("the bot") does with data. The bot stores
only the chat limits each server chooses. It receives the messages sent in channels it can see, so
that it can answer questions about the reading tracker and Candy Fest prompts. It checks each one
automatically as it arrives and does not store or log the text. The bot runs on Cloudflare Workers.

## What the bot handles

| Data | When | Why | How long it is kept |
| --- | --- | --- | --- |
| Messages sent in channels the bot can see | Someone sends a message | To spot questions about the reading tracker and Candy Fest prompts, and insults aimed at the bot | Not stored by the bot |
| Channel ID | The bot answers in chat | To log the reply and avoid repeating it | In Cloudflare's logs for up to 7 days |
| User ID of the person asking | The bot answers in chat | To limit how many answers one person gets | In memory only, until the bot restarts |
| The selected message's text, link, and its author's display name and avatar | Someone uses **Echo Stupid Question** | To post the echo | Not stored by the bot |
| The text typed into `/echo` or `/embed` | Someone uses `/echo` or `/embed` | To post the message | Not stored by the bot |
| Server ID and chat limits | A server manager uses `/limits set` | To remember what the server chose | Until someone uses `/limits reset` or the bot is removed from the server |
| Username, user ID and channel ID | Someone uses **Echo Stupid Question**, `/echo` or `/embed` | To log who used it, in case of abuse | In Cloudflare's logs for up to 7 days |
| User ID and server ID | Someone uses **Echo Stupid Question** | To apply the cooldown | In a short-lived Cloudflare counter |
| Request and error details, without message text | Someone uses a command | To run the bot and fix problems | In Cloudflare's logs for up to 7 days |

Discord also sends details about the person using the command and the channel they are in, such as
their roles and permissions. The bot checks these and does not store them.

## Echoed messages

Echoes are ordinary Discord messages. They stay in the channel until someone deletes them, even if
the original message is deleted. Ask a server moderator to remove one. Discord handles the messages
it stores under its own [Privacy Policy](https://discord.com/privacy).

## Sharing

Data is not sold, used for advertising, or used to train machine learning models. It is not shared
with anyone except Discord and Cloudflare, which the bot needs in order to work, or where the law
requires it. Cloudflare handles data under its own
[Privacy Policy](https://www.cloudflare.com/privacypolicy/).

## Your choices

You can ask what the logs hold about you, or ask for it to be deleted, by [opening an
issue](https://github.com/keenanjgm/lord-licorice-discord-bot/issues). Issues are public, so leave
out personal information and just ask to be contacted. To keep the bot from seeing a channel, a
server manager can remove its View Channel permission there. Server managers can stop all processing
in their server by removing the bot.

## Changes

This policy may be updated. The latest version is always on this page.
