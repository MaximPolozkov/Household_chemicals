export default function Advantages() {
  return (
    <section className="advantages" aria-label="Преимущества">
      <div className="container">
        <div className="advantages-grid">
          <article className="advantage-card">
            <span className="advantage-icon" aria-hidden="true">
              <i className="fa-solid fa-money-bill-wave" />
            </span>
            <div>
              <h3>Оплата при получении</h3>
              <p>Наличные или перевод, когда заказ уже у вас.</p>
            </div>
          </article>

          <article className="advantage-card">
            <span className="advantage-icon" aria-hidden="true">
              <i className="fa-solid fa-truck-fast" />
            </span>
            <div>
              <h3>Доставка по Кемерово</h3>
              <p>Доставка бесплатная. Привозим сами.</p>
            </div>
          </article>

          <article className="advantage-card">
            <span className="advantage-icon" aria-hidden="true">
              <i className="fa-solid fa-box-open" />
            </span>
            <div>
              <h3>Отправка по России</h3>
              <p>СДЭК с наложенным платежом.</p>
            </div>
          </article>

          <article className="advantage-card">
            <span className="advantage-icon" aria-hidden="true">
              <i className="fa-solid fa-file-invoice" />
            </span>
            <div>
              <h3>Документы для организаций</h3>
              <p>Счёт и УПД.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
