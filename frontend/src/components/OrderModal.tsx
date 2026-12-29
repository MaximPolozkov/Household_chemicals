import {
  type ChangeEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createOrder } from "../api";
import {
  formatPhoneInput,
  isKemerovoRegion,
  isValidRussianPhone,
  makeRequestId,
} from "../lib/order";
import type { OrderSuccess, Product } from "../types";

type Props = {
  product: Product | null;
  products: Product[];
  onClose: () => void;
};

type Mode = "retail" | "wholesale";

type CartItem = {
  product: Product;
  quantity: number;
};

function getUnitPrice(product: Product, mode: Mode) {
  if (mode === "retail") return product.price;
  return product.wholesale_price || Math.round(product.price * 0.85);
}

function getUnitShort(mode: Mode) {
  return mode === "wholesale" ? "короб" : "шт";
}

function clampQuantity(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(999, Math.max(1, Math.trunc(value)));
}

function productMatches(product: Product, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    product.name.toLowerCase().includes(normalized) ||
    product.volume.toLowerCase().includes(normalized)
  );
}

export default function OrderModal({ product, products, onClose }: Props) {
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [fullName, setFullName] = useState("");
  const [cdekAddress, setCdekAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState<OrderSuccess | null>(null);
  const [requestId, setRequestId] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  const [mode, setMode] = useState<Mode>("retail");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");

  const cityInputRef = useRef<HTMLInputElement>(null);

  const local = isKemerovoRegion(city);

  useEffect(() => {
    if (!product) return;
    setCart([{ product, quantity: 1 }]);
    setMode("retail");
    setPickerOpen(false);
    setPickerSearch("");
    setCity("");
    setAddress("");
    setCustomerName("");
    setFullName("");
    setCdekAddress("");
    setPhone("");
    setErrors({});
    setSubmitting(false);
    setServerError("");
    setResult(null);
    setCopyStatus("idle");
    setRequestId(makeRequestId());

    const timer = window.setTimeout(() => cityInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [product?.id]);

  const close = useCallback(() => {
    if (!submitting) onClose();
  }, [onClose, submitting]);

  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = "hidden";
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeydown);
    return () => {
      window.removeEventListener("keydown", onKeydown);
      document.body.style.overflow = "";
    };
  }, [product, close]);

  const total = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + getUnitPrice(item.product, mode) * item.quantity,
        0,
      ),
    [cart, mode],
  );

  const filteredProducts = useMemo(
    () => products.filter((item) => productMatches(item, pickerSearch)),
    [products, pickerSearch],
  );

  if (!product) return null;

  function clearFieldError(key: string) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function onPhoneChange(event: ChangeEvent<HTMLInputElement>) {
    setPhone(formatPhoneInput(event.target.value));
    clearFieldError("phone");
  }

  function updateQuantity(productId: number, nextValue: number) {
    const quantity = clampQuantity(nextValue);
    setCart((current) =>
      current.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    );
  }

  function addProduct(nextProduct: Product) {
    setCart((current) => {
      if (current.some((item) => item.product.id === nextProduct.id))
        return current;
      return [...current, { product: nextProduct, quantity: 1 }];
    });
  }

  function removeProduct(productId: number) {
    setCart((current) => {
      if (current.length <= 1) return current;
      return current.filter((item) => item.product.id !== productId);
    });
  }

  function validate() {
    const next: Record<string, string> = {};
    if (city.trim().length < 2) next.city = "Укажите город доставки.";
    if (cart.length === 0) next.cart = "Добавьте хотя бы один товар.";

    if (local) {
      if (address.trim().length < 5) {
        next.address = "Укажите адрес доставки: улицу, дом и квартиру.";
      }
      if (customerName.trim().length < 2)
        next.customerName = "Укажите имя клиента.";
    } else {
      if (fullName.trim().split(/\s+/).filter(Boolean).length < 3) {
        next.fullName = "Укажите фамилию, имя и отчество полностью.";
      }
      if (cdekAddress.trim().length < 5) {
        next.cdekAddress = "Укажите ближайший адрес пункта выдачи СДЭК.";
      }
    }

    if (!isValidRussianPhone(phone)) {
      next.phone = "Укажите телефон в российском формате: +7 (___) ___-__-__.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product || submitting) return;

    setServerError("");
    if (!validate()) return;

    const currentRequestId = requestId || makeRequestId();
    if (!requestId) setRequestId(currentRequestId);

    setSubmitting(true);
    try {
      const response = await createOrder({
        request_id: currentRequestId,
        mode,
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        city: city.trim(),
        address: local ? address.trim() : "",
        customer_name: local ? customerName.trim() : "",
        full_name: local ? "" : fullName.trim(),
        cdek_address: local ? "" : cdekAddress.trim(),
        phone,
      });
      setResult(response);
    } catch (error) {
      setServerError(
        error instanceof Error && error.message
          ? error.message
          : "Не удалось отправить заказ. Проверьте соединение и попробуйте ещё раз или позвоните по телефону 8-923-483-63-61.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyMessage() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <div
      className="order-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="order-modal">
        <div className="order-modal-header">
          <div>
            <p className="eyebrow order-modal-eyebrow">Оформление заказа</p>
            <h2 id="order-modal-title">
              {result
                ? result.max_delivered
                  ? "Заказ отправлен в Max"
                  : "Заказ сформирован"
                : "Заказать в Max"}
            </h2>
          </div>
          <button
            type="button"
            className="order-close"
            aria-label="Закрыть форму заказа"
            onClick={close}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        <div className="order-modal-body">
          {!result ? (
            <>
              <div className="order-mode-block">
                <div className="order-mode-head">
                  <span className="order-mode-label">Тип цен</span>
                  <span className="order-mode-hint">
                    {mode === "wholesale"
                      ? "Опт — цены из прайс-листа для магазинов"
                      : "Розница — цена за штуку"}
                  </span>
                </div>
                <div
                  className="order-mode-switch"
                  role="group"
                  aria-label="Тип цен"
                >
                  <button
                    type="button"
                    className={`order-mode-btn ${mode === "retail" ? "is-active" : ""}`}
                    aria-pressed={mode === "retail"}
                    onClick={() => setMode("retail")}
                  >
                    Розница
                  </button>
                  <button
                    type="button"
                    className={`order-mode-btn ${mode === "wholesale" ? "is-active" : ""}`}
                    aria-pressed={mode === "wholesale"}
                    onClick={() => setMode("wholesale")}
                  >
                    Опт <span>−15%</span>
                  </button>
                </div>
              </div>

              <div className="order-items">
                {cart.map((item, index) => {
                  const unitPrice = getUnitPrice(item.product, mode);
                  const lineTotal = unitPrice * item.quantity;
                  const unitShort = getUnitShort(mode);
                  return (
                    <article className="order-item" key={item.product.id}>
                      <div className="order-item-image">
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          width="120"
                          height="120"
                        />
                      </div>

                      <div className="order-item-info">
                        <strong>{item.product.name}</strong>
                        <span className="order-item-meta">
                          {item.product.volume} · {item.product.per_box} шт в
                          коробе
                        </span>
                        <span className="order-item-price">
                          {unitPrice} ₽ / {unitShort}
                        </span>
                      </div>

                      <div className="order-item-controls">
                        <div className="order-qty">
                          <button
                            type="button"
                            aria-label={`Уменьшить количество: ${item.product.name}`}
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={999}
                            step={1}
                            value={item.quantity}
                            aria-label={`Количество: ${item.product.name}`}
                            onChange={(event) =>
                              updateQuantity(
                                item.product.id,
                                Number(event.target.value),
                              )
                            }
                          />
                          <button
                            type="button"
                            aria-label={`Увеличить количество: ${item.product.name}`}
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            disabled={item.quantity >= 999}
                          >
                            +
                          </button>
                        </div>
                        <span className="order-item-unit">{unitShort}</span>
                        <strong className="order-item-total">
                          {lineTotal} ₽
                        </strong>
                        {index > 0 && (
                          <button
                            type="button"
                            className="order-item-remove"
                            aria-label={`Удалить ${item.product.name}`}
                            onClick={() => removeProduct(item.product.id)}
                          >
                            <i
                              className="fa-solid fa-trash-can"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                className="order-add-btn"
                onClick={() => setPickerOpen((open) => !open)}
                aria-expanded={pickerOpen}
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                Добавить ещё товар
              </button>

              {pickerOpen && (
                <div className="order-picker">
                  <div className="order-picker-head">
                    <strong>Выберите товар из каталога</strong>
                    <button
                      type="button"
                      className="order-picker-close"
                      aria-label="Закрыть выбор товара"
                      onClick={() => setPickerOpen(false)}
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="order-picker-search">
                    <i
                      className="fa-solid fa-magnifying-glass"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={pickerSearch}
                      onChange={(event) => setPickerSearch(event.target.value)}
                      placeholder="Поиск по названию или объёму"
                      aria-label="Поиск товара в каталоге"
                    />
                  </div>

                  <div className="order-picker-list">
                    {filteredProducts.map((item) => {
                      const inCart = cart.some(
                        (cartItem) => cartItem.product.id === item.id,
                      );
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className="order-picker-item"
                          onClick={() => addProduct(item)}
                          disabled={inCart}
                        >
                          <img
                            src={item.image_url}
                            alt=""
                            width="80"
                            height="80"
                            loading="lazy"
                          />
                          <span className="order-picker-name">
                            {item.name}
                            <small>{item.volume}</small>
                          </span>
                          <span className="order-picker-price">
                            {getUnitPrice(item, mode)} ₽
                            <small>/ {getUnitShort(mode)}</small>
                          </span>
                          <span className="order-picker-add">
                            {inCart ? (
                              "В заказе"
                            ) : (
                              <i
                                className="fa-solid fa-plus"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                    {filteredProducts.length === 0 && (
                      <p className="order-picker-empty">
                        Ничего не найдено. Попробуйте другое название.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="order-total">
                <div>
                  <span>Итого</span>
                  <small>
                    {mode === "wholesale"
                      ? "Опт, цены для магазинов"
                      : "Розница, цена за штуку"}
                  </small>
                </div>
                <strong>{total} ₽</strong>
              </div>

              <form className="order-form" noValidate onSubmit={submit}>
                <div className="form-field">
                  <label htmlFor="order-city">
                    Город доставки <span className="form-required">*</span>
                  </label>
                  <input
                    id="order-city"
                    ref={cityInputRef}
                    value={city}
                    onChange={(event) => {
                      setCity(event.target.value);
                      clearFieldError("city");
                    }}
                    type="text"
                    name="city"
                    autoComplete="address-level2"
                    placeholder="Например, Кемерово или Новосибирск"
                    aria-invalid={Boolean(errors.city)}
                  />
                  {city.trim() && (
                    <p
                      className={`order-zone-note ${
                        local
                          ? "order-zone-note--local"
                          : "order-zone-note--cdek"
                      }`}
                    >
                      {local ? (
                        <i
                          className="fa-solid fa-truck-fast"
                          aria-hidden="true"
                        />
                      ) : (
                        <i
                          className="fa-solid fa-box-open"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {local
                          ? "Кемерово и Кемеровская область — доставим сами."
                          : "Другой город — отправка СДЭК, оплата при получении в пункте выдачи."}
                      </span>
                    </p>
                  )}
                  {errors.city && (
                    <p className="field-error" role="alert">
                      {errors.city}
                    </p>
                  )}
                </div>

                {local ? (
                  <>
                    <div className="form-field">
                      <label htmlFor="order-address">
                        Адрес доставки <span className="form-required">*</span>
                      </label>
                      <textarea
                        id="order-address"
                        value={address}
                        onChange={(event) => {
                          setAddress(event.target.value);
                          clearFieldError("address");
                        }}
                        name="address"
                        rows={2}
                        autoComplete="street-address"
                        placeholder="Улица, дом, квартира"
                        aria-invalid={Boolean(errors.address)}
                      />
                      {errors.address && (
                        <p className="field-error" role="alert">
                          {errors.address}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="order-name">
                        Имя клиента <span className="form-required">*</span>
                      </label>
                      <input
                        id="order-name"
                        value={customerName}
                        onChange={(event) => {
                          setCustomerName(event.target.value);
                          clearFieldError("customerName");
                        }}
                        type="text"
                        name="customerName"
                        autoComplete="given-name"
                        placeholder="Как к вам обращаться"
                        aria-invalid={Boolean(errors.customerName)}
                      />
                      {errors.customerName && (
                        <p className="field-error" role="alert">
                          {errors.customerName}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="form-field">
                      <label htmlFor="order-fullname">
                        ФИО <span className="form-required">*</span>
                      </label>
                      <input
                        id="order-fullname"
                        value={fullName}
                        onChange={(event) => {
                          setFullName(event.target.value);
                          clearFieldError("fullName");
                        }}
                        type="text"
                        name="fullName"
                        autoComplete="name"
                        placeholder="Фамилия, имя, отчество"
                        aria-invalid={Boolean(errors.fullName)}
                      />
                      {errors.fullName && (
                        <p className="field-error" role="alert">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label htmlFor="order-cdek">
                        Ближайший адрес пункта выдачи СДЭК{" "}
                        <span className="form-required">*</span>
                      </label>
                      <textarea
                        id="order-cdek"
                        value={cdekAddress}
                        onChange={(event) => {
                          setCdekAddress(event.target.value);
                          clearFieldError("cdekAddress");
                        }}
                        name="cdekAddress"
                        rows={2}
                        placeholder="Город, улица, дом — адрес удобного ПВЗ"
                        aria-invalid={Boolean(errors.cdekAddress)}
                      />
                      {errors.cdekAddress && (
                        <p className="field-error" role="alert">
                          {errors.cdekAddress}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <div className="form-field">
                  <label htmlFor="order-phone">
                    Номер телефона <span className="form-required">*</span>
                  </label>
                  <input
                    id="order-phone"
                    value={phone}
                    onChange={onPhoneChange}
                    type="tel"
                    name="phone"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+7 (___) ___-__-__"
                    maxLength={18}
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && (
                    <p className="field-error" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>

                {errors.cart && (
                  <p className="field-error" role="alert">
                    {errors.cart}
                  </p>
                )}
                {serverError && (
                  <div className="form-error" role="alert">
                    {serverError}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary order-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <i
                      className="fa-solid fa-spinner fa-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <i
                      className="fa-solid fa-comment-dots"
                      aria-hidden="true"
                    />
                  )}
                  {submitting ? "Отправляем…" : "Отправить заказ в Max"}
                </button>

                <p className="order-form-note">
                  После отправки менеджер свяжется с вами по указанному
                  телефону. Оплата при получении.
                </p>
              </form>
            </>
          ) : (
            <div className="order-success">
              <span className="order-success-icon" aria-hidden="true">
                <i className="fa-solid fa-check" />
              </span>
              <h3>
                {result.max_delivered
                  ? `Заказ № ${result.order_number} отправлен в Max`
                  : `Заказ № ${result.order_number} сформирован`}
              </h3>
              <p>
                {result.max_delivered
                  ? `Мы получили заказ и позвоним вам по номеру ${result.phone}.`
                  : result.max_bot_url
                    ? "Заявка сохранена. Откройте бота в Max — после этого мы получим заказ и свяжемся с вами по телефону."
                    : "Заявка сохранена. Отправьте её в Max — после этого мы получим заказ и свяжемся с вами по телефону."}
              </p>

              <div className="order-success-summary">
                {result.items.map((item) => (
                  <div
                    className="order-success-item"
                    key={`${item.product_id}-${item.unit_price}`}
                  >
                    <span>
                      {item.quantity} {item.unit === "короб" ? "короб." : "шт"}{" "}
                      × {item.product_name}
                    </span>
                    <strong>{item.line_total} ₽</strong>
                  </div>
                ))}
                <div className="order-success-total">
                  <span>Итого</span>
                  <strong>{result.total} ₽</strong>
                </div>
                <div>
                  <span>Город</span>
                  <strong>{city.trim()}</strong>
                </div>
                <div>
                  <span>Телефон</span>
                  <strong>{result.phone}</strong>
                </div>
              </div>

              <div className="order-success-actions">
                {!result.max_delivered && result.max_bot_url && (
                  <a
                    className="btn btn-primary"
                    href={result.max_bot_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i
                      className="fa-solid fa-comment-dots"
                      aria-hidden="true"
                    />
                    Открыть бота в Max
                  </a>
                )}
                {!result.max_delivered && !result.max_bot_url && (
                  <a
                    className="btn btn-primary"
                    href={result.share_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i
                      className="fa-solid fa-comment-dots"
                      aria-hidden="true"
                    />
                    Отправить заказ в Max
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={copyMessage}
                >
                  {copyStatus === "copied" ? (
                    <i className="fa-solid fa-check" aria-hidden="true" />
                  ) : (
                    <i className="fa-solid fa-copy" aria-hidden="true" />
                  )}
                  {copyStatus === "copied"
                    ? "Текст скопирован"
                    : "Скопировать текст заказа"}
                </button>
              </div>

              {!result.max_delivered && result.max_bot_url && (
                <p className="order-success-hint">
                  Нажмите «Начать» в боте — после этого новые заявки будут
                  приходить в Max автоматически.
                </p>
              )}
              {!result.max_delivered && !result.max_bot_url && (
                <p className="order-success-hint">
                  В Max выберите чат с нами — текст заказа уже будет готов к
                  отправке.
                </p>
              )}
              {copyStatus === "failed" && (
                <p className="field-error" role="alert">
                  Не удалось скопировать текст. Отправьте заказ через кнопку
                  выше.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
