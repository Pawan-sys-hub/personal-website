# Pawan Pokharel — Personal Portfolio

A responsive personal portfolio built with **HTML, CSS, JavaScript, and Flask**.
Dark blue/cyan design, portrait slot, quick overview, skills, projects with real screenshots,
learning journey, and a contact form delivered through Gmail SMTP.  
All content lives in static files — no database required.

---

## Quick start

Requires **Python 3.10 or newer**.

```bash
# 1. Clone / download and enter the project folder
cd PERSONALWEBSITE

# 2. Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Copy the environment template
cp .env.example .env
#    → then open .env and fill in your Gmail App Password (see below)

# 5. Run the development server
python app.py
```

Open **http://127.0.0.1:5000** in your browser.  
The site works without email configured; the contact form needs the Gmail settings.

---

## Add your portrait photo

1. Save your photo as **`assets/pawan-pokharel.jpg`** (JPEG, PNG, or WebP).  
   Recommended size: at least **600 × 800 px**, portrait orientation.
2. Reload the page — it appears automatically.
3. To use a different filename, edit the `src` attribute in `index.html`:
   ```html
   <img id="portrait-image" src="assets/your-photo.png" alt="Portrait of Pawan Pokharel">
   ```
4. The **PREVIEW PHOTO** button in the hero lets you preview a local file  
   in the browser for the current session only — it never uploads or saves anything.

---

## Add or update project images

1. Save a screenshot or design mockup to the **`assets/`** folder.  
   Recommended: **1200 × 750 px** (landscape / 16:9), JPEG or PNG.
2. In `index.html`, find the project's `<img class="project-screenshot">` tag  
   and update the `src` to match your file:
   ```html
   <img class="project-screenshot"
        src="assets/nayagri-seva.png"
        alt="Nayagri Seva project screenshot">
   ```
3. If no image file is present, a styled placeholder is shown automatically.

---

## Add a new project

### Step 1 — Copy the HTML block

In `index.html`, find the add-project template in the HTML comments  
(look for `ADD-PROJECT TEMPLATE`) and paste a copy after the last `</article>`:

```html
<article class="project-feature">
  <div class="project-visual">
    <img class="project-screenshot"
         src="assets/YOUR-PROJECT-IMAGE.png"
         alt="YOUR PROJECT NAME screenshot">
    <div class="project-screenshot-placeholder" aria-hidden="true">
      <span>▣</span>
      <b>PROJECT SCREENSHOT</b>
      <small>Save your image as<br><code>assets/YOUR-PROJECT-IMAGE.png</code></small>
    </div>
    <div class="project-visual-index">PROJECT 02 <span>✳</span></div>
  </div>
  <div class="project-content">
    <span class="section-kicker">PROJECT</span>
    <h3>Your Project Name</h3>
    <p>Short description — what it does and what problem it solves (2–3 sentences).</p>
    <div class="project-tech">
      <span>PHP</span><span>Laravel</span><span>MySQL</span>
    </div>
    <div class="project-actions">
      <a class="button button-primary" data-project-link="myproject" href="#">VIEW SOURCE CODE <span>↗</span></a>
      <a class="button button-secondary" data-demo-link="myproject" href="#">LIVE DEMO <span>↗</span></a>
    </div>
    <p class="run-note">
      <b>Want to run it yourself?</b>
      The repository README includes clone and local setup instructions.
    </p>
  </div>
</article>
```

### Step 2 — Add URLs to script.js

Open `script.js` and find `siteSettings`. Add your project's URLs:

```js
const siteSettings = {
  social: { github: "…", linkedin: "…", email: "…" },
  projects: {
    nayagri:   { source: "https://github.com/…", demo: "" },
    myproject: { source: "https://github.com/…", demo: "https://…" },
  },
};
```

Leave `demo: ""` blank if there is no live demo — the button hides automatically.

### Step 3 — Add your screenshot

Save a screenshot in `assets/` and update the `src` as described above.

---

## Configure Gmail SMTP (contact form)

The contact form sends messages through **Gmail SMTP** using a  
**Google App Password** (not your regular account password).

### Create a Google App Password

1. Go to **[myaccount.google.com](https://myaccount.google.com)**
2. Click **Security** in the left sidebar
3. Under "How you sign in to Google" enable **2-Step Verification** if not already on
4. Search **"App passwords"** in the search bar at the top
5. Under "App name", type `Portfolio Site` and click **Create**
6. Google shows a **16-character password** — copy it immediately (it is shown only once)

### Fill in `.env`

```dotenv
SMTP_USERNAME=pawanpokharel523@gmail.com   # your Gmail address
SMTP_APP_PASSWORD=xxxx xxxx xxxx xxxx      # the 16-character App Password
CONTACT_EMAIL=pawanpokharel523@gmail.com   # where you want to receive messages
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
PORT=5000
```

> **Never** put your App Password in `index.html`, `script.js`, or any  
> source file that is committed to Git. The `.env` file is in `.gitignore`.

### Test it

With the server running, submit the contact form. Check your inbox  
(and spam folder the first time). The backend validates all fields,  
checks a honeypot, and rate-limits to 5 messages per IP per hour.

---

## Configure social links

Open `script.js` and fill in `siteSettings.social`:

```js
const siteSettings = {
  social: {
    github:   "https://github.com/YOUR-USERNAME",
    linkedin: "https://linkedin.com/in/YOUR-USERNAME",
    email:    "pawanpokharel523@gmail.com",
  },
  …
};
```

Icons that have a non-empty URL appear in the hero; empty URLs are hidden automatically.

---

## Deploying to production

1. Use a production WSGI server such as **Gunicorn**:
   ```bash
   pip install gunicorn
   gunicorn app:app
   ```
2. Set `SMTP_USERNAME`, `SMTP_APP_PASSWORD`, `CONTACT_EMAIL`, and `PORT`  
   through your hosting provider's **secret / environment variable settings**  
   — never in source files.
3. Serve over **HTTPS**. Most platforms (Render, Railway, Fly.io) provide this automatically.
4. Do **not** expose Flask's built-in development server to the public internet.

---

## File overview

```
PERSONALWEBSITE/
├── app.py            Flask backend (contact form endpoint, rate limiting)
├── index.html        Page content — edit to add projects, update text
├── style.css         All styles — design tokens, layout, responsive, animations
├── script.js         All JavaScript — siteSettings, nav, reveals, form
├── requirements.txt  Python dependencies
├── .env.example      Environment variable template (safe to commit)
├── .env              Your secrets — NEVER commit this file
└── assets/
    ├── pawan-pokharel.jpg   Your portrait photo (add this)
    ├── nayagri-seva.png     Nayagri Seva screenshot (add this)
    └── …                   Add more project screenshots here
```
