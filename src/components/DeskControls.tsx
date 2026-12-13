import "./AdminHeader/AdminHeader.css";
import { useRef } from "react";
import { Link } from "react-router-dom";
import back from "../../public/Assets/Common-Right-Arrow-Dark.svg";
import close from "../../public/Assets/Common-Close.svg";
export function Back({ to }: { to: string }) {
  return (
    <Link className="desk-back" to={to}>
      <img src={back} alt="" />
      Назад
    </Link>
  );
}
export function Close() {
  return (
    <button type="submit" className="desk-close" aria-label="Закрыть">
      <img src={close} alt="" />
    </button>
  );
}
export function Publish() {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="admin-header-call-button"
        onClick={() => modal.current?.showModal()}
      >
        опубликовать все изменения
      </button>
      <dialog
        className="desk-dialog"
        aria-label="Публикация изменений"
        ref={modal}
      >
        <form method="dialog">
          <Close />
          <h3>
            Публикация
            <br />
            прошла успешно!
          </h3>
          <small>Демо · на сайте ничего не изменилось</small>
        </form>
      </dialog>
    </>
  );
}
