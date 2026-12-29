from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine


def ensure_schema(engine: Engine) -> None:
    """Добавляет новые поля в уже существующую БД без Alembic.

    create_all создаёт только отсутствующие таблицы, но не меняет старые.
    Эти ALTER-команды безопасны для PostgreSQL и SQLite.
    """
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())
    statements: list[str] = []

    if "products" in tables:
        product_columns = {column["name"] for column in inspector.get_columns("products")}
        if "wholesale_price" not in product_columns:
            statements.append(
                "ALTER TABLE products ADD COLUMN wholesale_price INTEGER NOT NULL DEFAULT 0"
            )

    if "orders" in tables:
        order_columns = {column["name"] for column in inspector.get_columns("orders")}
        if "mode" not in order_columns:
            statements.append(
                "ALTER TABLE orders ADD COLUMN mode VARCHAR(20) NOT NULL DEFAULT 'retail'"
            )
        if "total" not in order_columns:
            statements.append(
                "ALTER TABLE orders ADD COLUMN total INTEGER NOT NULL DEFAULT 0"
            )

    if statements:
        with engine.begin() as connection:
            for statement in statements:
                connection.execute(text(statement))
