import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminLogin, fetchAdminOrders, updateAdminOrderStatus } from "../api";
import AdminProducts from "../components/AdminProducts";
import type { AdminOrder, OrderStatusCounts } from "../types";

const TOKEN_KEY = "himiya_admin_token";

const STATUS_LABELS: Record<AdminOrder["status"], string> = {
  new: "Новый",
  contacted: "Связались",
  completed: "Завершён",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function AdminPage() {
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY) || "",
  );
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [counts, setCounts] = useState<OrderStatusCounts>({
    new: 0,
    contacted: 0,
    completed: 0,
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "products">("orders");

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setOrders([]);
    setListError("");
  }, []);

  const loadOrders = useCallback(
    async (currentToken: string, filter: string) => {
      if (!currentToken) return;
      setLoading(true);
      setListError("");
      try {
        const data = await fetchAdminOrders(currentToken, filter || undefined);
        setOrders(data.orders);
        setCounts(data.counts);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Ошибка загрузки заказов";
        if (message.includes("авторизация")) {
          logout();
          setAuthError("Сессия истекла. Войдите заново.");
        } else {
          setListError(message);
        }
      } finally {
        setLoading(false);
      }
    },
    [logout],
  );

  useEffect(() => {
    if (token) void loadOrders(token, statusFilter);
  }, [token, statusFilter, loadOrders]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loggingIn) return;
    setAuthError("");
    setLoggingIn(true);
    try {
      const data = await adminLogin(loginValue, password);
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setLoginValue("");
      setPassword("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Не удалось войти");
    } finally {
      setLoggingIn(false);
    }
  }

  async function changeStatus(order: AdminOrder, status: AdminOrder["status"]) {
    if (!token || updatingId) return;
    setUpdatingId(order.id);
    setListError("");
    try {
      await updateAdminOrderStatus(token, order.id, status);
      await loadOrders(token, statusFilter);
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : "Не удалось обновить статус",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (!token) {
    return (
      <div className="admin-page">
        <div className="admin-login-wrap">
          <Link className="admin-back-link" to="/">
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            Вернуться на сайт
          </Link>
          <form className="admin-login-card" onSubmit={login}>
            <span className="admin-login-icon" aria-hidden="true">
              <i className="fa-solid fa-lock" />
            </span>
            <h1>Админ-панель</h1>
            <p>Введите логин и пароль администратора.</p>

            <div className="form-field">
              <label htmlFor="admin-login">Логин</label>
              <input
                id="admin-login"
                type="text"
                value={loginValue}
                onChange={(event) => setLoginValue(event.target.value)}
                autoComplete="username"
                placeholder="Логин администратора"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="admin-password">Пароль</label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Пароль администратора"
                required
              />
            </div>

            {authError && (
              <div className="form-error" role="alert">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loggingIn}
            >
              {loggingIn ? "Проверяем…" : "Войти"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <Link className="brand" to="/" aria-label="На сайт">
            <span className="brand-mark" aria-hidden="true">
              <i className="fa-solid fa-droplet" />
            </span>
            <span className="brand-text">
              <strong>Админ-панель</strong>
              <span>Бытовая химия · Кемерово</span>
            </span>
          </Link>
          <div className="admin-topbar-actions">
            <Link className="btn btn-outline admin-small-btn" to="/">
              <i className="fa-solid fa-arrow-left" aria-hidden="true" />
              На сайт
            </Link>
            <button
              type="button"
              className="btn btn-outline admin-small-btn"
              onClick={logout}
            >
              <i
                className="fa-solid fa-right-from-bracket"
                aria-hidden="true"
              />
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-content">
        <div className="admin-heading">
          <div>
            <p className="eyebrow">Администрирование</p>
            <h1>{tab === "orders" ? "Заказы с сайта" : "Товары на главной"}</h1>
          </div>
          {tab === "orders" && (
            <button
              type="button"
              className="btn btn-outline admin-small-btn"
              onClick={() => void loadOrders(token, statusFilter)}
              disabled={loading}
            >
              <i className="fa-solid fa-rotate-right" aria-hidden="true" />
              Обновить
            </button>
          )}
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Разделы админки">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "orders"}
            className={`admin-tab ${tab === "orders" ? "is-active" : ""}`}
            onClick={() => setTab("orders")}
          >
            <i className="fa-solid fa-receipt" aria-hidden="true" />
            Заказы
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "products"}
            className={`admin-tab ${tab === "products" ? "is-active" : ""}`}
            onClick={() => setTab("products")}
          >
            <i className="fa-solid fa-plus" aria-hidden="true" />
            Добавить товар
          </button>
        </div>

        {tab === "products" ? (
          <AdminProducts token={token} />
        ) : (
          <>
            <div className="admin-stats">
              <div className="admin-stat">
                <span>Новые</span>
                <strong>{counts.new}</strong>
              </div>
              <div className="admin-stat">
                <span>Связались</span>
                <strong>{counts.contacted}</strong>
              </div>
              <div className="admin-stat">
                <span>Завершённые</span>
                <strong>{counts.completed}</strong>
              </div>
            </div>

            <div className="admin-toolbar">
              <label htmlFor="admin-status-filter">Фильтр по статусу</label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">Все заказы</option>
                <option value="new">Новые</option>
                <option value="contacted">Связались</option>
                <option value="completed">Завершённые</option>
              </select>
            </div>

            {listError && (
              <div className="form-error admin-error" role="alert">
                {listError}
              </div>
            )}

            {loading && orders.length === 0 && (
              <div className="catalog-state" role="status">
                <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
                <p>Загружаем заявки…</p>
              </div>
            )}

            {!loading && !listError && orders.length === 0 && (
              <div className="catalog-state">
                <p>Заявок пока нет.</p>
              </div>
            )}

            <div className="admin-orders">
              {orders.map((order) => (
                <article key={order.id} className="admin-order-card">
                  <div className="admin-order-head">
                    <div>
                      <span className="admin-order-number">
                        Заказ № {order.order_number}
                      </span>
                      <span className="admin-order-date">
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                    <div className="admin-order-badges">
                      <span
                        className={`admin-badge ${
                          order.mode === "wholesale"
                            ? "admin-badge--wholesale"
                            : "admin-badge--retail"
                        }`}
                      >
                        {order.mode === "wholesale" ? "Опт" : "Розница"}
                      </span>
                      <span
                        className={`admin-badge ${
                          order.max_delivered
                            ? "admin-badge--ok"
                            : "admin-badge--warn"
                        }`}
                        title={order.max_error || undefined}
                      >
                        <i
                          className={
                            order.max_delivered
                              ? "fa-solid fa-check"
                              : "fa-solid fa-triangle-exclamation"
                          }
                          aria-hidden="true"
                        />
                        {order.max_delivered
                          ? "Отправлен в Max"
                          : "Не отправлен в Max"}
                      </span>
                      <span
                        className={`admin-badge admin-badge--${order.status}`}
                      >
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>
                  </div>

                  <div className="admin-order-body">
                    <div className="admin-order-col admin-order-col--items">
                      <span className="admin-order-label">Состав заказа</span>
                      <div className="admin-order-items">
                        {(order.items ?? []).map((item) => (
                          <div
                            className="admin-order-item"
                            key={`${item.product_id}-${item.unit_price}`}
                          >
                            <span>
                              {item.quantity}{" "}
                              {item.unit === "короб" ? "короб." : "шт"} ×{" "}
                              {item.product_name}
                            </span>
                            <strong>{item.line_total} ₽</strong>
                          </div>
                        ))}
                      </div>
                      <span className="admin-order-total">
                        Итого: <strong>{order.total} ₽</strong>
                      </span>
                    </div>

                    <div className="admin-order-col">
                      <span className="admin-order-label">Доставка</span>
                      <strong>{order.city}</strong>
                      <span>
                        {order.delivery_zone === "kemerovo"
                          ? "Кемерово и область"
                          : "СДЭК, пункт выдачи"}
                      </span>
                      <span>
                        {order.delivery_zone === "kemerovo"
                          ? order.address
                          : order.cdek_address}
                      </span>
                    </div>

                    <div className="admin-order-col">
                      <span className="admin-order-label">Клиент</span>
                      <strong>
                        {order.delivery_zone === "kemerovo"
                          ? order.customer_name
                          : order.full_name}
                      </strong>
                      <a
                        className="admin-call-link"
                        href={`tel:${order.phone.replace(/[^\d+]/g, "")}`}
                      >
                        <i className="fa-solid fa-phone" aria-hidden="true" />
                        Позвонить: {order.phone}
                      </a>
                    </div>
                  </div>

                  {order.max_error && !order.max_delivered && (
                    <p className="admin-order-error">
                      <i
                        className="fa-solid fa-circle-info"
                        aria-hidden="true"
                      />
                      Причина: {order.max_error}
                    </p>
                  )}

                  <div className="admin-order-foot">
                    <details className="admin-order-message">
                      <summary>Текст заявки</summary>
                      <pre>{order.message}</pre>
                    </details>
                    <label className="admin-order-status">
                      Статус
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(event) =>
                          void changeStatus(
                            order,
                            event.target.value as AdminOrder["status"],
                          )
                        }
                      >
                        <option value="new">Новый</option>
                        <option value="contacted">Связались</option>
                        <option value="completed">Завершён</option>
                      </select>
                    </label>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
