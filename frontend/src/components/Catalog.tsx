import ProductCard from "./ProductCard";
import {
  FULL_PRICE_URL,
  PHONE_DISPLAY,
  PHONE_HREF,
  RETAIL_PRICE_URL,
} from "../config";
import type { CatalogSeries, Product } from "../types";

type Props = {
  series: CatalogSeries[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  onOrder: (product: Product) => void;
};

function productCountLabel(count: number) {
  const lastTwo = count % 100;
  const lastOne = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return `${count} товаров`;
  if (lastOne === 1) return `${count} товар`;
  if (lastOne >= 2 && lastOne <= 4) return `${count} товара`;
  return `${count} товаров`;
}

export default function Catalog({
  series,
  loading,
  error,
  onRetry,
  onOrder,
}: Props) {
  return (
    <section
      id="catalog"
      className="section catalog-section"
      aria-labelledby="catalog-title"
    >
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Каталог</p>
          <h2 id="catalog-title">Бытовая химия в наличии</h2>
          <p className="section-lead">
            22 позиции розничного ассортимента. У каждой карточки указаны объём,
            количество штук в коробе и розничная цена.
          </p>
        </div>

        <div className="price-bar">
          <div className="price-bar-copy">
            <span className="price-bar-icon" aria-hidden="true">
              <i className="fa-solid fa-file-lines" />
            </span>
            <div>
              <strong>Прайс-листы</strong>
              <span>Полный прайс и розничные цены — в один клик</span>
            </div>
          </div>

          <div className="price-bar-actions">
            <a
              className="btn btn-primary"
              href={FULL_PRICE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i
                className="fa-solid fa-arrow-up-right-from-square"
                aria-hidden="true"
              />
              Полный каталог (PDF)
            </a>
            <a
              className="btn btn-outline"
              href={RETAIL_PRICE_URL}
              download="Прайс-лист в розницу.jpg"
            >
              <i className="fa-solid fa-download" aria-hidden="true" />
              Скачать прайс-лист в розницу
            </a>
          </div>
        </div>

        {series.length > 0 && (
          <nav className="series-nav" aria-label="Серии товаров">
            {series.map((item) => (
              <a
                key={item.id}
                className="series-chip"
                href={`#series-${item.slug}`}
              >
                {item.nav_label}
              </a>
            ))}
          </nav>
        )}

        {loading && (
          <div className="catalog-state" role="status">
            <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
            <p>Загружаем каталог…</p>
          </div>
        )}

        {!loading && error && (
          <div className="catalog-state catalog-state--error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-outline" onClick={onRetry}>
              Попробовать снова
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="catalog-groups">
            {series.map((item, index) => (
              <section
                key={item.id}
                id={`series-${item.slug}`}
                className="series-group"
                aria-labelledby={`series-title-${item.slug}`}
              >
                <header className="series-header">
                  <div className="series-title-wrap">
                    <span className="series-index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 id={`series-title-${item.slug}`}>{item.title}</h3>
                  </div>
                  <span className="series-count">
                    {productCountLabel(item.products.length)}
                  </span>
                </header>

                <div className="product-grid">
                  {item.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOrder={onOrder}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="catalog-note">
          <i className="fa-solid fa-circle-info" aria-hidden="true" />
          <p>
            Цены розничные. Наличие и условия опта уточняйте по телефону{" "}
            <a href={PHONE_HREF}>{PHONE_DISPLAY}</a> или в Max.
          </p>
        </div>
      </div>
    </section>
  );
}
