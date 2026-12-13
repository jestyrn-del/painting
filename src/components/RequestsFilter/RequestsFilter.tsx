import { useEffect, useState } from "react";
import previous from "../../assets/CalendarPrevious.svg";
import { types, manualStatuses } from "../../adminData";
import "./RequestsFilter.css";

import Close from "../../../public/Assets/Common-Close.svg";
import DownArrow from "../../../public/Assets/Header-arrow-down.svg";
import CalendarIco from "../../assets/Common-Calendar.svg?react";

export type RequestFilters = {
  form: string;
  direction: string;
  date: string;
  tag: string;
};

type RequestFiltersPopupProps = {
  forms: string[];
  directions: string[];
  initialFilters: RequestFilters;
  onChange: (filters: RequestFilters) => void;
  onClose: () => void;
};

const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

const monthNames = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(value: string) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function CustomSelect({
  value,
  options,
  isOpen,
  onToggle,
  onSelect,
}: {
  value: string;
  options: string[];
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
}) {
  return (
    <div className={`filter-select ${isOpen ? "is-open" : ""}`}>
      <button
        type="button"
        className="filter-select-trigger"
        onClick={onToggle}
      >
        <span>{value}</span>
        <img className="filter-select-arrow" src={DownArrow} alt="arr" />
      </button>

      {isOpen && (
        <div className="filter-select-dropdown">
          {options.map((option) => (
            <button
              type="button"
              key={option}
              className={`filter-select-option ${
                value === option ? "is-selected" : ""
              }`}
              onClick={() => onSelect(option)}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Calendar({
  value,
  onDismiss,
  onSelect,
}: {
  onDismiss: () => void;
  value: string;
  onSelect: (value: string) => void;
}) {
  const selectedDate = parseDate(value);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    return selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date();
  });

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Понедельник — первый день недели
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const date = index + 1;
    return { date, value: formatDate(new Date(year, month, date)) };
  });

  const changeMonth = (step: number) => {
    setVisibleMonth(new Date(year, month + step, 1));
  };

  return (
    <div
      className={
        firstDay + daysInMonth > 35
          ? "calendar-overlay six-weeks"
          : "calendar-overlay"
      }
      onClick={(e) => {
        e.stopPropagation();
        onDismiss();
      }}
    >
      <div
        className="filter-calendar"
        role="dialog"
        aria-label="Выбор даты"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="filter-calendar-header">
          <span className="filter-calendar-month">
            {monthNames[month]} {year}
          </span>

          <div className="filter-calendar-arrows">
            <button
              type="button"
              className="filter-calendar-arrow previous"
              onClick={() => changeMonth(-1)}
              aria-label="Предыдущий месяц"
            >
              <img src={previous} alt="" />
            </button>
            <button
              type="button"
              className="filter-calendar-arrow next"
              onClick={() => changeMonth(1)}
              aria-label="Следующий месяц"
            >
              <img src={previous} alt="" />
            </button>
          </div>
        </div>

        <div className="filter-calendar-grid">
          {weekdays.map((day) => (
            <span className="filter-calendar-weekday" key={day}>
              {day}
            </span>
          ))}

          {days.map((day, index) => {
            const isSelected = value === day.value;

            return (
              <button
                type="button"
                aria-label={day.value}
                aria-pressed={isSelected}
                key={day.value}
                style={
                  index === 0 ? { gridColumnStart: firstDay + 1 } : undefined
                }
                className={[
                  "filter-calendar-day",

                  isSelected ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => onSelect(day.value)}
              >
                {day.date}
              </button>
            );
          })}
        </div>
        <div className="calendar-bottom">
          <button type="button" onClick={() => onSelect("")}>
            Любая дата
          </button>
          <button type="button" onClick={onDismiss}>
            Назад
          </button>
        </div>
      </div>
    </div>
  );
}

export function RequestFiltersPopup({
  forms,
  directions,
  initialFilters,
  onChange,
  onClose,
}: RequestFiltersPopupProps) {
  const [filters, setFilters] = useState<RequestFilters>(initialFilters);
  const [openDropdown, setOpenDropdown] = useState<
    "form" | "direction" | "date" | "tag" | null
  >(null);

  const updateFilter = (key: keyof RequestFilters, value: string) => {
    const nextFilters = {
      ...filters,
      [key]: value,
    };

    if (key === "form" && value !== types.calculation)
      nextFilters.direction = "";
    setFilters(nextFilters);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (openDropdown) setOpenDropdown(null);
        else onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, openDropdown]);

  return (
    <div className="request-filters-overlay" onClick={onClose}>
      <div
        className="request-filters-popup"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="request-filters-close"
          onClick={onClose}
          aria-label="Закрыть фильтры"
        >
          <img src={Close} alt="х" />
        </button>

        <div className="request-filters-fields">
          <div className="request-filters-header">
            <h2>Фильтры</h2>
          </div>

          <div className="request-filter-field">
            <label>форма</label>

            <CustomSelect
              value={filters.form || "Все формы"}
              options={["Все формы", ...forms]}
              isOpen={openDropdown === "form"}
              onToggle={() =>
                setOpenDropdown(openDropdown === "form" ? null : "form")
              }
              onSelect={(value) => {
                updateFilter("form", value === "Все формы" ? "" : value);
                setOpenDropdown(null);
              }}
            />
          </div>

          {filters.form === types.calculation && (
            <div className="request-filter-field">
              <label>направление</label>

              <CustomSelect
                value={filters.direction || "Все направления"}
                options={["Все направления", ...directions]}
                isOpen={openDropdown === "direction"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "direction" ? null : "direction",
                  )
                }
                onSelect={(value) => {
                  updateFilter(
                    "direction",
                    value === "Все направления" ? "" : value,
                  );
                  setOpenDropdown(null);
                }}
              />
            </div>
          )}

          <div className="request-filter-field">
            <label>тег</label>
            <CustomSelect
              value={filters.tag || "Все теги"}
              options={["Все теги", ...manualStatuses]}
              isOpen={openDropdown === "tag"}
              onToggle={() =>
                setOpenDropdown(openDropdown === "tag" ? null : "tag")
              }
              onSelect={(value) => {
                updateFilter("tag", value === "Все теги" ? "" : value);
                setOpenDropdown(null);
              }}
            />
          </div>
          <div className="request-filter-field">
            <label>дата</label>

            <button
              type="button"
              aria-expanded={openDropdown === "date"}
              aria-haspopup="dialog"
              className={`filter-date-trigger ${
                openDropdown === "date" ? "is-open" : ""
              }`}
              onClick={() =>
                setOpenDropdown(openDropdown === "date" ? null : "date")
              }
            >
              <span>
                {filters.date
                  ? filters.date.split("-").reverse().join(".")
                  : "Любая дата"}
              </span>

              <CalendarIco className="filter-date-icon" />
            </button>

            {openDropdown === "date" && (
              <Calendar
                onDismiss={() => setOpenDropdown(null)}
                value={filters.date}
                onSelect={(value) => {
                  updateFilter("date", value);
                  setOpenDropdown(null);
                }}
              />
            )}
          </div>
        </div>

        <div className="request-filters-actions">
          <button
            type="button"
            className="request-filters-apply"
            onClick={() => {
              onChange(filters);
              onClose();
            }}
          >
            применить
          </button>
        </div>
      </div>
    </div>
  );
}
