from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Order, Product, Series
from ..schemas import AdminLoginRequest, OrderUpdateRequest, ProductCreateRequest
from ..security import create_admin_token, require_admin, verify_admin_credentials
from ..serializers import order_admin, product_to_dict
from ..slug import slugify_ru

router = APIRouter(prefix="/api/admin", tags=["admin"])

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}
MAX_IMAGE_SIZE = 5 * 1024 * 1024


@router.post("/login")
def admin_login(payload: AdminLoginRequest):
    if not verify_admin_credentials(payload.login, payload.password):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    return {"token": create_admin_token()}


@router.get("/orders", dependencies=[Depends(require_admin)])
def list_orders(
    status: str | None = Query(default=None),
    limit: int = Query(default=200, ge=1, le=500),
    db: Session = Depends(get_db),
):
    query = select(Order).order_by(Order.created_at.desc()).limit(limit)
    if status in {"new", "contacted", "completed"}:
        query = query.where(Order.status == status)
    orders = db.scalars(query).all()

    counts = {"new": 0, "contacted": 0, "completed": 0}
    rows = db.execute(select(Order.status, func.count(Order.id)).group_by(Order.status)).all()
    for order_status, count in rows:
        if order_status in counts:
            counts[order_status] = count

    return {"orders": [order_admin(order) for order in orders], "counts": counts}


@router.patch("/orders/{order_id}", dependencies=[Depends(require_admin)])
def update_order(order_id: str, payload: OrderUpdateRequest, db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Заказ не найден")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return {"order": order_admin(order)}


@router.post("/upload-image", dependencies=[Depends(require_admin)])
async def upload_product_image(file: UploadFile = File(...)):
    extension = ALLOWED_IMAGE_TYPES.get(file.content_type or "")
    if extension is None:
        raise HTTPException(
            status_code=400,
            detail="Поддерживаются изображения JPG, PNG и WebP.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Файл изображения пустой.")
    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=413, detail="Максимальный размер файла — 5 МБ.")

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{extension}"
    (upload_dir / filename).write_bytes(content)
    return {"image_url": f"/uploads/{filename}"}


@router.post("/products", dependencies=[Depends(require_admin)])
def create_product(payload: ProductCreateRequest, db: Session = Depends(get_db)):
    series: Series | None = None

    if payload.new_series_title and payload.new_series_title.strip():
        title = payload.new_series_title.strip()
        duplicate = db.scalar(
            select(Series).where(func.lower(Series.title) == title.lower())
        )
        if duplicate is not None:
            raise HTTPException(
                status_code=409,
                detail="Серия с таким названием уже есть — выберите её из списка.",
            )

        max_series_id = db.scalar(select(func.max(Series.id))) or 0
        max_sort_order = db.scalar(select(func.max(Series.sort_order))) or 0
        base_slug = slugify_ru(title)
        slug = base_slug
        suffix = 2
        while db.scalar(select(Series.id).where(Series.slug == slug)) is not None:
            slug = f"{base_slug[:65]}-{suffix}"
            suffix += 1

        series = Series(
            id=max_series_id + 1,
            slug=slug,
            title=title,
            nav_label=title,
            sort_order=max_sort_order + 1,
        )
        db.add(series)
        db.flush()
    elif payload.series_id is not None:
        series = db.get(Series, payload.series_id)
        if series is None:
            raise HTTPException(status_code=404, detail="Серия не найдена.")
    else:
        raise HTTPException(
            status_code=422,
            detail="Выберите существующую серию или укажите название новой.",
        )

    max_product_id = db.scalar(select(func.max(Product.id))) or 0
    max_product_sort = db.scalar(
        select(func.max(Product.sort_order)).where(Product.series_id == series.id)
    ) or 0
    wholesale_price = payload.wholesale_price or round(payload.price * 0.85)

    product = Product(
        id=max_product_id + 1,
        series_id=series.id,
        name=payload.name.strip(),
        volume=payload.volume.strip(),
        per_box=payload.per_box,
        price=payload.price,
        wholesale_price=wholesale_price,
        image_url=payload.image_url.strip(),
        sort_order=max_product_sort + 1,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    db.refresh(series)

    return {
        "ok": True,
        "product": product_to_dict(product),
        "series": {
            "id": series.id,
            "slug": series.slug,
            "title": series.title,
            "nav_label": series.nav_label,
        },
    }
