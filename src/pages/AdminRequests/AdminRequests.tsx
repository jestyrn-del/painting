import { useCallback, useMemo, useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import "./AdminRequests.css";

import {
  RequestFiltersPopup,
  type RequestFilters,
} from "../../components/RequestsFilter/RequestsFilter";

import SearchIcon from '../../../public/Assets/Common-SearchIco.svg';
import StatsArrow from '../../../public/Assets/Header-arrow-down-Dark.svg';

type RequestStatus = "В работе" | "Не начат" | "Завершено" | "Отменено";

type RequestItem = {
  id: number;
  date: string;
  time: string;
  form: string;
  name: string;
  email: string;
  phone: string;
  direction: string;
  product: string;
  message: string;
  status: RequestStatus;
};

type RequestContextMenu = {
  requestId: number;
  x: number;
  y: number;
} | null;

const statuses: RequestStatus[] = [
  "В работе",
  "Не начат",
  "Завершено",
  "Отменено",
];

const initialRequests: RequestItem[] = Array.from(
  { length: 12 },
  (_, index) => ({
    id: index + 1,
    date: "07.10.2026",
    time: "12:30",
    form: "Расчет стоимости",
    name: "Иванов Иван",
    email: "ivanov@mail.ru",
    phone: "+7 (999) 999 99 99",
    direction: index % 3 === 1 ? "Окраска" : "Оборудование",
    product: "Камеры порошковой окраски",
    message: "Нужно 16м2",
    status: statuses[index % statuses.length],
  }),
);

const getStatusClass = (status: RequestStatus) => {
  switch (status) {
    case "В работе":
      return "status-in-progress";
    case "Не начат":
      return "status-not-started";
    case "Завершено":
      return "status-completed";
    case "Отменено":
      return "status-cancelled";
    default:
      return "";
  }
};

export default function AdminRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState<RequestItem[]>(initialRequests);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const [requestFilters, setRequestFilters] = useState<RequestFilters>({
    form: "",
    direction: "",
    date: "",
  });

  const [contextMenu, setContextMenu] =
    useState<RequestContextMenu>(null);

  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Закрытие окна фильтров
  const closeFilters = useCallback(() => {
    setIsFiltersOpen(false);
  }, []);

  // Переход к заявке
  const openRequest = (id: number) => {
    navigate(`/admin/requests/${id}`);
  };

  // Изменение статуса заявки
  const updateStatus = (id: number, status: RequestStatus) => {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request,
      ),
    );
  };

  // Список доступных форм
  const availableForms = useMemo(
    () => [...new Set(requests.map((item) => item.form))],
    [requests],
  );

  // Список доступных направлений
  const availableDirections = useMemo(
    () => [...new Set(requests.map((item) => item.direction))],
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
        request.status,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesForm &&
        matchesDirection &&
        matchesDate &&
        (!query || searchableText.includes(query))
      );
    });
  }, [requests, requestFilters, searchQuery]);

  // Открытие контекстного меню
  const handleContextMenu = (
    event: React.MouseEvent<HTMLTableRowElement>,
    requestId: number,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const menuWidth = 205;
    const menuHeight = 92;

    const x = Math.min(
      event.clientX,
      window.innerWidth - menuWidth - 8,
    );

    const y = Math.min(
      event.clientY,
      window.innerHeight - menuHeight - 8,
    );

    setContextMenu({
      requestId,
      x: Math.max(8, x),
      y: Math.max(8, y),
    });
  };

  // Открытие заявки в новой вкладке
  const openRequestInNewTab = (id: number) => {
    const url = `${import.meta.env.BASE_URL}admin/requests/${id}`;

    window.open(url, "_blank", "noopener,noreferrer");

    setContextMenu(null);
  };

  // Удаление заявки
  const deleteRequest = (id: number) => {
    const confirmed = window.confirm(
      "Вы действительно хотите удалить эту заявку?",
    );

    if (!confirmed) return;

    setRequests((previous) =>
      previous.filter((request) => request.id !== id),
    );

    setContextMenu(null);
  };

  useEffect(() => {
    if (!contextMenu) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        contextMenuRef.current &&
        !contextMenuRef.current.contains(event.target as Node)
      ) {
        setContextMenu(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setContextMenu(null);
      }
    };

    const handleScroll = () => {
      setContextMenu(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [contextMenu]);

  return (
    <>
      <main className="admin-requests">
        <AdminHeader />

        <section className="admin-requests-content">
          <div className="admin-requests-toolbar">
            <h1 className="admin-requests-title">ЗАЯВКИ</h1>

            <div className="admin-requests-toolbar-actions">
              <Link to="/admin/errors" className="admin-requests-errors">
                <span>Журнал ошибок</span>
                <span className="admin-requests-errors-count">6</span>
              </Link>

              <button type="button" className="admin-requests-filter-button" onClick={() => setIsFiltersOpen(true)}>
                Фильтры
              </button>

              <button
                type="button"
                className={`admin-requests-search-button ${
                  searchOpen ? "is-active" : ""
                }`}
                onClick={() => {
                  setSearchOpen((previous) => !previous);

                  if (searchOpen) {
                    setSearchQuery("");
                  }
                }}
                aria-label="Открыть поиск"
                title="Поиск"
              >
                <img className="admin-requests-search-icon" src={SearchIcon} alt="s" />
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="admin-requests-search-panel">
              <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Поиск по заявкам" autoFocus/>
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
                    onContextMenu={(event) =>
                      handleContextMenu(event, request.id)
                    }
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
                      <span className="request-form-name">
                        {request.form}
                      </span>

                      <RequestStatusSelect
                        status={request.status}
                        statuses={statuses}
                        onChange={(status) => updateStatus(request.id, status)}
                      />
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
                Заявки не найдены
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
        {contextMenu &&
          createPortal(
            <div
              ref={contextMenuRef}
              className="request-context-menu"
              style={{
                left: contextMenu.x,
                top: contextMenu.y,
              }}
              role="menu"
              onContextMenu={(event) => event.preventDefault()}
            >
              <button
                type="button"
                role="menuitem"
                className="request-context-menu-item"
                onClick={() =>
                  openRequestInNewTab(contextMenu.requestId)
                }
              >
                Открыть в новой вкладке
              </button>

              <button
                type="button"
                role="menuitem"
                className="request-context-menu-item request-context-menu-delete"
                onClick={() => deleteRequest(contextMenu.requestId)}
              >
                Удалить
              </button>
            </div>,
            document.body,
        )}
    </>
  );
}

type RequestStatusSelectProps = {
  status: RequestStatus;
  statuses: RequestStatus[];
  onChange: (status: RequestStatus) => void;
};

function RequestStatusSelect({
  status,
  statuses,
  onChange,
}: RequestStatusSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelect = (nextStatus: RequestStatus) => {
    onChange(nextStatus);
    setIsOpen(false);
  };

  return (
    <div
      className="request-status-select"
      ref={selectRef}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className={`request-status ${getStatusClass(status)} ${
          isOpen ? "request-status-open" : ""
        }`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span>{status}</span>

        <img
          className="request-status-arrow"
          src={StatsArrow}
          alt=""
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="request-status-menu" role="listbox">
          {statuses.map((item) => (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={status === item}
              className={`request-status-option ${getStatusClass(item)} ${
                status === item ? "active" : ""
              }`}
              onClick={() => handleSelect(item)}
            >
              <span>{item}</span>

              {status === item && (
                <span className="request-status-check">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}