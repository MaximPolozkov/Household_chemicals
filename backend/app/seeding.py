from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .catalog_data import CATALOG_DATA, WHOLESALE_PRICES
from .models import Product, Series


def seed_catalog(db: Session) -> None:
    for series_order, series_data in enumerate(CATALOG_DATA, start=1):
        series = db.get(Series, series_data["id"])
        if series is None:
            series = Series(id=series_data["id"])
            db.add(series)

        series.slug = series_data["slug"]
        series.title = series_data["title"]
        series.nav_label = series_data["nav_label"]
        series.sort_order = series_order

        for product_order, product_data in enumerate(series_data["products"], start=1):
            product = db.get(Product, product_data["id"])
            if product is None:
                product = Product(id=product_data["id"])
                db.add(product)

            product.series_id = series.id
            product.name = product_data["name"]
            product.volume = product_data["volume"]
            product.per_box = product_data["per_box"]
            product.price = product_data["price"]
            product.wholesale_price = WHOLESALE_PRICES.get(
                product_data["id"], round(product_data["price"] * 0.85)
            )
            product.image_url = product_data["image_url"]
            product.sort_order = product_order

    db.commit()


def seed_catalog_if_empty(db: Session) -> None:
    products_count = db.scalar(select(func.count()).select_from(Product)) or 0
    if products_count == 0:
        seed_catalog(db)
