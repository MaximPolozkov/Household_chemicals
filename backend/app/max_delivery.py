import logging

import httpx
from sqlalchemy.orm import Session

from .config import settings
from .max_messenger import send_max_message
from .max_ssl import MAX_SSL_CONTEXT
from .models import AppSetting

logger = logging.getLogger(__name__)

CHAT_SETTING_KEY = "max_order_chat_id"


async def fetch_max_chats() -> tuple[list[str], str | None]:
    """Возвращает chat_id из последних обновлений Max Bot API.

    Запрос к /updates помогает определить чат самому, если боту уже написали
    /start, но MAX_CHAT_ID ещё не указан в настройках.
    """
    if not settings.MAX_BOT_TOKEN:
        return [], "MAX_BOT_TOKEN не задан"

    url = settings.MAX_API_URL.rstrip("/") + "/updates"
    try:
        async with httpx.AsyncClient(timeout=15.0, verify=MAX_SSL_CONTEXT) as client:
            response = await client.get(
                url,
                headers={"Authorization": settings.MAX_BOT_TOKEN},
                params={"limit": 100, "timeout": 5},
            )
    except httpx.HTTPError as exc:
        return [], f"Ошибка соединения с MAX: {exc}"

    if response.status_code >= 400:
        return [], f"MAX API ответил {response.status_code}: {response.text[:400]}"

    try:
        data = response.json()
    except ValueError:
        return [], "MAX API вернул некорректный ответ"

    chat_ids: set[str] = set()
    for update in data.get("updates", []):
        if update.get("chat_id"):
            chat_ids.add(str(update["chat_id"]))

        message = update.get("message") or {}
        recipient = message.get("recipient") or {}
        if recipient.get("chat_id"):
            chat_ids.add(str(recipient["chat_id"]))

        # Если в событии есть только пользователь, chat_id диалога может быть
        # недоступен до первого сообщения — такие события пропускаем.
    return sorted(chat_ids), None


async def deliver_order_to_max(db: Session, text: str) -> tuple[bool, str | None]:
    """Отправляет заказ в Max: по MAX_CHAT_ID, MAX_USER_ID или сохранённому chat_id.

    Если явного получателя нет, бот сам находит единственный чат из /updates
    и сохраняет его в app_settings, чтобы следующие заказы шли туда же.
    """
    if settings.MAX_CHAT_ID:
        return await send_max_message(text, chat_id=settings.MAX_CHAT_ID)

    if settings.MAX_USER_ID:
        return await send_max_message(text, user_id=settings.MAX_USER_ID)

    saved = db.get(AppSetting, CHAT_SETTING_KEY)
    if saved and saved.value:
        return await send_max_message(text, chat_id=saved.value)

    chat_ids, error = await fetch_max_chats()
    if error:
        return False, error
    if not chat_ids:
        return False, "Напишите боту в Max, чтобы создать чат для заказов"
    if len(chat_ids) > 1:
        return False, "В Max несколько чатов — укажите MAX_CHAT_ID в .env"

    chat_id = chat_ids[0]
    db.merge(AppSetting(key=CHAT_SETTING_KEY, value=chat_id))
    db.commit()
    logger.info("Сохранён chat_id для заказов: %s", chat_id)
    return await send_max_message(text, chat_id=chat_id)
