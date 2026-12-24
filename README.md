# TaskFlow

Project boards with To Do, In Progress and Done columns. I built it during my CodeAlpha internship.

**Live app:** https://taskflow-wahib.vercel.app

Press **Open the demo** to try it without an account. The demo is saved in your own browser, and Reset puts the sample boards back.

## What it does

- Make as many projects as you want. Each one gets its own board and shows how much is done.
- Drag tasks between columns with a mouse, a finger or the keyboard.
- Give a task a priority, a due date and comments. Late tasks are marked.
- Sign up to keep your boards online. They update live on every device you use.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

## Firebase

Accounts use Firebase Authentication with email and password. Boards are saved in the Realtime Database, under the id of the person who owns them.

To use your own Firebase project:

1. Replace the settings at the top of `src/store/firebase.js`.
2. Turn on Email/Password under Authentication.
3. Paste `database.rules.json` into Realtime Database, Rules. It lets people read and change only their own boards.

## How the code is organised

```
src/
  store/       the data: demo.js (this browser) and firebase.js (online) have the same actions
  pages/       sign in, sign up and the project list
  components/  the board, the task card and the dialogs
  lib/         columns, colours and dates
```

Firebase loads separately, so the demo opens without waiting for it.

Built with React 19, Vite, Tailwind CSS, Firebase, dnd-kit and Phosphor icons.
