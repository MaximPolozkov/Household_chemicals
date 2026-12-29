export default function Delivery() {
  return (
    <section
      id="delivery"
      className="section delivery-section"
      aria-labelledby="delivery-title"
    >
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Оплата и доставка</p>
          <h2 id="delivery-title">Получить заказ удобно</h2>
          <p className="section-lead">
            По Кемерово привозим сами, по России отправляем СДЭК. Онлайн-оплаты
            на сайте нет — заказ оплачивается при получении.
          </p>
        </div>

        <div className="delivery-grid">
          <article className="info-panel info-panel--feature">
            <span className="panel-icon" aria-hidden="true">
              <i className="fa-solid fa-truck-fast" />
            </span>
            <h3>По Кемерово</h3>
            <p>Привозим сами.</p>
            <ul className="check-list">
              <li>
                <i className="fa-solid fa-check" aria-hidden="true" />
                <span>
                  <strong>Доставка бесплатная.</strong>
                </span>
              </li>
            </ul>
          </article>

          <article className="info-panel">
            <span className="panel-icon" aria-hidden="true">
              <i className="fa-solid fa-box-open" />
            </span>
            <h3>По России</h3>
            <p>
              Отправка СДЭК с наложенным платежом. Оплата при получении в пункте
              выдачи.
            </p>
          </article>

          <article className="info-panel">
            <span className="panel-icon" aria-hidden="true">
              <i className="fa-solid fa-money-bill-wave" />
            </span>
            <h3>Оплата</h3>
            <p>Наличные или перевод при получении.</p>
            <p className="muted-note">
              Предоплата — только для организаций по счёту.
            </p>
          </article>

          <article className="info-panel">
            <span className="panel-icon" aria-hidden="true">
              <i className="fa-solid fa-file-invoice" />
            </span>
            <h3>Документы</h3>
            <p>Для организаций подготовим счёт и УПД.</p>
          </article>
        </div>

        <p className="delivery-note">
          <i className="fa-solid fa-circle-info" aria-hidden="true" />
          <span>
            Онлайн-оплата на сайте не подключена — заказ оформляется по телефону
            или в Max.
          </span>
        </p>
      </div>
    </section>
  );
}
