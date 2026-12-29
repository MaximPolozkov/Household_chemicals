import logging

import httpx

from .config import settings
from .max_ssl import MAX_SSL_CONTEXT

logger = logging.getLogger(__name__)


async def send_max_message(
    text: str,
    chat_id: str | None = None,
    user_id: str | None = None,
) -> tuple[bool, str | None]:
    """Отправляет текст заказа в MAX через Bot API.

    Возвращает (доставлено, текст_ошибки). Никогда не выбрасывает исключение,
    чтобы ошибка MAX не приводила к потере уже сохранённого заказа.
    """
    if not settings.MAX_BOT_TOKEN:
        return False, "MAX_BOT_TOKEN не задан"

    target_chat = chat_id or settings.MAX_CHAT_ID
    target_user = user_id or settings.MAX_USER_ID

    if target_chat:
        params = {"chat_id": target_chat}
    elif target_user:
        params = {"user_id": target_user}
    else:
        return False, "MAX_CHAT_ID или MAX_USER_ID не задан"

    url = settings.MAX_API_URL.rstrip("/") + "/messages"
    headers = {
        "Authorization": settings.MAX_BOT_TOKEN,
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=15.0, verify=MAX_SSL_CONTEXT) as client:
            response = await client.post(url, params=params, headers=headers, json={"text": text})
    except httpx.HTTPError as exc:
        message = f"Ошибка соединения с MAX: {exc}"
        logger.warning(message)
        return False, message[:500]

    if response.status_code >= 400:
        message = f"MAX API ответил {response.status_code}: {response.text[:400]}"
        logger.warning(message)
        return False, message

    return True, None
