import { MAX_URL, PHONE_DISPLAY, PHONE_HREF } from "../config";

export default function Contacts() {
  return (
    <section
      id="contacts"
      className="section contacts-section"
      aria-labelledby="contacts-title"
    >
      <div className="container contacts-grid">
        <div className="contacts-copy">
          <p className="eyebrow">Контакты</p>
          <h2 id="contacts-title">Оформим заказ по телефону или в Max</h2>
          <p>
            Позвоните или напишите — подскажем наличие, соберём заказ и
            рассчитаем доставку.
          </p>

          <div className="contact-phone-box">
            <span className="contact-phone-label">Телефон и Max</span>
            <a className="contact-phone" href={PHONE_HREF}>
              {PHONE_DISPLAY}
            </a>
          </div>

          <div className="contact-actions">
            <a
              className="btn btn-primary"
              href={MAX_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa-solid fa-comment-dots" aria-hidden="true" />
              Написать в Max
            </a>
            <a className="btn btn-outline" href={PHONE_HREF}>
              <i className="fa-solid fa-phone" aria-hidden="true" />
              Позвонить
            </a>
          </div>
        </div>

        <div className="contact-info-grid">
          <article className="contact-card contact-card--wide">
            <span className="contact-card-icon" aria-hidden="true">
              <i className="fa-solid fa-location-dot" />
            </span>
            <div>
              <h3>Город</h3>
              <p className="contact-card-value">Кемерово</p>
              <p>
                Доставка по городу — привозим сами. Отправка по России — СДЭК.
              </p>
            </div>
          </article>

          <article className="contact-card">
            <span className="contact-card-icon" aria-hidden="true">
              <i className="fa-solid fa-clock" />
            </span>
            <div>
              <h3>Часы приёма заказов</h3>
              <p className="contact-card-value">Ежедневно, 9:00–20:00</p>
              <p>Звонок или сообщение в Max.</p>
            </div>
          </article>

          <article className="contact-card">
            <span className="contact-card-icon" aria-hidden="true">
              <i className="fa-solid fa-user-tie" />
            </span>
            <div>
              <h3>Продавец</h3>
              <p className="contact-card-value">ИП Полозков М.В.</p>
              <p>Бытовая химия оптом и в розницу.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
