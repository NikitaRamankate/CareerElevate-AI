import html
import httpx

from config import BREVO_API_KEY, BREVO_SENDER_EMAIL


def email_enabled() -> bool:
    return bool(BREVO_API_KEY and BREVO_SENDER_EMAIL)


async def send_email(client: httpx.AsyncClient, user: dict, subject: str, html_content: str) -> int:
    response = await client.post(
        "https://api.brevo.com/v3/smtp/email",
        headers={"api-key": BREVO_API_KEY},
        json={
            "sender": {"email": BREVO_SENDER_EMAIL, "name": "CareerElevate AI"},
            "to": [{"email": user["email"], "name": user.get("name", "")}],
            "subject": subject,
            "htmlContent": html_content,
        },
    )
    return response.status_code


def _wrap_email(title: str, body_html: str, button_label: str | None = None, button_url: str | None = None) -> str:
    cta = ""
    if button_label and button_url:
        safe_url = html.escape(button_url, quote=True)
        cta = (
            f'<p style="margin:28px 0">'
            f'<a href="{safe_url}" style="display:inline-block;background:#0a0a0a;color:#ffffff;'
            f'text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600;font-size:14px">'
            f'{html.escape(button_label)}</a></p>'
        )
    return f"""
    <div style="font-family:Inter,system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#0a0a0a;background:#ffffff;border:1px solid #e5e5e5;border-radius:16px">
      <p style="font-size:13px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#737373;margin:0 0 12px">CareerElevate AI</p>
      <h1 style="font-size:22px;line-height:1.25;margin:0 0 16px">{html.escape(title)}</h1>
      <div style="font-size:15px;line-height:1.6;color:#404040">{body_html}</div>
      {cta}
      <hr style="border:none;border-top:1px solid #e5e5e5;margin:28px 0 16px" />
      <p style="font-size:12px;color:#737373;margin:0">If you did not request this email, you can safely ignore it.</p>
    </div>
    """


async def send_verification_email(user: dict, verify_url: str) -> bool:
    if not email_enabled():
        return False
    name = html.escape(user.get("name") or "there")
    body = f"<p>Hi {name},</p><p>Please verify your email address to activate all features of your CareerElevate AI account.</p><p style='font-size:13px;color:#737373'>This link expires in 24 hours.</p>"
    async with httpx.AsyncClient(timeout=15) as client:
        status = await send_email(
            client,
            user,
            "Verify your CareerElevate AI email",
            _wrap_email("Verify your email", body, "Verify email", verify_url),
        )
    return 200 <= status < 300


async def send_password_reset_email(user: dict, reset_url: str) -> bool:
    if not email_enabled():
        return False
    name = html.escape(user.get("name") or "there")
    body = f"<p>Hi {name},</p><p>We received a request to reset your CareerElevate AI password. Click the button below to choose a new password.</p><p style='font-size:13px;color:#737373'>This link expires in 1 hour.</p>"
    async with httpx.AsyncClient(timeout=15) as client:
        status = await send_email(
            client,
            user,
            "Reset your CareerElevate AI password",
            _wrap_email("Reset your password", body, "Reset password", reset_url),
        )
    return 200 <= status < 300
