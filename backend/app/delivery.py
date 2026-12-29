import re
from types import SimpleNamespace
from typing import Any

KEMEROVO_REGION_CITIES = (
    "кемерово",
    "новокузнецк",
    "белово",
    "березовский",
    "анжеро судженск",
    "гурьевск",
    "калтан",
    "киселевск",
    "ленинск кузнецкий",
    "мариинск",
    "междуреченск",
    "мыски",
    "осинники",
    "полысаево",
    "прокопьевск",
    "салаир",
    "тайга",
    "таштагол",
    "топки",
    "юрга",
)


def normalize_city(value: str) -> str:
    normalized = (value or "").lower().replace("ё", "е")
    normalized = re.sub(r"[^a-zа-я0-9]+", " ", normalized)
    return normalized.strip()


def is_kemerovo_region(city: str) -> bool:
    normalized = normalize_city(city)
    if not normalized:
        return False
    if "кемеров" in normalized or "кузбасс" in normalized:
        return True
    return any(
        normalized == name
        or normalized.startswith(f"{name} ")
        or normalized.endswith(f" {name}")
        or f" {name} " in normalized
        for name in KEMEROVO_REGION_CITIES
    )


def normalize_phone_digits(raw: str) -> str:
    digits = re.sub(r"\D", "", raw or "")
    if not digits:
        return ""
    if digits.startswith("8"):
        digits = "7" + digits[1:]
    if not digits.startswith("7"):
        digits = "7" + digits
    return digits[:11]


def format_phone(raw: str) -> str:
    digits = normalize_phone_digits(raw)
    if not digits:
        return ""

    subscriber = digits[1:]
    formatted = "+7"
    if len(subscriber) > 0:
        formatted += f" ({subscriber[:3]}"
    if len(subscriber) >= 3:
        formatted += ")"
    if len(subscriber) > 3:
        formatted += f" {subscriber[3:6]}"
    if len(subscriber) > 6:
        formatted += f"-{subscriber[6:8]}"
    if len(subscriber) > 8:
        formatted += f"-{subscriber[8:10]}"
    return formatted


def is_valid_russian_phone(raw: str) -> bool:
    return bool(re.fullmatch(r"7\d{10}", normalize_phone_digits(raw)))


def make_order_number(order_id: str) -> str:
    compact = re.sub(r"[^a-zA-Z0-9]", "", order_id).upper()
    return compact[:6] or "НОВЫЙ"


def build_max_share_url(message: str) -> str:
    from urllib.parse import quote

    return "https://max.ru/:share?text=" + quote(message, safe="")


def pluralize_ru(number: int, one: str, few: str, many: str) -> str:
    mod100 = abs(number) % 100
    if 11 <= mod100 <= 14:
        return many
    mod10 = mod100 % 10
    if mod10 == 1:
        return one
    if 2 <= mod10 <= 4:
        return few
    return many


def item_unit_text(quantity: int, mode: str) -> str:
    if mode == "wholesale":
        return pluralize_ru(quantity, "короб", "короба", "коробов")
    return "шт"


def build_order_message(order: Any) -> str:
    mode = "wholesale" if getattr(order, "mode", "retail") == "wholesale" else "retail"
    order_items = list(order.items) if getattr(order, "items", None) else []
    if not order_items:
        order_items = [
            SimpleNamespace(
                product_name=order.product_name,
                product_volume=order.product_volume,
                unit_price=order.product_price,
                quantity=1,
                line_total=getattr(order, "total", 0) or order.product_price,
            )
        ]

    mode_label = "Опт (цены для магазинов)" if mode == "wholesale" else "Розница"
    lines = [
        "Заказ с сайта «Бытовая химия в Кемерово»",
        "",
        f"Режим: {mode_label}",
        "Товары:",
    ]

    for item in order_items:
        unit_text = item_unit_text(item.quantity, mode)
        price_unit = "короб" if mode == "wholesale" else "шт"
        lines.append(
            f"• {item.quantity} {unit_text} × {item.product_name} "
            f"({item.product_volume}) — {item.unit_price} ₽/{price_unit} = {item.line_total} ₽"
        )

    total = getattr(order, "total", 0) or sum(item.line_total for item in order_items)
    lines.extend(["", f"Итого: {total} ₽", "", f"Город: {order.city}"])

    if order.delivery_zone == "kemerovo":
        lines.extend(
            [
                "Доставка: по Кемерово и Кемеровской области",
                f"Адрес доставки: {order.address or ''}",
                f"Имя клиента: {order.customer_name or ''}",
            ]
        )
    else:
        lines.extend(
            [
                "Доставка: СДЭК, пункт выдачи",
                f"ФИО: {order.full_name or ''}",
                f"Ближайший адрес ПВЗ СДЭК: {order.cdek_address or ''}",
            ]
        )

    lines.extend(
        [
            f"Телефон для связи с клиентом: {order.phone}",
            "",
            f"Заказ № {make_order_number(order.id)}",
            "Оплата при получении.",
        ]
    )
    return "\n".join(lines)
