import os
import re
import smtplib
from email.message import EmailMessage
from flask import Flask, jsonify, request, send_from_directory
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__, static_folder=".", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024
limiter = Limiter(get_remote_address, app=app, default_limits=[])


@app.get("/")
def home():
    return send_from_directory(".", "index.html")


@app.post("/api/contact")
@limiter.limit("5 per hour")
def contact():
    if request.form.get("website", "").strip():
        return jsonify(message="Thanks — your message has been sent."), 200

    name = request.form.get("name", "").strip()
    sender = request.form.get("email", "").strip()
    phone = request.form.get("phone", "").strip()
    body = request.form.get("message", "").strip()
    if not name or len(name) > 100:
        return jsonify(error="Please enter a name under 100 characters."), 400
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", sender) or len(sender) > 254:
        return jsonify(error="Please enter a valid email address."), 400
    if len(phone) > 40 or not body or len(body) > 5000:
        return jsonify(error="Please check your phone number and message length."), 400

    username = os.getenv("SMTP_USERNAME")
    password = os.getenv("SMTP_APP_PASSWORD")
    recipient = os.getenv("CONTACT_EMAIL")
    if not all((username, password, recipient)):
        app.logger.error("Contact email is not configured")
        return jsonify(error="The contact form is temporarily unavailable. Please try again later."), 503

    message = EmailMessage()
    message["Subject"] = f"Portfolio message from {name}"
    message["From"] = username
    message["To"] = recipient
    message["Reply-To"] = sender
    message.set_content(f"Name: {name}\nEmail: {sender}\nPhone: {phone or 'Not provided'}\n\n{body}")
    try:
        with smtplib.SMTP(os.getenv("SMTP_HOST", "smtp.gmail.com"), int(os.getenv("SMTP_PORT", "587")), timeout=15) as smtp:
            smtp.ehlo()
            smtp.starttls()
            smtp.ehlo()
            smtp.login(username, password)
            smtp.send_message(message)
    except smtplib.SMTPAuthenticationError:
        app.logger.error("SMTP authentication failed — check SMTP_APP_PASSWORD in .env")
        return jsonify(error="Your message could not be sent right now. Please try again later."), 502
    except (OSError, smtplib.SMTPException, ValueError) as exc:
        app.logger.exception("Contact message delivery failed: %s", exc)
        return jsonify(error="Your message could not be sent right now. Please try again later."), 502
    return jsonify(message="Thanks — your message has been sent."), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False)
