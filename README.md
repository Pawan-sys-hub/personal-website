# Pawan Pokharel — Portfolio

Source code for [pawan-pokharel.com.np](https://pawan-pokharel.com.np).
It's a static website (HTML, CSS, JavaScript) hosted on **GitHub Pages**.
The contact form sends messages through **Web3Forms**, so no server is needed.

## Folder structure

```
PERSONALWEBSITE/
├── .github/workflows/pages.yml   Publishes public/ to GitHub Pages on every push to main
├── app.py              Optional local preview server (not used in production)
├── requirements.txt    Python packages for app.py
└── public/             Everything visitors can see — ONLY this folder is published
    ├── CNAME           Custom domain for GitHub Pages
    ├── index.html      Page content and sections
    ├── style.css       Styles
    ├── script.js       Menu, project cards, contact form (Web3Forms key is here)
    ├── fx.js           Intro animation, neural-network hero, site-wide motion
    ├── data/
    │   └── projects.js ← edit this to add or change projects
    ├── assets/         Images (photo, project screenshots)
    └── cv/
        └── Pawan-Pokharel-CV.pdf   ← your CV (the Download CV button links here)
```

## Run it locally

Any static file server works, for example:

```bash
cd public
python3 -m http.server 8000        # open http://localhost:8000
```

## Add a project

1. Save a landscape screenshot (about 1200×750) in `public/assets/`.
2. Open `public/data/projects.js`, copy one `{ ... }` block, and edit it.
   The order in the file is the order on the website.
3. Leave `live`, `video` or `github` as `""` to hide that button.

## Update the CV

Replace `public/cv/Pawan-Pokharel-CV.pdf` with the new PDF (keep the same file name).

## Deploy (GitHub Pages)

Push to `main`. The workflow in `.github/workflows/pages.yml` publishes the
`public/` folder, and the site updates at https://pawan-pokharel.com.np within
a minute or two. Progress is shown in the repo's **Actions** tab.

## Contact form

Messages go through [Web3Forms](https://web3forms.com) to the inbox the access
key was created for. To change the inbox, create a new key there and replace
`WEB3FORMS_KEY` in `public/script.js`.
