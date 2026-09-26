"""
test_smtp.py — standalone SMTP connection test
Run this BEFORE starting the Flask server to verify your Gmail App Password.

Usage:
    cd PERSONALWEBSITE
    source .venv/bin/activate
    python test_smtp.py
"""

import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

username  = os.getenv("SMTP_USERNAME", "")
password  = os.getenv("SMTP_APP_PASSWORD", "")
recipient = os.getenv("CONTACT_EMAIL", "")
host      = os.getenv("SMTP_HOST", "smtp.gmail.com")
port      = int(os.getenv("SMTP_PORT", "587"))

print("=" * 55)
print("  SMTP email test — Pawan Pokharel Portfolio")
print("=" * 55)

# ── Sanity checks ──────────────────────────────────────────
if not username:
    print("✗  SMTP_USERNAME is empty. Fill it in .env")
    raise SystemExit(1)

if not password:
    print("✗  SMTP_APP_PASSWORD is empty.")
    print()
    print("  How to get a Google App Password:")
    print("  1. Go to  myaccount.google.com")
    print("  2. Security → 2-Step Verification  (must be ON)")
    print("  3. Search 'App passwords' at the top of the page")
    print("  4. App name: 'Portfolio Site' → click Create")
    print("  5. Copy the 16-character code into .env")
    print("     SMTP_APP_PASSWORD=xxxx xxxx xxxx xxxx")
    raise SystemExit(1)

if not recipient:
    print("✗  CONTACT_EMAIL is empty. Fill it in .env")
    raise SystemExit(1)

print(f"  FROM     : {username}")
print(f"  TO       : {recipient}")
print(f"  HOST     : {host}:{port}")
print()

# ── Try connection ─────────────────────────────────────────
print("  Connecting to Gmail SMTP…", end=" ", flush=True)
try:
    with smtplib.SMTP(host, port, timeout=15) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.ehlo()
        print("connected ✓")

        print("  Logging in…", end=" ", flush=True)
        smtp.login(username, password)
        print("login OK ✓")

        print("  Sending test email…", end=" ", flush=True)
        msg = EmailMessage()
        msg["Subject"] = "✓ Portfolio contact form test"
        msg["From"]    = username
        msg["To"]      = recipient
        msg["Reply-To"] = username
        msg.set_content(
            "This is a test message sent by test_smtp.py.\n\n"
            "If you received this, your Gmail SMTP configuration is working.\n\n"
            "You can delete this email."
        )
        smtp.send_message(msg)
        print("sent ✓")

except smtplib.SMTPAuthenticationError:
    print("\n")
    print("✗  Authentication failed.")
    print()
    print("  Most likely causes:")
    print("  • You pasted your regular Gmail password instead of an App Password.")
    print("  • 2-Step Verification is not turned on in your Google account.")
    print("  • You included spaces in the App Password inside quotes.")
    print()
    print("  Fix: create a NEW App Password at myaccount.google.com")
    print("       (Security → App passwords) and paste it into .env")
    raise SystemExit(1)

except smtplib.SMTPException as e:
    print(f"\n✗  SMTP error: {e}")
    raise SystemExit(1)

except OSError as e:
    print(f"\n✗  Network error: {e}")
    print("   Check your internet connection.")
    raise SystemExit(1)

print()
print("=" * 55)
print("  ✓  All checks passed! Check your inbox for the test email.")
print("  Your contact form is ready to use.")
print("=" * 55)
