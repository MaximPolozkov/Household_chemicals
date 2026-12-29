from uuid import uuid4

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..delivery import (
    build_order_message,
    format_phone,
    is_kemerovo_region,
    is_valid_russian_phone,
)
from ..max_delivery import deliver_order_to_max
from ..models import Order, OrderItem, Product
from ..schemas import OrderCreateRequest
from ..serializers import order_public

router = APIRouter(prefix="/api", tags=["orders"])


def error_response(status_code: int, message: str) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={"ok": False, "error": message})


@router.post("/orders")
async def create_order(payload: OrderCreateRequest, db: Session = Depends(get_db)):
    existing = db.scalar(select(Order).where(Order.request_id == payload.request_id))
    if existing is not None:
        return order_public(existing)

    merged_items: list[tuple[int, int]] = []
    item_positions: dict[int, int] = {}
    for requested in payload.items:
        if requested.product_id in item_positions:
            position = item_positions[requested.product_id]
            old_quantity = merged_items[position][1]
            merged_items[position] = (
                requested.product_id,
                min(999, old_quantity + requested.quantity),
            )
        else:
            item_positions[requested.product_id] = len(merged_items)
            merged_items.append((requested.product_id, requested.quantity))

    if not merged_items:
        return error_response(422, "Добавьте хотя бы один товар в заказ.")

    city = payload.city.strip()
    if len(city) < 2:
        return error_response(422, "Укажите город доставки.")

    local = is_kemerovo_region(city)
    zone = "kemerovo" if local else "cdek"
    address = payload.address.strip()
    customer_name = payload.customer_name.strip()
    full_name = payload.full_name.strip()
    cdek_address = payload.cdek_address.strip()

    if local:
        if len(address) < 5:
            return error_response(422, "Укажите адрес доставки: улицу, дом и квартиру.")
        if len(customer_name) < 2:
            return error_response(422, "Укажите имя клиента.")
    else:
        if len(full_name.split()) < 3:
            return error_response(422, "Укажите фамилию, имя и отчество полностью.")
        if len(cdek_address) < 5:
            return error_response(422, "Укажите ближайший адрес пункта выдачи СДЭК.")

    if not is_valid_russian_phone(payload.phone):
        return error_response(422, "Укажите телефон в российском формате: +7 (___) ___-__-__.")

    order_items: list[OrderItem] = []
    for sort_order, (product_id, quantity) in enumerate(merged_items, start=1):
        product = db.get(Product, product_id)
        if product is None:
            return error_response(
                404,
                "Один из товаров не найден. Обновите страницу и попробуйте ещё раз.",
            )

        if payload.mode == "wholesale":
            unit_price = product.wholesale_price or round(product.price * 0.85)
            unit = "короб"
        else:
            unit_price = product.price
            unit = "шт"

        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                product_volume=product.volume,
                per_box=product.per_box,
                retail_price=product.price,
                unit_price=unit_price,
                quantity=quantity,
                unit=unit,
                line_total=unit_price * quantity,
                sort_order=sort_order,
            )
        )

    first_item = order_items[0]
    total = sum(item.line_total for item in order_items)

    order = Order(
        id=uuid4().hex,
        request_id=payload.request_id,
        product_id=first_item.product_id,
        product_name=first_item.product_name,
        product_volume=first_item.product_volume,
        product_price=first_item.retail_price,
        city=city,
        delivery_zone=zone,
        address=address if local else None,
        customer_name=customer_name if local else None,
        full_name=None if local else full_name,
        cdek_address=None if local else cdek_address,
        phone=format_phone(payload.phone),
        mode=payload.mode,
        total=total,
        message="",
        status="new",
    )
    order.items = order_items
    db.add(order)
    db.flush()
    order.message = build_order_message(order)
    db.commit()
    db.refresh(order)

    delivered, max_error = await deliver_order_to_max(db, order.message)
    order.max_delivered = delivered
    order.max_error = max_error
    db.commit()
    db.refresh(order)

    return order_public(order)
