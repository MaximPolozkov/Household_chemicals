import { FULL_PRICE_URL, WHOLESALE_PRICE_URL } from "../config";

export default function Wholesale() {
  return (
    <section
      id="wholesale"
      className="wholesale-section"
      aria-labelledby="wholesale-title"
    >
      <div className="container">
        <div className="wholesale-panel">
          <div className="wholesale-copy">
            <p className="eyebrow eyebrow--light">Для магазинов</p>
            <h2 id="wholesale-title">Опт на 15% ниже розницы</h2>
            <p>
              Поставляем бытовую химию магазинам напрямую от производителя.
              Минимальная поставка — от 1 короба, по Кемерово привозим сами.
            </p>

            <div className="wholesale-facts">
              <div className="wholesale-fact">
                <strong>−15%</strong>
                <span>от розничной цены</span>
              </div>
              <div className="wholesale-fact">
                <strong>до 170 ₽</strong>
                <span>маржа с коробки</span>
              </div>
              <div className="wholesale-fact">
                <strong>от 1 короба</strong>
                <span>поставка</span>
              </div>
              <div className="wholesale-fact">
                <strong>привозим сами</strong>
                <span>по Кемерово</span>
              </div>
            </div>
          </div>

          <div className="wholesale-cta">
            <span className="wholesale-cta-icon" aria-hidden="true">
              <i className="fa-solid fa-store" />
            </span>
            <h3>Прайс для магазинов</h3>
            <p>
              Оптовые цены, рекомендованная цена на полке и маржа с каждой
              позиции — в одном файле.
            </p>

            <a
              className="btn btn-primary"
              href={WHOLESALE_PRICE_URL}
              download="Прайс-лист для магазинов.jpg"
            >
              <i className="fa-solid fa-download" aria-hidden="true" />
              Запросить оптовый прайс
            </a>
            <a
              className="btn btn-outline"
              href={FULL_PRICE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa-solid fa-file-lines" aria-hidden="true" />
              Полный каталог (PDF)
            </a>
            <small>
              Нажмите «Запросить оптовый прайс» — изображение прайса для
              магазинов скачается на устройство.
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
