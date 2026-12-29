import { PHONE_DISPLAY, PHONE_HREF } from "../config";
import type { Product } from "../types";

type Props = {
  products: Product[];
};

export default function Hero({ products }: Props) {
  const almaz = products.find((product) => product.id === 1);
  const oven = products.find((product) => product.id === 4);
  const bath = products.find((product) => product.id === 7);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-location">
            <span className="hero-location-dot" aria-hidden="true" />
            Кемерово · опт и розница
          </p>

          <h1 id="hero-title">
            Бытовая химия в Кемерово —{" "}
            <span className="accent">опт и розница</span>
          </h1>

          <p className="hero-lead">Весь ассортимент в наличии.</p>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#catalog">
              Посмотреть каталог
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </a>
            <a className="btn btn-outline" href={PHONE_HREF}>
              <i className="fa-solid fa-phone" aria-hidden="true" />
              Позвонить {PHONE_DISPLAY}
            </a>
          </div>

          <ul className="hero-points">
            <li>
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              Прямые поставки от российского завода
            </li>
            <li>
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              Оплата при получении
            </li>
            <li>
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              Счёт и УПД для организаций
            </li>
          </ul>
        </div>

        {almaz && oven && bath && (
          <div className="hero-showcase" aria-label="Популярные товары">
            <a
              className="hero-card hero-card--small hero-card--almaz"
              href="#catalog"
              aria-label={`${almaz.name} — ${almaz.price} рублей`}
            >
              <span className="hero-card-media">
                <img
                  src={almaz.image_url}
                  alt={almaz.name}
                  width="480"
                  height="480"
                />
              </span>
              <span className="hero-card-name">{almaz.name}</span>
              <span className="hero-card-price">{almaz.price} ₽</span>
              <span className="hero-card-stock">В наличии</span>
            </a>

            <a
              className="hero-card hero-card--small hero-card--bath"
              href="#catalog"
              aria-label={`${bath.name} — ${bath.price} рублей`}
            >
              <span className="hero-card-media">
                <img
                  src={bath.image_url}
                  alt={bath.name}
                  width="480"
                  height="480"
                />
              </span>
              <span className="hero-card-name">{bath.name}</span>
              <span className="hero-card-price">{bath.price} ₽</span>
            </a>

            <a
              className="hero-card hero-card--main"
              href="#catalog"
              aria-label={`${oven.name} — ${oven.price} рублей`}
            >
              <span className="hero-card-media">
                <img
                  src={oven.image_url}
                  alt={oven.name}
                  width="700"
                  height="700"
                />
              </span>
              <span className="hero-card-name">{oven.name}</span>
              <span className="hero-card-subtitle">Для чистки духовок</span>
              <span className="hero-card-price">{oven.price} ₽</span>
              <span className="hero-card-stock">В наличии</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
