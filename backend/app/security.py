import hashlib
import hmac

from fastapi import Header, HTTPException

from .config import settings


def _admin_token() -> str:
    return hmac.new(
        settings.SECRET_KEY.encode("utf-8"),
        b"himiya-kemerovo-admin",
        hashlib.sha256,
    ).hexdigest()


def verify_admin_credentials(login: str, password: str) -> bool:
    login_ok = hmac.compare_digest(login or "", settings.ADMIN_LOGIN)
    password_ok = hmac.compare_digest(password or "", settings.ADMIN_PASSWORD)
    return login_ok and password_ok


def require_admin(x_admin_token: str | None = Header(default=None, alias="X-Admin-Token")) -> None:
    if not x_admin_token or not hmac.compare_digest(x_admin_token, _admin_token()):
        raise HTTPException(status_code=401, detail="Требуется авторизация администратора")


def create_admin_token() -> str:
    return _admin_token()
