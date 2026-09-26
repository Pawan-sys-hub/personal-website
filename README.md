# Pawan Pokharel — Personal Portfolio

A responsive personal portfolio built with HTML, CSS, JavaScript, and Flask. It has a dark blue/cyan design, a portrait slot, a quick overview, and full-width sections. Profile and project links live in static site files; there is no database.

## Run locally

Use Python 3.10 or newer.

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

Open <http://127.0.0.1:5000>. The site itself runs without email configuration; the contact form needs the SMTP settings below.

## Add your portrait

Place your photo at `assets/pawan-pokharel.jpg`. The **Preview photo** control previews a local image in the current browser for the session; it does not upload or save it. Add the final image to `assets` to include it in deployment.

## Configure links and projects

Edit `siteSettings` in `script.js` to add verified GitHub, LinkedIn, email, Nayagri Seva source, and optional demo URLs. Keep blank URLs blank until confirmed. The Nayagri Seva description, actual technologies, and project artwork should be updated in `index.html` when those details are available.

To add another project, duplicate the project feature markup in `index.html`, add its `source` and optional `demo` URLs to `siteSettings.projects`, and supply confirmed text, image, and technology tags. Put clone and local run instructions in that repository's README, and link visitors to the repository root or README.

## Contact email

The backend sends submissions through Gmail SMTP. Enable Google 2-Step Verification and create a Google App Password for the sending account. Set these values in `.env`:

- `SMTP_USERNAME`: Gmail account used to send (e.g. `your-address@gmail.com`)
- `SMTP_APP_PASSWORD`: Google App Password
- `CONTACT_EMAIL`: inbox that receives submissions

Never commit `.env` or put SMTP credentials in browser code. The endpoint validates fields, has a honeypot, and limits requests. For public deployment, set secrets through the hosting provider's secret environment settings, use HTTPS and a production WSGI server (such as Gunicorn), and configure any platform proxy/rate limiting appropriately. Do not expose Flask's development server to the public internet.
