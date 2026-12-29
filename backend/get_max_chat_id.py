"""Помогает узнать chat_id / user_id, если нужно указать получателя вручную.

Обычно backend сам находит единственный чат после /start. Этот скрипт нужен,
например, когда у бота несколько чатов и нужно выбрать один.

Напишите боту в MAX сообщение (например, /start), затем выполните:
    docker compose exec backend python get_max_chat_id.py
Скрипт сделает один запрос GET /updates и выведет найденные ID.
"""

import os
from urllib.parse import urljoin

import httpx

from app.max_ssl import MAX_SSL_CONTEXT


def main() -> None:
    token = os.getenv("MAX_BOT_TOKEN", "").strip()
    api_url = os.getenv("MAX_API_URL", "https://platform-api2.max.ru").rstrip("/") + "/"

    if not token:
        print("MAX_BOT_TOKEN не задан. Укажите токен бота в .env и перезапустите backend.")
        return

    try:
        response = httpx.get(
            urljoin(api_url, "updates"),
            headers={"Authorization": token},
            params={"timeout": 10, "limit": 100},
            timeout=20,
            verify=MAX_SSL_CONTEXT,
        )
        response.raise_for_status()
        data = response.json()
    except httpx.HTTPError as exc:
        print(f"Не удалось получить обновления MAX: {exc}")
        return

    chat_ids: set[str] = set()
    user_ids: set[str] = set()

    for update in data.get("updates", []):
        if update.get("chat_id"):
            chat_ids.add(str(update["chat_id"]))

        message = update.get("message") or {}
        recipient = message.get("recipient") or {}
        sender = message.get("sender") or {}

        if recipient.get("chat_id"):
            chat_ids.add(str(recipient["chat_id"]))
        if sender.get("user_id"):
            user_ids.add(str(sender["user_id"]))
        if update.get("user_id"):
            user_ids.add(str(update["user_id"]))
        user = update.get("user") or {}
        if user.get("user_id"):
            user_ids.add(str(user["user_id"]))

    if not chat_ids and not user_ids:
        print("Обновлений нет. Напишите боту в MAX сообщение и запустите скрипт ещё раз.")
        return

    if chat_ids:
        print("chat_id:", ", ".join(sorted(chat_ids)))
        print("Рекомендуется прописать в .env: MAX_CHAT_ID=<значение выше>")
    if user_ids:
        print("user_id:", ", ".join(sorted(user_ids)))
        print("Альтернатива: MAX_USER_ID=<значение выше>")


if __name__ == "__main__":
    main()
