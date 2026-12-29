from sqlalchemy import func, select

from app.database import Base, SessionLocal, engine
from app.models import Product, Series
from app.schema import ensure_schema
from app.seeding import seed_catalog


def main() -> None:
    Base.metadata.create_all(bind=engine)
    ensure_schema(engine)
    db = SessionLocal()
    try:
        seed_catalog(db)
        series_count = db.scalar(select(func.count()).select_from(Series)) or 0
        products_count = db.scalar(select(func.count()).select_from(Product)) or 0
        print(f"Каталог загружен: {series_count} серий, {products_count} товаров.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
