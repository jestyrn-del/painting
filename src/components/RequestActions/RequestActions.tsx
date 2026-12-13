import closeIcon from "../../../public/Assets/Common-Close.svg";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { manualStatuses, type RequestStatus } from "../../adminData";
import arrow from "../../../public/Assets/Header-arrow-down-Dark.svg";
import "./RequestActions.css";

const colors: Record<RequestStatus, string> = {
  "В работе": "var(--admin-working)",
  "Не начат": "var(--admin-new)",
  Завершено: "var(--admin-complete)",
  Отменено: "#ffd3c4",
};

export function StatusMenu({
  value,
  onChange,
  disabled,
  detail = false,
}: {
  value: RequestStatus;
  onChange: (value: RequestStatus) => void;
  disabled: boolean;
  detail?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const button = trigger.current,
      list = menu.current;
    if (!open || !button || !list) return;
    const bounds = button.getBoundingClientRect();
    const gap = innerWidth * 0.004;
    list.style.left =
      Math.max(
        gap,
        Math.min(bounds.left, innerWidth - list.offsetWidth - gap),
      ) + "px";
    list.style.top =
      Math.max(
        gap,
        bounds.bottom + list.offsetHeight + gap > innerHeight
          ? bounds.top - list.offsetHeight - gap
          : bounds.bottom + gap,
      ) + "px";
    list
      .querySelector<HTMLButtonElement>("[aria-checked=true]")
      ?.focus({ preventScroll: true });
    const close = () => setOpen(false);
    const outside = (e: Event) => {
      if (
        !list.contains(e.target as Node) &&
        !button.contains(e.target as Node)
      )
        close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        className={detail ? "request-status-details-select" : "request-status"}
        ref={trigger}
        style={{ backgroundColor: colors[value] }}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
      >
        {value}
        {!disabled && <img src={arrow} alt="" />}
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            className="request-status-menu"
            role="menu"
            aria-label="Статус заявки"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") {
                setOpen(false);
                trigger.current?.focus();
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const items = Array.from(
                  e.currentTarget.querySelectorAll("button"),
                );
                items[
                  (items.indexOf(document.activeElement as HTMLButtonElement) +
                    (e.key === "ArrowDown" ? 1 : -1) +
                    items.length) %
                    items.length
                ].focus();
              }
            }}
          >
            {manualStatuses.map((label) => (
              <button
                type="button"
                key={label}
                role="menuitemradio"
                aria-checked={label === value}
                onClick={() => {
                  setOpen(false);
                  trigger.current?.focus({ preventScroll: true });
                  if (label !== value) onChange(label);
                }}
              >
                {label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

export function ArchiveDialog({
  restore,
  onCancel,
  onConfirm,
}: {
  restore: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog
      className="archive-dialog"
      ref={dialog}
      aria-labelledby="archive-title"
      aria-describedby="archive-hint"
      onCancel={onCancel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="archive-panel">
        <button
          type="button"
          className="archive-close"
          aria-label="Закрыть"
          onClick={onCancel}
        >
          <img src={closeIcon} alt="" />
        </button>
        <div className="archive-body">
          <h3 id="archive-title">
            {restore ? "Восстановить заявку?" : "Удалить заявку?"}
          </h3>
          <p id="archive-hint">
            {restore
              ? "Заявка вернётся в общий список."
              : "Заявку можно восстановить из архива."}
          </p>
          <div>
            <button type="button" onClick={onConfirm}>
              {restore ? "Восстановить" : "Удалить"}
            </button>
            <button type="button" onClick={onCancel}>
              Отмена
            </button>
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
