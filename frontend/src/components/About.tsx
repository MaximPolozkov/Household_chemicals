export default function About() {
  return (
    <section
      id="about"
      className="section about-section"
      aria-labelledby="about-title"
    >
      <div className="container about-grid">
        <div className="about-copy">
          <p className="eyebrow">О компании</p>
          <h2 id="about-title">
            Бытовая химия напрямую от завода-производителя
          </h2>
          <p>
            ИП Полозков Максим Владимирович — продажа бытовой химии оптом и в
            розницу в Кемерово. Возим товар напрямую от российского
            завода-производителя.
          </p>
          <p>
            Весь товар со штрихкодами и документами: его удобно ставить на
            полку, а организациям — закупать по счёту с УПД.
          </p>

          <div className="about-tags">
            <span>
              <i className="fa-solid fa-check" aria-hidden="true" />
              22 позиции в каталоге
            </span>
            <span>
              <i className="fa-solid fa-check" aria-hidden="true" />
              Опт и розница
            </span>
            <span>
              <i className="fa-solid fa-check" aria-hidden="true" />
              Кемерово и вся Россия
            </span>
          </div>
        </div>

        <div className="about-side">
          <article className="about-card">
            <span className="about-card-label">Продавец</span>
            <strong>ИП Полозков М.В.</strong>
            <p>Кемерово</p>
          </article>
          <article className="about-card about-card--blue">
            <span className="about-card-label">Документы</span>
            <strong>Счёт и УПД</strong>
            <p>для организаций</p>
          </article>
        </div>
      </div>
    </section>
  );
}
