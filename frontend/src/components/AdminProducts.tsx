import {
  type ChangeEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createAdminProduct, fetchCatalog, uploadAdminImage } from "../api";
import type { AdminProductCreateResult, CatalogSeries } from "../types";

type Props = {
  token: string;
};

const NEW_SERIES_VALUE = "__new__";

export default function AdminProducts({ token }: Props) {
  const [series, setSeries] = useState<CatalogSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [seriesChoice, setSeriesChoice] = useState("");
  const [newSeriesTitle, setNewSeriesTitle] = useState("");
  const [productName, setProductName] = useState("");
  const [volume, setVolume] = useState("");
  const [perBox, setPerBox] = useState("");
  const [price, setPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<AdminProductCreateResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await fetchCatalog();
      setSeries(data.series);
      setSeriesChoice((current) => {
        if (current === NEW_SERIES_VALUE) return current;
        if (
          current &&
          data.series.some((item) => String(item.id) === current)
        ) {
          return current;
        }
        return data.series[0] ? String(data.series[0].id) : NEW_SERIES_VALUE;
      });
    } catch {
      setLoadError("Не удалось загрузить серии каталога. Обновите страницу.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const productsCount = useMemo(
    () => series.reduce((sum, item) => sum + item.products.length, 0),
    [series],
  );

  const previewSrc = imagePreview || imageUrl.trim();

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  }

  function handlePriceChange(value: string) {
    setPrice(value);
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 0) {
      setWholesalePrice(String(Math.round(numeric * 0.85)));
    } else {
      setWholesalePrice("");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError("");
    setCreated(null);

    if (!seriesChoice) {
      setError("Выберите серию или создайте новую.");
      return;
    }
    if (seriesChoice === NEW_SERIES_VALUE && newSeriesTitle.trim().length < 2) {
      setError("Укажите название новой серии.");
      return;
    }
    if (productName.trim().length < 2) {
      setError("Укажите название товара.");
      return;
    }
    if (volume.trim().length < 1) {
      setError("Укажите объём или фасовку.");
      return;
    }

    const perBoxNumber = Number(perBox);
    const priceNumber = Number(price);
    const wholesaleNumber = Number(wholesalePrice);

    if (!Number.isInteger(perBoxNumber) || perBoxNumber < 1) {
      setError("Укажите количество штук в коробе целым числом больше нуля.");
      return;
    }
    if (!Number.isInteger(priceNumber) || priceNumber < 1) {
      setError("Укажите розничную цену целым числом больше нуля.");
      return;
    }
    if (!Number.isInteger(wholesaleNumber) || wholesaleNumber < 1) {
      setError("Укажите оптовую цену целым числом больше нуля.");
      return;
    }
    if (!imageFile && !imageUrl.trim()) {
      setError("Загрузите фото товара или укажите ссылку на изображение.");
      return;
    }

    setSubmitting(true);
    try {
      let finalImageUrl = imageUrl.trim();
      if (imageFile) {
        const uploaded = await uploadAdminImage(token, imageFile);
        finalImageUrl = uploaded.image_url;
      }

      const result = await createAdminProduct(token, {
        series_id:
          seriesChoice === NEW_SERIES_VALUE ? null : Number(seriesChoice),
        new_series_title:
          seriesChoice === NEW_SERIES_VALUE ? newSeriesTitle.trim() : null,
        name: productName.trim(),
        volume: volume.trim(),
        per_box: perBoxNumber,
        price: priceNumber,
        wholesale_price: wholesaleNumber,
        image_url: finalImageUrl,
      });

      setCreated(result);
      setProductName("");
      setVolume("");
      setPerBox("");
      setPrice("");
      setWholesalePrice("");
      setImageUrl("");
      setImageFile(null);
      setImagePreview("");
      setNewSeriesTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadCatalog();
      setSeriesChoice(String(result.series.id));
    } catch (submitError) {
      setError(
        submitError instanceof Error && submitError.message
          ? submitError.message
          : "Не удалось добавить товар. Попробуйте ещё раз.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-products" aria-labelledby="admin-products-title">
      <div className="admin-products-head">
        <div>
          <p className="eyebrow">Каталог</p>
          <h2 id="admin-products-title">Добавить товар на главную</h2>
          <p className="admin-products-lead">
            Выберите существующую серию или создайте новую. Товар сразу появится
            в каталоге на главной странице с фото, объёмом, ценой и количеством
            в коробе.
          </p>
        </div>
        <div className="admin-products-count">
          <strong>{productsCount}</strong>
          <span>товаров в каталоге</span>
        </div>
      </div>

      {created && (
        <div className="admin-product-created" role="status">
          <span className="admin-product-created-icon" aria-hidden="true">
            <i className="fa-solid fa-check" />
          </span>
          <div>
            <strong>Товар добавлен на главную</strong>
            <p>
              «{created.product.name}» — серия «{created.series.title}».
            </p>
            <a href="/" target="_blank" rel="noopener noreferrer">
              Открыть главную страницу
              <i
                className="fa-solid fa-arrow-up-right-from-square"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      )}

      {loadError && (
        <div className="form-error" role="alert">
          {loadError}
        </div>
      )}

      <form className="admin-product-form" onSubmit={submit} noValidate>
        <div className="admin-form-row">
          <div className="admin-form-field">
            <label htmlFor="product-series">Серия</label>
            <select
              id="product-series"
              value={seriesChoice}
              onChange={(event) => setSeriesChoice(event.target.value)}
              disabled={loading}
            >
              {series.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
              <option value={NEW_SERIES_VALUE}>+ Новая серия…</option>
            </select>
          </div>

          {seriesChoice === NEW_SERIES_VALUE && (
            <div className="admin-form-field">
              <label htmlFor="product-new-series">Название новой серии</label>
              <input
                id="product-new-series"
                type="text"
                value={newSeriesTitle}
                onChange={(event) => setNewSeriesTitle(event.target.value)}
                placeholder="Например, Серия «Чистый дом»"
              />
            </div>
          )}
        </div>

        <div className="admin-form-row">
          <div className="admin-form-field admin-form-field--wide">
            <label htmlFor="product-name">Название товара</label>
            <input
              id="product-name"
              type="text"
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
              placeholder="Как на карточке товара"
            />
          </div>
        </div>

        <div className="admin-form-row admin-form-row--four">
          <div className="admin-form-field">
            <label htmlFor="product-volume">Объём / фасовка</label>
            <input
              id="product-volume"
              type="text"
              value={volume}
              onChange={(event) => setVolume(event.target.value)}
              placeholder="500 мл"
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="product-per-box">Штук в коробе</label>
            <input
              id="product-per-box"
              type="number"
              min={1}
              step={1}
              value={perBox}
              onChange={(event) => setPerBox(event.target.value)}
              placeholder="24"
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="product-price">Розничная цена, ₽</label>
            <input
              id="product-price"
              type="number"
              min={1}
              step={1}
              value={price}
              onChange={(event) => handlePriceChange(event.target.value)}
              placeholder="169"
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="product-wholesale">Оптовая цена, ₽</label>
            <input
              id="product-wholesale"
              type="number"
              min={1}
              step={1}
              value={wholesalePrice}
              onChange={(event) => setWholesalePrice(event.target.value)}
              placeholder="144"
            />
            <small>Подставляется −15% от розницы, можно изменить.</small>
          </div>
        </div>

        <div className="admin-form-row">
          <div className="admin-form-field admin-form-field--wide">
            <label htmlFor="product-image">Фото товара</label>
            <div className="admin-file-row">
              <input
                id="product-image"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
              />
              <span>или ссылка:</span>
              <input
                id="product-image-url"
                type="text"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="/images/products/01.webp или https://…"
                disabled={Boolean(imageFile)}
                aria-label="Ссылка на изображение товара"
              />
            </div>
            <small>JPG, PNG или WebP до 5 МБ.</small>
          </div>
        </div>

        {previewSrc && (
          <div className="admin-product-preview">
            <img src={previewSrc} alt="Предпросмотр фото товара" />
            <div>
              <strong>Предпросмотр</strong>
              <span>{productName || "Название товара"}</span>
              <span>
                {volume || "Объём"} · {perBox || "—"} шт в коробе
              </span>
              <span>
                {price || "—"} ₽ розница{" "}
                {wholesalePrice ? `· ${wholesalePrice} ₽ опт` : ""}
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary admin-product-submit"
          disabled={submitting || loading}
        >
          {submitting ? (
            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
          ) : (
            <i className="fa-solid fa-plus" aria-hidden="true" />
          )}
          {submitting ? "Добавляем…" : "Добавить товар на главную"}
        </button>
      </form>
    </section>
  );
}
