# TaskFlow

Project boards for a team, with To Do, In Progress and Done columns. I built it during my CodeAlpha internship.

**Live app:** https://taskflow-wahib.vercel.app

Create an account, make a board and send your team the invitation link. The sign in page also has a demo account with sample boards, for people who only want to look.

## What it does

- Make as many projects as you want. Each one gets its own board and shows how much is done.
- Drag tasks between columns with a mouse, a finger or the keyboard.
- Invite people with a link. Everybody on the board sees changes right away.
- Give a task to somebody, with a priority, a due date and comments. Late tasks are marked.
- The owner can remove people and stop an old link. Members can leave.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

## Firebase

Accounts use Firebase Authentication with email and password. Boards are saved in the Realtime Database, under the id of the person who made them. The board keeps the list of its members, and `shared/<id>` lists the boards a person joined.

To use your own Firebase project:

1. Replace the settings at the top of `src/store/firebase.js`.
2. Turn on Email/Password under Authentication.
3. Paste `database.rules.json` into Realtime Database, Rules. It lets people open only their own boards and the ones they joined with a valid link.

## How the code is organised

```
src/
  config.js    shows or hides the demo account
  store/       the data: demo.js (this browser) and firebase.js (online) have the same actions
  pages/       sign in, sign up, invitations and the project list
  components/  the board, the task card and the dialogs
  lib/         columns, colours and dates
```

Set `DEMO` to `false` in `src/config.js` to take the demo account off the sign in page.

Firebase loads separately, so the demo opens without waiting for it.

Built with React 19, Vite, Tailwind CSS, Firebase, dnd-kit and Phosphor icons.
