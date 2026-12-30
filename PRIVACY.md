# Privacy Policy

Last updated: December 30, 2026

This policy explains what the Lord Licorice Discord bot ("the bot") does with data. The bot has no
database. It cannot read your server's messages in general: it only receives a message when
someone uses a command on it.

## What the bot handles

| Data | When | Why | How long it is kept |
| --- | --- | --- | --- |
| The selected message's text, link, and its author's display name and avatar | Someone uses **Echo Stupid Question** | To post the echo | Not stored by the bot |
| The text typed into `/echo` | Someone uses `/echo` | To post the message | Not stored by the bot |
| Username, user ID and channel ID | Someone uses `/echo` | To log who used it, in case of abuse | In the bot's logs until they are cleared |
| User ID, server ID and time of use | Someone uses **Echo Stupid Question** | To apply the cooldown | In memory until the bot restarts |
| Error details, which can include the text the bot was trying to post | Something goes wrong | To fix the problem | In the bot's logs until they are cleared |

Discord also sends the bot basic information about the servers it is in, such as channels, roles
and permissions. This is held in memory while the bot runs.

## Echoed messages

Echoes are ordinary Discord messages. They stay in the channel until someone deletes them, even if
the original message is deleted. Ask a server moderator to remove one. Discord handles the messages
it stores under its own [Privacy Policy](https://discord.com/privacy).

## Sharing

Data is not sold, used for advertising, or used to train machine learning models. It is not shared
with anyone except Discord, which the bot needs in order to work, or where the law requires it.

## Your choices

You can ask what the logs hold about you, or ask for it to be deleted, by
[opening an issue](https://github.com/keenanjgm/lord-licorice-discord-bot/issues). Issues are
public, so leave out personal information and just ask to be contacted. Server managers can stop
all processing in their server by removing the bot.

## Changes

This policy may be updated. The latest version is always on this page.
