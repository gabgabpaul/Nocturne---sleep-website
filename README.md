# Nocturne — Daily Sleep Planner & Body Clock Reset

## Project structure

```
nocturne/
├── index.html          Page markup, meta tags, font and library links
├── css/
│   ├── styles.css      All styling
│   ├── profile.css     Header avatar and Profile view
│   └── guest.css       Guest strip, guest cards, locked rows, Community preview
├── js/
│   ├── nxart.js        Illustration SVG strings (loaded first)
│   ├── app.js          Main app logic: planner, dial, wizard, viewer and pro modes
│   ├── hero.js         Overview hero effects
│   ├── profile.js      Profile view: identity, stats, ranks, badges, plan, account
│   ├── guest.js        Guest experience: strip, cards and prompts (loads before gate.js)
│   ├── polish.js       Polish and micro-interactions
│   ├── art2.js         Second art layer
│   └── admin-page.js   Admin dashboard logic (used by admin.html)
├── .vscode/            Editor settings and recommended extensions
└── README.md
```

Script order matters: the files in `index.html` load in the order shown above, and each one depends on the ones before it. Keep that order when you add or rename files.

## Running it in VS Code

1. Open the `nocturne` folder in VS Code (File → Open Folder).
2. Install the recommended extension **Live Server** when VS Code prompts you.
3. Right-click `index.html` and choose **Open with Live Server**.

Opening `index.html` directly by double-clicking also works, but Live Server is closer to how the app will run when hosted.

## Notes

- Fonts (Fraunces, JetBrains Mono, Plus Jakarta Sans) and GSAP load from the internet, so an internet connection is needed on first load.
- Progress is saved on this device (localStorage) and, when you're signed in, to your Supabase account so it follows you to other devices. The planner still works offline; changes upload when you're back online.
- Admin dashboard: open `admin.html`. Only accounts with the admin role in Supabase get in. Access is enforced by the database, not by a passcode in the page.

## Free Pro trial

Free users can start a 14-day Pro trial from the Pro window. No card is needed. Each account gets one trial. When it ends, Pro features turn off and the planner data stays on the device. Admins can still change plans in the dashboard.

Setup, once: in the Supabase SQL Editor, run `supabase/trial.sql`. Nothing else is needed: no keys, no functions, no payment account.

## Progress sync

Setup, once: in the Supabase SQL Editor, run `supabase/progress.sql` after `schema.sql`.

Files: `js/sync.js` (pull, merge and upload progress) and `js/rewards.js` (the check-in reward card and streak nudge). Load order in `index.html`: `sync.js` and `rewards.js` come after `app.js` and before `gate.js`.

## Database setup

Run these in the Supabase SQL Editor, once each, in this order: `schema.sql`, `profile.sql`, `trial.sql`, `dashboard.sql`, `progress.sql`, `dashboard-stats.sql`, `avatars.sql`, `community.sql`, `avatars.sql`, `support.sql`. All of them are safe to run again.

## Admin dashboard

Open `admin.html` with an admin account. It needs `schema.sql`, `dashboard.sql`, `dashboard-stats.sql` and `support.sql`. From the dashboard an admin can change plans and roles, disable accounts, read the support inbox, and send password reset emails. Admins cannot see anyone's password, because Supabase stores only a one-way hash.

## Sign-in

The app opens straight into the planner, without an account. People are asked to sign in only when they need an account: to join Community, to keep progress across devices, after their second check-in (once), or from the Profile. Signing in merges the progress already on the device into the account.

Forgot password: the sign-in screen emails a reset link. The link opens the app on a "Choose a new password" screen.

**The reset link only works if Supabase knows where to send people.** Set this once, in Supabase under Authentication > URL Configuration:

- **Site URL:** the address the app runs at, for example `http://127.0.0.1:5500` while testing with Live Server, or your real web address once it is hosted. If this is left at the default (`http://localhost:3000`), every email link lands on a page that does not exist.
- **Redirect URLs:** add the same address with `/**` on the end, for example `http://127.0.0.1:5500/**`. Add `http://localhost:5500/**` too if you ever open the app that way, because `127.0.0.1` and `localhost` count as different addresses. Add your hosted address the same way.
- **Email template** (Authentication > Emails > Reset Password): the link must use `{{ .ConfirmationURL }}`. A ready-made template is in `supabase/reset-email.html`. Paste it in and save.

The app must be opened from a web address (Live Server or a host). A page opened by double-clicking `index.html` (`file://`) cannot be reached by an email link, and the app says so instead of sending one. When you press Forgot password, the browser console prints the exact address the link will return to, which is the one to allow in Supabase.

If a link is expired, already used, or was opened first by an email scanner, the app opens the sign-in screen with a message and lets the person ask for a new link. Supabase also limits reset emails to about one per minute per address.

## Support

People write to the developer inside the app (Profile, the footer, or the sign-in screen). Messages are stored in the database, and admins read them in the Support tab. Each person can send 5 messages a day. The stats file adds check-in counts and the "gone quiet" list. It returns counts and dates only, never anyone's sleep details.

## Community

Setup, once: run `supabase/community.sql` after `progress.sql`. Each file checks what it needs and stops with a message if something is missing. Members join from the Community tab, and only join when they choose to. The board shows each member's nickname, level, streak, nights logged, last check-in and body clock type. Sleep times and logs are never shown to other people. Files: `js/community.js` and `css/community.css`.

## Profile

Tap the avatar at the top right to open it. It shows your rank and XP, check-in streak, on-target rate, bedtime regularity, a 13-week check-in calendar, the rank ladder, 12 badges, your sleep window, your plan, and account settings (including Sign out). Everything is calculated from your real check-ins. Sample nights are left out.

Optional, once: run `supabase/profile.sql` in the Supabase SQL Editor so a changed display name is saved to the account. Without it, the name and avatar are still saved on this device.

## Guest experience

Anyone can use the planner without an account. The app makes that state obvious, and offers a clear way out of it, on every screen. Files: `js/guest.js`, `css/guest.css`, and the sign-in state in `js/gate.js`.

- **Always visible:** the header avatar shows a dashed ring and a "Guest" tag. The footer says logs stay on this device.
- **Guest strip:** a slim bar under the navigation on Overview, Planner and Academy, with "Create account" and "Sign in".
- **Log:** a card at the top explains that check-ins live only in this browser, and the backup note is honest about it. After a check-in, the reward card says the night is saved on this device only.
- **Profile:** a guest hero ("You are a guest") replaces the name, email and Sign out. A "With a free account" card replaces the Pro membership card. Display name, photo and email rows are shown locked and open sign-up when tapped. Stats say they are counted from this device.
- **Community:** guests see a "members only" card and a blurred placeholder board (no invented members), not an empty board.
- **Pro trial:** the button reads "Create free account to start trial" and opens sign-up, instead of failing with "Please sign in first".
- **Sign-up prompt:** opened from any guest button, it lands on the Create account tab with a short list of benefits and a "Not now, keep using as a guest" button. After one is created or signed in to, the app returns to the screen the person was on and says their progress came along.
- **No guest flash for members:** `nxAuth.state()` is `guest`, `checking` or `member`. If a saved session exists, the state is `checking` until it is confirmed, and no guest screens are drawn. Listen for the `nx:authstate` event to react to changes.

Any element with `data-auth` opens the prompt. Optional attributes: `data-auth-mode="up"` or `"in"` picks the tab, `data-auth-reason` sets the message, and `data-auth-from` records where it came from.
