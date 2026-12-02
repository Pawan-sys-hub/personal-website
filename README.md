# Pawan Pokharel — Portfolio

Source code for [pawan-pokharel.com.np](https://pawan-pokharel.com.np).
It's a static website (HTML, CSS, JavaScript) plus a small **Flask** backend that sends contact-form messages through **Resend**.

## Folder structure

```
PERSONALWEBSITE/
├── app.py              Flask server: serves public/ and handles POST /api/contact
├── requirements.txt    Python packages
├── .env.example        Template for secret settings (copy to .env)
└── public/             Everything visitors can see — ONLY this folder is served
    ├── index.html      Page content and sections
    ├── style.css       Styles
    ├── script.js       Menu, project cards, animations, contact form
    ├── data/
    │   └── projects.js ← edit this to add or change projects
    ├── assets/         Images (photo, project screenshots)
    └── cv/
        └── Pawan-Pokharel-CV.pdf   ← your CV (the Download CV button links here)
```

## Run it locally

Requires Python 3.10+.

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then add your RESEND_API_KEY and CONTACT_EMAIL
python app.py                      # open http://127.0.0.1:5000
```

The site works without `.env`; only the contact form needs it.

## Add a project

1. Save a landscape screenshot (about 1200×750) in `public/assets/`.
2. Open `public/data/projects.js`, copy one `{ ... }` block, and edit it.
   The order in the file is the order on the website.
3. Leave `live`, `video` or `github` as `""` to hide that button.

## Update the CV

Replace `public/cv/Pawan-Pokharel-CV.pdf` with the new PDF (keep the same file name).

## Deploy (Render)

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app`
- Environment variables: `RESEND_API_KEY`, `CONTACT_EMAIL`

If auto-deploy is on in Render, pushing to `main` redeploys the site.
