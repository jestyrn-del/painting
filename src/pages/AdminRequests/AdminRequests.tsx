import {
  StatusMenu,
  ArchiveDialog,
} from "../../components/RequestActions/RequestActions";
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
import {
  useData,
  types,
  statuses as labels,
  codes,
  type RequestSummary,
  archiveRequest,
  changeStatus,
} from "../../adminData";

type RequestContextMenu = {
  requestId: string;
  x: number;
  y: number;
} | null;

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
      window.dispatchEvent(new Event("requests-changed"));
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
  useEffect(() => {
    const refresh = () => reload();
    window.addEventListener("focus", refresh);
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
    return () => {
      window.removeEventListener("focus", refresh);
      clearInterval(timer);
    };
  }, [reload]);
  const { state } = useLocation();
  const searchQuery: string = state?.query || "";
  function setSearchQuery(query: string) {
    navigate("/admin/requests", { replace: true, state: { query } });
  }
  const [searchOpen, setSearchOpen] = useState(false);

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
    tag: "",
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

  const availableForms = Object.values(types);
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
        matchesForm &&
        matchesDirection &&
        matchesDate &&
        (!requestFilters.tag ||
          labels[request.status] === requestFilters.tag) &&
        (!query || searchableText.includes(query))
      );
    });
  }, [requests, requestFilters, searchQuery]);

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

  const [target, setTarget] = useState<string | null>(null);
  function deleteRequest(id: string) {
    setContextMenu(null);
    setTarget(id);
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
        <AdminHeader
          newCount={
            archive ? undefined : data?.filter((x) => x.status === "New").length
          }
        />

        <section className="admin-requests-content">
          <div className="admin-requests-toolbar">
            <h1 className="admin-requests-title">
              {archive ? "АРХИВ" : "ЗАЯВКИ"}
            </h1>

            <div className="admin-requests-toolbar-actions">
              <button
                type="button"
                className="admin-requests-filter-button"
                onClick={() => navigate("/admin/requests/errors")}
              >
                Журнал ошибок
              </button>
              <button
                className="admin-requests-filter-button"
                onClick={() => {
                  showArchive(!archive);
                  setRequestFilters({
                    form: "",
                    direction: "",
                    date: "",
                    tag: "",
                  });
                  setSearchQuery("");
                  setContextMenu(null);
                }}
              >
                {archive ? "К заявкам" : "Архив"}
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

                      <StatusMenu
                        value={labels[request.status]}
                        disabled={
                          busy ||
                          !!request.archivedAt ||
                          !Object.values(codes).includes(request.status)
                        }
                        onChange={(label) =>
                          apply(() =>
                            changeStatus(request.id, request.status, label),
                          )
                        }
                      />
                    </td>

                    <td>{request.name}</td>
                    <td>{request.email}</td>
                    <td>{request.phone}</td>
                    <td>{request.direction}</td>
                    <td>{request.product}</td>
                    <td>
                      <span className="request-comment">{request.message}</span>
                    </td>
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
      {target && (
        <ArchiveDialog
          restore={archive}
          onCancel={() => setTarget(null)}
          onConfirm={() => {
            setTarget(null);
            void apply(() => archiveRequest(target, !archive));
          }}
        />
      )}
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

            {!data?.some(
              (r) =>
                r.id === contextMenu.requestId &&
                ["Called", "Answered"].includes(r.status),
            ) && (
              <button
                type="button"
                role="menuitem"
                className="request-context-menu-item request-context-menu-delete"
                onClick={() => deleteRequest(contextMenu.requestId)}
              >
                {archive ? "Восстановить" : "Удалить"}
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
