from flask_mail import Message
from random import randint

from extensions import mail


# =====================================================
# GENERATE OTP
# =====================================================

def generate_otp():

    return str(
        randint(100000, 999999)
    )


# =====================================================
# SEND OTP EMAIL
# =====================================================

def send_otp_email(
    email,
    otp
):

    msg = Message(

        subject="NexusMonitor Email Verification OTP",

        recipients=[email]
    )

    msg.body = f"""
Hello,

Your NexusMonitor verification code is:

{otp}

This OTP is valid for 5 minutes.

If you did not request this code,
please ignore this email.

Regards,
NexusMonitor Team
"""

    mail.send(msg)