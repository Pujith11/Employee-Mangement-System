import smtplib
import random
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Configuration
SMTP_SERVER = "smtp.gmail.com"   # Gmail SMTP server
SMTP_PORT = 465                  # SSL port
SENDER_EMAIL = "pujithchilakala@gmail.com"    # Replace with your email
SENDER_PASSWORD = "uqlw btts vpcw lsub"    # Use App Password (not raw Gmail password)

def send_otp(receiver_email):
    # Generate 6-digit OTP
    otp = str(random.randint(100000, 999999))

    # Email content
    subject = "Your OTP Code"
    body = f"Your OTP code is: {otp}\n\nThis code is valid for 5 minutes."

    # Setup email
    message = MIMEMultipart()
    message["From"] = SENDER_EMAIL
    message["To"] = receiver_email
    message["Subject"] = subject
    message.attach(MIMEText(body, "plain"))

    # Secure connection and send email
    context = ssl.create_default_context()
    with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT, context=context) as server:
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        server.sendmail(SENDER_EMAIL, receiver_email, message.as_string())

    return otp


def login_with_otp(receiver_email):
    # Step 1: Send OTP
    otp = send_otp(receiver_email)
    print(f"OTP has been sent to {receiver_email}.")

    # Step 2: Verify OTP
    entered_otp = input("Enter the OTP: ")
    if entered_otp == otp:
        print("✅ Login successful!")
    else:
        print("❌ Invalid OTP. Login failed.")


# Example usage
if __name__ == "__main__":
    user_email = input("Enter your login email: ")
    login_with_otp(user_email)
