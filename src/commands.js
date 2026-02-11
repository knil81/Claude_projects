const db = require("./db");

const HELP_TEXT = `*WhatsApp Todo Bot* 📋

Commands:
  *!add <task>* — Add a new task
  *!list* — Show your tasks
  *!all* — Show all open tasks from everyone
  *!done <id>* — Mark a task as done
  *!undone <id>* — Mark a task as not done
  *!delete <id>* — Delete a task
  *!clear* — Remove all your completed tasks
  *!help* — Show this message

Examples:
  !add Buy groceries
  !done 3
  !list`;

function formatTodoList(todos) {
  if (todos.length === 0) {
    return "No tasks found.";
  }

  return todos
    .map((t) => {
      const check = t.done ? "✅" : "⬜";
      return `${check} *#${t.id}* — ${t.task}`;
    })
    .join("\n");
}

function formatAllTodoList(todos) {
  if (todos.length === 0) {
    return "No open tasks from anyone.";
  }

  return todos
    .map((t) => {
      const name = t.contact_name || t.contact_id;
      return `⬜ *#${t.id}* — ${t.task}  _(from ${name})_`;
    })
    .join("\n");
}

/**
 * Handle an incoming message and return a reply string, or null to ignore.
 */
function handleCommand(text, contactId, contactName) {
  const trimmed = text.trim();

  // Only respond to messages starting with !
  if (!trimmed.startsWith("!")) {
    return null;
  }

  const spaceIndex = trimmed.indexOf(" ");
  const command =
    spaceIndex === -1
      ? trimmed.toLowerCase()
      : trimmed.slice(0, spaceIndex).toLowerCase();
  const args = spaceIndex === -1 ? "" : trimmed.slice(spaceIndex + 1).trim();

  switch (command) {
    case "!help":
      return HELP_TEXT;

    case "!add": {
      if (!args) {
        return "Please provide a task. Example: *!add Buy milk*";
      }
      const id = db.addTodo(contactId, contactName, args);
      return `Added task *#${id}*: ${args}`;
    }

    case "!list": {
      const todos = db.listTodos(contactId);
      return `*Your Tasks:*\n\n${formatTodoList(todos)}`;
    }

    case "!all": {
      const todos = db.listAllTodos();
      return `*All Open Tasks:*\n\n${formatAllTodoList(todos)}`;
    }

    case "!done": {
      const id = parseInt(args, 10);
      if (isNaN(id)) {
        return "Please provide a task ID. Example: *!done 3*";
      }
      if (db.markDone(id, contactId)) {
        return `Marked task *#${id}* as done ✅`;
      }
      return `Task *#${id}* not found or doesn't belong to you.`;
    }

    case "!undone": {
      const id = parseInt(args, 10);
      if (isNaN(id)) {
        return "Please provide a task ID. Example: *!undone 3*";
      }
      if (db.markUndone(id, contactId)) {
        return `Marked task *#${id}* as not done ⬜`;
      }
      return `Task *#${id}* not found or doesn't belong to you.`;
    }

    case "!delete": {
      const id = parseInt(args, 10);
      if (isNaN(id)) {
        return "Please provide a task ID. Example: *!delete 3*";
      }
      if (db.deleteTodo(id, contactId)) {
        return `Deleted task *#${id}* 🗑️`;
      }
      return `Task *#${id}* not found or doesn't belong to you.`;
    }

    case "!clear": {
      const count = db.clearDone(contactId);
      if (count > 0) {
        return `Cleared ${count} completed task${count === 1 ? "" : "s"}.`;
      }
      return "No completed tasks to clear.";
    }

    default:
      return `Unknown command: *${command}*\nType *!help* for available commands.`;
  }
}

module.exports = { handleCommand };
