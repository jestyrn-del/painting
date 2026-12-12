import {
  useLayoutEffect,
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import "./AdminRequests.css";

import {
  RequestFiltersPopup,
  type RequestFilters,
} from "../../components/RequestsFilter/RequestsFilter";

import SearchIcon from "../../../public/Assets/Common-SearchIco.svg";
import StatsArrow from "../../../public/Assets/Header-arrow-down-Dark.svg";

import {
  useData,
  types,
  statuses as labels,
  manualStatuses,
  type RequestStatus,
  type RequestSummary,
  archiveRequest,
  changeStatus,
} from "../../adminData";
const statuses = [...manualStatuses];
type RequestContextMenu = {
  requestId: string;
  x: number;
  y: number;
} | null;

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

  const [archive, showArchive] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function apply(action: () => Promise<Response>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setContextMenu(null);
    try {
      await action();
      reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const { data, pending, reload } = useData<RequestSummary[]>(
    archive ? "/requests?archived=true" : "/requests",
  );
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

  const [contextMenu, setContextMenu] = useState<RequestContextMenu>(null);

  const contextMenuRef = useRef<HTMLDivElement>(null);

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
        labels[request.status],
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

  // Открытие контекстного меню
  const handleContextMenu = (
    event: React.MouseEvent<HTMLTableRowElement>,
    requestId: string,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setContextMenu({ requestId, x: event.clientX, y: event.clientY });
  };
  useLayoutEffect(() => {
    const menu = contextMenuRef.current;
    if (!menu || !contextMenu) return;
    const gap = innerWidth * 0.005;
    menu.style.left =
      Math.max(
        gap,
        Math.min(contextMenu.x, innerWidth - menu.offsetWidth - gap),
      ) + "px";
    menu.style.top =
      Math.max(
        gap,
        Math.min(contextMenu.y, innerHeight - menu.offsetHeight - gap),
      ) + "px";
  }, [contextMenu]);
  // Открытие заявки в новой вкладке
  const openRequestInNewTab = (id: string) => {
    const url = `${import.meta.env.BASE_URL}admin/requests/${id}`;

    window.open(url, "_blank", "noopener,noreferrer");

    setContextMenu(null);
  };

  function deleteRequest(id: string) {
    if (
      window.confirm(
        archive ? "Восстановить заявку?" : "Убрать заявку из списка в архив?",
      )
    )
      void apply(() => archiveRequest(id, !archive));
    else setContextMenu(null);
  }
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
            <h1 className="admin-requests-title">
              {archive ? "АРХИВ" : "ЗАЯВКИ"}
            </h1>

            <div className="admin-requests-toolbar-actions">
              <button
                className="admin-requests-filter-button"
                onClick={() => {
                  showArchive(!archive);
                  toggle(false);
                  setSearchQuery("");
                  setContextMenu(null);
                }}
              >
                {archive ? "К заявкам" : "Архив"}
              </button>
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

          {error && <p role="alert">{error}</p>}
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
                      if (
                        event.target === event.currentTarget &&
                        event.key === "Enter"
                      ) {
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

                      {!request.archivedAt &&
                      !busy &&
                      statuses.some((t) => t === labels[request.status]) ? (
                        <RequestStatusSelect
                          status={labels[request.status] as RequestStatus}
                          statuses={statuses}
                          onChange={(status) =>
                            apply(() =>
                              changeStatus(request.id, request.status, status),
                            )
                          }
                        />
                      ) : (
                        <span
                          className={
                            "request-status " +
                            (request.status === "Sending"
                              ? "status-in-progress"
                              : "status-completed")
                          }
                        >
                          {labels[request.status]}
                        </span>
                      )}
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
              onClick={() => openRequestInNewTab(contextMenu.requestId)}
            >
              Открыть в новой вкладке
            </button>

            <button
              type="button"
              role="menuitem"
              className="request-context-menu-item request-context-menu-delete"
              onClick={() => deleteRequest(contextMenu.requestId)}
            >
              {archive ? "Восстановить" : "Удалить в архив"}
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
  const [above, setAbove] = useState(false);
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
        onClick={(e) => {
          const bottom =
            e.currentTarget
              .closest(".admin-requests-table-wrap")
              ?.getBoundingClientRect().bottom ?? innerHeight;
          setAbove(
            e.currentTarget.getBoundingClientRect().bottom +
              innerHeight * 0.23 >
              Math.min(bottom, innerHeight),
          );
          setIsOpen((prev) => !prev);
        }}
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
        <div
          className={
            above ? "request-status-menu above" : "request-status-menu"
          }
          role="listbox"
        >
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
