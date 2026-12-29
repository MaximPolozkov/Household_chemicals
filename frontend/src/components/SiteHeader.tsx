import type { MouseEvent } from "react";
import { PHONE_DISPLAY, PHONE_HREF } from "../config";

function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest("details")?.removeAttribute("open");
}

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          className="brand"
          href="#top"
          aria-label="Бытовая химия в Кемерово — на главную"
        >
          <span className="brand-mark" aria-hidden="true">
            <i className="fa-solid fa-droplet" />
          </span>
          <span className="brand-text">
            <strong>Бытовая химия</strong>
            <span>Кемерово · опт и розница</span>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Основная навигация">
          <a href="#catalog">Каталог</a>
          <a href="#wholesale">Для магазинов</a>
          <a href="#delivery">Оплата и доставка</a>
          <a href="#about">О компании</a>
          <a href="#contacts">Контакты</a>
        </nav>

        <div className="header-actions">
          <a
            className="header-phone"
            href={PHONE_HREF}
            aria-label={`Позвонить ${PHONE_DISPLAY}`}
          >
            <i className="fa-solid fa-phone" aria-hidden="true" />
            <span>{PHONE_DISPLAY}</span>
          </a>

          <details className="mobile-menu">
            <summary aria-label="Открыть меню навигации">
              <i className="fa-solid fa-bars" aria-hidden="true" />
            </summary>
            <nav aria-label="Мобильная навигация">
              <a href="#catalog" onClick={closeMenu}>
                Каталог
              </a>
              <a href="#wholesale" onClick={closeMenu}>
                Для магазинов
              </a>
              <a href="#delivery" onClick={closeMenu}>
                Оплата и доставка
              </a>
              <a href="#about" onClick={closeMenu}>
                О компании
              </a>
              <a href="#contacts" onClick={closeMenu}>
                Контакты
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
