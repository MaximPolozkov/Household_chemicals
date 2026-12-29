import type { Product } from "../types";

type Props = {
  product: Product;
  onOrder: (product: Product) => void;
};

export default function ProductCard({ product, onOrder }: Props) {
  return (
    <article className="product-card">
      <div className="product-media">
        <img
          src={product.image_url}
          alt={`${product.name}, ${product.volume}`}
          width="700"
          height="700"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="product-content">
        <div className="product-meta">
          <span className="meta-pill">{product.volume}</span>
          <span className="product-box">В коробе — {product.per_box} шт</span>
        </div>

        <h4 className="product-title">{product.name}</h4>

        <div className="product-buy">
          <div className="price">
            <div className="price-main">
              <span className="price-value">{product.price}</span>
              <span className="price-currency">₽</span>
            </div>
            <span className="price-label">розница</span>
          </div>

          <button
            type="button"
            className="btn btn-max"
            onClick={() => onOrder(product)}
          >
            <i className="fa-solid fa-comment-dots" aria-hidden="true" />
            <span>Заказать в Max</span>
          </button>
        </div>
      </div>
    </article>
  );
}
