# WhatsApp Todo Bot

A WhatsApp bot that maintains a shared todo list. Any contact can send tasks, and each person's tasks are tracked separately.

## Prerequisites

- Node.js 18+
- A WhatsApp account to run the bot on

## Setup

```bash
npm install
npm start
```

On first run, a QR code will appear in the terminal. Scan it with WhatsApp (Settings > Linked Devices > Link a Device) to authenticate.

Session data is saved locally (`.wwebjs_auth/`), so you only need to scan once.

## Commands

Send any of these commands as a WhatsApp message to the bot's number:

| Command | Description |
|---|---|
| `!add <task>` | Add a new task |
| `!list` | Show your tasks |
| `!all` | Show all open tasks from everyone |
| `!done <id>` | Mark a task as done |
| `!undone <id>` | Re-open a completed task |
| `!delete <id>` | Delete a task |
| `!clear` | Remove all your completed tasks |
| `!help` | Show help message |

## Examples

```
!add Buy groceries
!add Fix the leaky faucet
!list
!done 1
!clear
```

## How It Works

- Uses `whatsapp-web.js` to connect via WhatsApp Web
- Stores todos in a local SQLite database (`data/todos.db`)
- Each contact's tasks are tracked by their WhatsApp ID
- `!all` shows open tasks from every contact, so everyone can see the shared workload

## Project Structure

```
src/
  index.js      — WhatsApp client setup and message listener
  commands.js   — Command parsing and response generation
  db.js         — SQLite database schema and queries
```