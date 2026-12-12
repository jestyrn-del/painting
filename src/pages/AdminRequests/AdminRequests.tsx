import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import "./AdminRequests.css";

import {
  RequestFiltersPopup,
  type RequestFilters,
} from "../../components/RequestsFilter/RequestsFilter";

import SearchIcon from "../../../public/Assets/Common-SearchIco.svg";
import { useData, types, statuses, type RequestSummary } from "../../adminData";

export default function AdminRequests() {
  const navigate = useNavigate();

  const { data, pending, reload } = useData<RequestSummary[]>("/requests");
  const { state } = useLocation();
  const searchQuery: string = state?.query || "";
  function setSearchQuery(query: string) {
    navigate("/admin/requests", { replace: true, state: { query } });
  }
  const [searchOpen, setSearchOpen] = useState(false);
  const [onlyNew, toggle] = useState(false);
  const requests = useMemo(
    () =>
      (data || []).map((i) => {
        const date = new Date(i.createdAt);
        return {
          ...i,
          date: date.toLocaleDateString("ru-RU"),
          time: date.toLocaleTimeString("ru-RU", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          form: types[i.formType],
          direction: i.calculation?.direction || "",
          product: i.calculation?.equipmentType || "",
          message: i.comment || "",
        };
      }),
    [data],
  );
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const [requestFilters, setRequestFilters] = useState<RequestFilters>({
    form: "",
    direction: "",
    date: "",
  });

  // Закрытие окна фильтров
  const closeFilters = useCallback(() => {
    setIsFiltersOpen(false);
  }, []);

  // Переход к заявке
  const openRequest = (id: string) => {
    navigate(`/admin/requests/${id}`);
  };

  // Список доступных форм
  const availableForms = useMemo(
    () => [...new Set(requests.map((item) => item.form))],
    [requests],
  );

  // Список доступных направлений
  const availableDirections = useMemo(
    () => [...new Set(requests.map((item) => item.direction).filter(Boolean))],
    [requests],
  );

  // Фильтрация и поиск заявок
  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesForm =
        !requestFilters.form || request.form === requestFilters.form;

      const matchesDirection =
        !requestFilters.direction ||
        request.direction === requestFilters.direction;

      // Дата заявки: ДД.ММ.ГГГГ → ГГГГ-ММ-ДД
      const requestDate = request.date.split(".").reverse().join("-");

      const matchesDate =
        !requestFilters.date || requestDate === requestFilters.date;

      const searchableText = [
        request.date,
        request.time,
        request.form,
        request.name,
        request.email,
        request.phone,
        request.direction,
        request.product,
        request.message,
        request.id,
        statuses[request.status],
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!onlyNew || request.status === "New") &&
        matchesForm &&
        matchesDirection &&
        matchesDate &&
        (!query || searchableText.includes(query))
      );
    });
  }, [requests, requestFilters, searchQuery, onlyNew]);

  return (
    <main className="admin-requests">
      <AdminHeader />

      <section className="admin-requests-content">
        <div className="admin-requests-toolbar">
          <h1 className="admin-requests-title">ЗАЯВКИ</h1>

          <div className="admin-requests-toolbar-actions">
            <button
              type="button"
              className="admin-requests-errors"
              aria-pressed={onlyNew}
              onClick={() => toggle(!onlyNew)}
            >
              {onlyNew ? "Все заявки" : "Только новые"}
              <span className="admin-requests-errors-count">
                {requests.filter((i) => i.status === "New").length}
              </span>
            </button>
            <button
              type="button"
              className="admin-requests-filter-button"
              onClick={reload}
            >
              Обновить
            </button>

            <button
              type="button"
              className="admin-requests-filter-button"
              onClick={() => setIsFiltersOpen(true)}
            >
              Фильтры
            </button>

            <button
              type="button"
              className={`admin-requests-search-button ${
                searchOpen ? "is-active" : ""
              }`}
              onClick={() => {
                setSearchOpen((previous) => !previous);

                if (searchOpen || searchQuery) {
                  setSearchOpen(false);
                  setSearchQuery("");
                }
              }}
              aria-label="Открыть поиск"
              title="Поиск"
            >
              <img
                className="admin-requests-search-icon"
                src={SearchIcon}
                alt="s"
              />
            </button>
          </div>
        </div>

        {(searchOpen || searchQuery) && (
          <div className="admin-requests-search-panel">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Поиск по заявкам"
              autoFocus
            />
          </div>
        )}

        <div className="admin-requests-table-wrap">
          <table className="admin-requests-table">
            <colgroup>
              <col className="requests-col-date" />
              <col className="requests-col-form" />
              <col className="requests-col-name" />
              <col className="requests-col-email" />
              <col className="requests-col-phone" />
              <col className="requests-col-direction" />
              <col className="requests-col-product" />
              <col className="requests-col-message" />
            </colgroup>

            <thead>
              <tr>
                <th>Дата / время</th>
                <th>Форма</th>
                <th>Имя</th>
                <th>E-mail</th>
                <th>Номер телефона</th>
                <th>Направление</th>
                <th>Тип продукции</th>
                <th>Текст запроса</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map((request) => (
                <tr
                  key={request.id}
                  className="admin-request-row"
                  onClick={() => openRequest(request.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      openRequest(request.id);
                    }
                  }}
                  tabIndex={0}
                >
                  <td>
                    <div className="request-date-time">
                      <span>{request.time}</span>
                      <span>{request.date}</span>
                    </div>
                  </td>

                  <td>
                    <span className="request-form-name">{request.form}</span>

                    <div>
                      <span
                        className={
                          "request-status " +
                          (request.status === "New"
                            ? "status-not-started"
                            : request.status === "Sending"
                              ? "status-in-progress"
                              : "status-completed")
                        }
                      >
                        {statuses[request.status]}
                      </span>
                    </div>
                  </td>

                  <td>{request.name}</td>
                  <td>{request.email}</td>
                  <td>{request.phone}</td>
                  <td>{request.direction}</td>
                  <td>{request.product}</td>
                  <td>{request.message}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRequests.length === 0 && (
            <div className="admin-requests-empty">
              {data ? "Заявки не найдены" : pending}
            </div>
          )}
        </div>

        {isFiltersOpen && (
          <RequestFiltersPopup
            forms={availableForms}
            directions={availableDirections}
            initialFilters={requestFilters}
            onChange={setRequestFilters}
            onClose={closeFilters}
          />
        )}
      </section>
    </main>
  );
}
