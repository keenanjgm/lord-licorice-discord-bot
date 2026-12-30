# Privacy Policy

Last updated: December 30, 2026

This policy explains what the Lord Licorice Discord bot ("the bot") does with data. The bot has no
database. It cannot read your server's messages in general: it only receives a message when
someone uses a command on it. The bot runs on Cloudflare Workers.

## What the bot handles

| Data | When | Why | How long it is kept |
| --- | --- | --- | --- |
| The selected message's text, link, and its author's display name and avatar | Someone uses **Echo Stupid Question** | To post the echo | Not stored by the bot |
| The text typed into `/echo` | Someone uses `/echo` | To post the message | Not stored by the bot |
| Username, user ID and channel ID | Someone uses `/echo` | To log who used it, in case of abuse | In Cloudflare's logs for up to 7 days |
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

You can ask what the logs hold about you, or ask for it to be deleted, by
[opening an issue](https://github.com/keenanjgm/lord-licorice-discord-bot/issues). Issues are
public, so leave out personal information and just ask to be contacted. Server managers can stop
all processing in their server by removing the bot.

## Changes

This policy may be updated. The latest version is always on this page.
