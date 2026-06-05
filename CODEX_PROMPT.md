# CODEX_PROMPT

A self-contained spec for an AI coding agent (Codex / Claude Code / Cursor) to
spin up a new learning site from this template. Paste the contents of this file
into the agent along with the class you want it to build for, and it will do
the whole flow end to end.

---

## Who this is for

John Ozuna. SWE student at Kennesaw State. Username: `jozuna19`.
Email: `john.ozuna01@gmail.com`. Local project root: `~/IdeaProjects`.

GitHub CLI (`gh`) and Firebase CLI (`firebase`) are already installed
and authenticated.

---

## What the agent must do

Given a class from the **Classes** table below, create a fully working
learning website with Google sign-in and cloud progress sync. End state:

- A new public GitHub repo at `jozuna19/learn-{slug}` created from this template
- A Firebase project `learn-{slug}` with Hosting + Firestore configured
- The site live at `https://learn-{slug}.firebaseapp.com`
- The repo homepage on GitHub pointing to that URL

The agent should pause once to ask John to complete two manual Firebase
Console steps (Google auth + Firestore database), then resume.

---

## Classes (Summer 2026)

| Course Code | Class Name | Slug | Accent Color | Icon | Subtitle |
|---|---|---|---|---|---|
| **CS 3305** | Data Structures | `data-structures` | `#10b981` (emerald) | 🌲 | Trees, graphs, hash tables, and the algorithms that make code fast. |
| **SWE 3313** | Intro to Software Engineering | `swe-intro` | `#3b82f6` (blue) | 🏗️ | Requirements, design, and the discipline of building real software. |
| **CSE 3153** | Database Systems | `databases` | `#f59e0b` (amber) | 🗄️ | Relational design, SQL, transactions, indexes, normalization. |
| **CSE 3801** | Professional Practices and Ethics | `ethics` | `#8b5cf6` (violet) | ⚖️ | Ethics, communication, and the social impact of computing. |

---

## Execution steps

Replace `{SLUG}` with the chosen class slug from the table.

### 1. Create the repo from this template

```bash
gh repo create jozuna19/learn-{SLUG} \
  --public \
  --template jozuna19/learn-template \
  --description "Self-paced lecture notes — KSU Summer 2026"

# Wait ~5s for GitHub to provision, then clone
sleep 5
git clone https://github.com/jozuna19/learn-{SLUG}.git ~/IdeaProjects/learn-{SLUG}
cd ~/IdeaProjects/learn-{SLUG}
```

### 2. Customize the branding

Edit three files. Pull the class metadata from the Classes table.

**`index.html`** — update `<title>` and the `.brand` div:

```html
<title>Learn {Class Name} · {Course Code}</title>
...
<div class="brand">{Icon} Learn {Class Name}</div>
```

**`curriculum.js`** — update the `COURSE` block at the top:

```js
const COURSE = {
  title:    "Learn {Class Name}",
  subtitle: "{Subtitle from the table}"
};
```

Also replace the sample Module 1 with an empty starter module:

```js
const curriculum = [
  {
    id: 'm1',
    title: 'Module 1: Week 1',
    icon: '{Icon}',
    description: 'Lectures from the first week of the semester.',
    lessons: []
  }
];
```

(Lessons will be added weekly. See the workflow at the bottom of this doc.)

**`style.css`** — update the `--accent` and `--accent-dark` CSS variables in the `:root` block to the class's accent color. For example for Data Structures:

```css
:root {
  --accent: #10b981;
  --accent-dark: #059669;
  ...
}
```

(Keep the rest of the theme as is.)

### 3. Create the Firebase project

```bash
firebase projects:create learn-{SLUG} --display-name "Learn {Class Name}"

# Create the web app
firebase apps:create WEB "learn-{SLUG}" --project learn-{SLUG}

# The previous command prints an APP_ID. Grab it and pull the config:
firebase apps:sdkconfig WEB <APP_ID> --project learn-{SLUG}
```

The last command outputs JSON with `apiKey`, `authDomain`, `projectId`,
`storageBucket`, `messagingSenderId`, and `appId`. Paste those into
`firebase-config.js`, replacing the `YOUR_*` placeholders.

Update `.firebaserc`:

```json
{
  "projects": {
    "default": "learn-{SLUG}"
  }
}
```

### 4. Pause for John (manual Firebase Console steps)

Tell John he needs to do these two things in his browser. **Do not
proceed until he confirms both are done.**

> **Step A — Enable Google Sign-in:**
> `https://console.firebase.google.com/project/learn-{SLUG}/authentication/providers`
> Click `Get started` (if first time) → click `Google` → toggle Enable → pick a support email → Save.
>
> **Step B — Create Firestore database:**
> `https://console.firebase.google.com/project/learn-{SLUG}/firestore`
> Click `Create database` → choose region `nam5` (or `us-east1`) → start in **test mode** → Enable. Wait for it to provision (~30 seconds).

### 5. Verify Firestore is reachable, then deploy

```bash
# Verify (this will fail with a clear error if Firestore wasn't created)
firebase firestore:databases:list --project learn-{SLUG}

# Deploy hosting + firestore rules
firebase deploy --project learn-{SLUG}
```

