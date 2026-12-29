from .config import settings
from .delivery import build_max_share_url, make_order_number
from .models import Order, Product, Series


def product_to_dict(product: Product) -> dict:
    return {
        "id": product.id,
        "name": product.name,
        "volume": product.volume,
        "per_box": product.per_box,
        "price": product.price,
        "wholesale_price": product.wholesale_price,
        "image_url": product.image_url,
    }


def series_to_dict(series: Series) -> dict:
    return {
        "id": series.id,
        "slug": series.slug,
        "title": series.title,
        "nav_label": series.nav_label,
        "products": [product_to_dict(product) for product in series.products],
    }


def order_item_to_dict(item) -> dict:
    return {
        "product_id": item.product_id,
        "product_name": item.product_name,
        "product_volume": item.product_volume,
        "per_box": item.per_box,
        "retail_price": item.retail_price,
        "unit_price": item.unit_price,
        "quantity": item.quantity,
        "unit": item.unit,
        "line_total": item.line_total,
    }


def order_items_for(order: Order) -> list[dict]:
    if order.items:
        return [order_item_to_dict(item) for item in order.items]

    # Старые заказы, созданные до появления корзины.
    return [
        {
            "product_id": order.product_id,
            "product_name": order.product_name,
            "product_volume": order.product_volume,
            "per_box": 0,
            "retail_price": order.product_price,
            "unit_price": order.product_price,
            "quantity": 1,
            "unit": "шт",
            "line_total": order.total or order.product_price,
        }
    ]


def order_public(order: Order) -> dict:
    items = order_items_for(order)
    return {
        "ok": True,
        "order_id": order.id,
        "order_number": make_order_number(order.id),
        "zone": order.delivery_zone,
        "phone": order.phone,
        "mode": order.mode,
        "total": order.total or sum(item["line_total"] for item in items),
        "items": items,
        "message": order.message,
        "share_url": build_max_share_url(order.message),
        "max_delivered": order.max_delivered,
        "max_bot_url": settings.MAX_BOT_URL or None,
    }


def order_admin(order: Order) -> dict:
    items = order_items_for(order)
    return {
        "id": order.id,
        "order_number": make_order_number(order.id),
        "request_id": order.request_id,
        "product_id": order.product_id,
        "product_name": order.product_name,
        "product_volume": order.product_volume,
        "product_price": order.product_price,
        "city": order.city,
        "delivery_zone": order.delivery_zone,
        "address": order.address,
        "customer_name": order.customer_name,
        "full_name": order.full_name,
        "cdek_address": order.cdek_address,
        "phone": order.phone,
        "mode": order.mode,
        "total": order.total or sum(item["line_total"] for item in items),
        "items": items,
        "message": order.message,
        "status": order.status,
        "max_delivered": order.max_delivered,
        "max_error": order.max_error,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "updated_at": order.updated_at.isoformat() if order.updated_at else None,
    }
