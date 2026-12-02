import os
import re
import resend

from flask import Flask, jsonify, request, send_from_directory
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from dotenv import load_dotenv

load_dotenv()

# Only files inside the "public" folder are visible to visitors.
# app.py, .env and other project files stay private.
app = Flask(__name__, static_folder="public", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=[]
)


@app.get("/")
def home():
    return send_from_directory(app.static_folder, "index.html")


@app.errorhandler(404)
def not_found(error):
    return send_from_directory(app.static_folder, "404.html"), 404


@app.post("/api/contact")
@limiter.limit("5 per hour")
def contact():

    # Honeypot anti-spam field
    if request.form.get("website", "").strip():
        return jsonify(
            message="Thanks — your message has been sent."
        ), 200

    name = request.form.get("name", "").strip()
    sender = request.form.get("email", "").strip()
    phone = request.form.get("phone", "").strip()
    body = request.form.get("message", "").strip()

    # Validation
    if not name or len(name) > 100:
        return jsonify(
            error="Please enter a name under 100 characters."
        ), 400

    if (
        not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", sender)
        or len(sender) > 254
    ):
        return jsonify(
            error="Please enter a valid email address."
        ), 400

    if len(phone) > 40 or not body or len(body) > 5000:
        return jsonify(
            error="Please check your phone number and message length."
        ), 400

    # Environment variables
    api_key = os.getenv("RESEND_API_KEY")
    recipient = os.getenv("CONTACT_EMAIL")

    if not api_key or not recipient:
        app.logger.error("Resend email configuration is missing")

        return jsonify(
            error="The contact form is temporarily unavailable. Please try again later."
        ), 503

    resend.api_key = api_key

    try:
        resend.Emails.send({
            "from": "Portfolio Contact <onboarding@resend.dev>",
            "to": [recipient],
            "subject": f"Portfolio message from {name}",
            "reply_to": sender,
            "text": (
                f"Name: {name}\n"
                f"Email: {sender}\n"
                f"Phone: {phone or 'Not provided'}\n\n"
                f"{body}"
            ),
        })

        return jsonify(
            message="Thanks — your message has been sent."
        ), 200

    except Exception as exc:
        app.logger.exception(
            "Contact message delivery failed: %s",
            exc
        )

        return jsonify(
            error="Your message could not be sent right now. Please try again later."
        ), 502


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", "5000")),
        debug=False
    )