Confirm the output shows `Hosting URL: https://learn-{SLUG}.web.app`. The site
is also live at `https://learn-{SLUG}.firebaseapp.com` (the OAuth-friendly
URL — share that one).

### 6. Verify auth endpoint is reachable

```bash
curl -s https://learn-{SLUG}.firebaseapp.com/__/firebase/init.json | head -3
```

Should return JSON containing the `apiKey`. If it returns 404, sign-in
will fail. Re-run `firebase deploy` if needed.

### 7. Commit and push the customizations

```bash
git add .
git commit -m "Customize template for {Class Name}"
git push
```

### 8. Update the repo metadata

```bash
gh repo edit jozuna19/learn-{SLUG} \
  --homepage "https://learn-{SLUG}.firebaseapp.com" \
  --description "Self-paced lecture notes for {Course Code} {Class Name} (KSU Summer 2026) — sign in with Google to sync progress across devices" \
  --add-topic learning \
  --add-topic ksu \
  --add-topic firebase \
  --add-topic "{course-code-lowercased-with-hyphens}"
```

### 9. Final summary

Output to John:

```
✅ Live site:        https://learn-{SLUG}.firebaseapp.com
✅ Repo:             https://github.com/jozuna19/learn-{SLUG}
✅ Firebase Console: https://console.firebase.google.com/project/learn-{SLUG}
✅ Local copy:       ~/IdeaProjects/learn-{SLUG}

Course starts empty — add your first lesson by running the WEEKLY
LESSON WORKFLOW below with a PowerPoint PDF.
```

---

## Weekly lesson workflow

Once a class site is set up, every week John drops a new PowerPoint PDF
into Codex with a short prompt. Codex generates lesson objects and
appends them to `curriculum.js`.

The flow:

1. John saves the week's PowerPoint as a PDF.
2. John opens Codex (or this same agent) with the PDF attached and says:
   *"Add this week's lecture to learn-{SLUG}. Last lesson ID was m{N}-l{M}."*
3. Codex reads the existing `~/IdeaProjects/learn-{SLUG}/curriculum.js` to
   understand the style and current numbering.
4. Codex follows `LESSON_PROMPT.md` (in the same repo) to convert the PDF
   into 1-3 lesson objects.
5. Codex appends them to the correct module's `lessons:` array.
6. Codex commits, pushes, and runs `firebase deploy --only hosting --project learn-{SLUG}`.
7. Site is updated within ~30 seconds. Progress for John (and anyone else
   signed in) is preserved because lesson IDs are unique and never reused.

If the lecture starts a brand-new topic worth its own module, Codex
should create a new module wrapper (next available `mN` ID) and put the
lesson(s) inside that.

---

## Common pitfalls (from setting up learn-lamp)

- **`authDomain` must be `learn-{SLUG}.firebaseapp.com`.** Don't change
  it to a GitHub Pages domain. Google OAuth's redirect handler only
  works on `*.firebaseapp.com`.

- **Firestore won't auto-create.** Step 4B (manual Console step) is
  required. Without it, `firebase deploy` succeeds for hosting but
  cloud sync fails silently with a `failed-precondition` error.

- **Deploy hosting at least once before testing sign-in.** Auth needs
  `/__/firebase/init.json` which only exists after a hosting deploy.

- **`signInWithRedirect`, not popup.** The template already uses this.
  Popup-based OAuth fails on Safari and on some Chrome variants.

- **Profile README cache lag.** Unrelated to course sites, but if you
  edit `jozuna19/jozuna19`, the change might take 5-30 minutes to show
  on the main profile page.

---

## One-liner John can paste into Codex

For each class, here's the exact thing to paste:

```
Read https://github.com/jozuna19/learn-template/blob/main/CODEX_PROMPT.md
and execute it for the {CLASS NAME} class (slug: {SLUG}, course code:
{CODE}). When you hit step 4, pause and give me the two Firebase Console
URLs to open. After I confirm both are done, finish the rest.
```

Filled in for each of the 4 classes:

**CS 3305 Data Structures**
```
Read https://github.com/jozuna19/learn-template/blob/main/CODEX_PROMPT.md
and execute it for Data Structures (slug: data-structures, course code:
CS 3305). When you hit step 4, pause and give me the two Firebase Console
URLs to open. After I confirm both are done, finish the rest.
```

**SWE 3313 Intro to Software Engineering**
```
Read https://github.com/jozuna19/learn-template/blob/main/CODEX_PROMPT.md
and execute it for Intro to Software Engineering (slug: swe-intro,
course code: SWE 3313). When you hit step 4, pause and give me the two
Firebase Console URLs to open. After I confirm both are done, finish
the rest.
```

**CSE 3153 Database Systems**
```
Read https://github.com/jozuna19/learn-template/blob/main/CODEX_PROMPT.md
and execute it for Database Systems (slug: databases, course code: CSE
3153). When you hit step 4, pause and give me the two Firebase Console
URLs to open. After I confirm both are done, finish the rest.
```

**CSE 3801 Professional Practices and Ethics**
```
Read https://github.com/jozuna19/learn-template/blob/main/CODEX_PROMPT.md
and execute it for Professional Practices and Ethics (slug: ethics,
course code: CSE 3801). When you hit step 4, pause and give me the two
Firebase Console URLs to open. After I confirm both are done, finish
the rest.
```
