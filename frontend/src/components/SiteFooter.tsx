import { Link } from "react-router-dom";
import { MAX_URL, PHONE_DISPLAY, PHONE_HREF } from "../config";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <a
            className="brand brand--footer"
            href="#top"
            aria-label="Бытовая химия в Кемерово — наверх"
          >
            <span className="brand-mark" aria-hidden="true">
              <i className="fa-solid fa-droplet" />
            </span>
            <span className="brand-text">
              <strong>Бытовая химия</strong>
              <span>Кемерово · опт и розница</span>
            </span>
          </a>
          <p>
            Прямые поставки бытовой химии от российского завода-производителя.
            Доставка по Кемерово и отправка по России.
          </p>
        </div>

        <nav className="footer-nav" aria-label="Навигация в подвале">
          <a href="#catalog">Каталог</a>
          <a href="#wholesale">Для магазинов</a>
          <a href="#delivery">Оплата и доставка</a>
          <a href="#about">О компании</a>
          <a href="#contacts">Контакты</a>
        </nav>

        <div className="footer-contact">
          <a className="footer-phone" href={PHONE_HREF}>
            {PHONE_DISPLAY}
          </a>
          <a
            className="footer-max"
            href={MAX_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fa-solid fa-comment-dots" aria-hidden="true" />
            Написать в Max
          </a>
          <span className="footer-city">
            <i className="fa-solid fa-location-dot" aria-hidden="true" />
            Кемерово
          </span>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 ИП Полозков М.В.</span>
        <span>Информация на сайте не является публичной офертой.</span>
        <Link className="footer-admin-link" to="/admin">
          Для администратора
        </Link>
      </div>
    </footer>
  );
}
