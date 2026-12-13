import { Back } from "../../components/DeskControls";
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { forms } from "./AdminForms";
import { useAccount } from "../../adminData";
export default function FormSettings() {
  const { formId } = useParams();
  const form = forms.find((f) => f.id === formId);
  return form ? (
    <Settings key={form.id} {...form} />
  ) : (
    <Navigate replace to="/admin/forms" />
  );
}
const channels = ["e-mail", "max", "telegram"];
function Settings({ id, title }: { id: string; title: string }) {
  const key = "form-draft:" + useAccount().mail + ":" + id;
  const [selected, setSelected] = useState<string[]>(() =>
    JSON.parse(sessionStorage.getItem(key) ?? '["e-mail"]'),
  );
  const [saved, setSaved] = useState(false);
  return (
    <main className="desk">
      <AdminHeader />
      <section className="desk-stack">
        <Back to="/admin/forms" />
        <div className="desk-line">
          <h1>Форма {title}</h1>
          <button
            className="desk-btn accent"
            onClick={() => {
              sessionStorage.setItem(key, JSON.stringify(selected));
              setSaved(true);
            }}
          >
            сохранить изменения
          </button>
        </div>
        <h2>Прием данных из формы</h2>
        <p>
          Отметьте, на какие подключенные сервисы нужно собирать данные из этой
          формы
        </p>
        <div className="desk-options">
          {channels.map((c) => (
            <label key={c}>
              <input
                type="checkbox"
                checked={selected.includes(c)}
                onChange={(e) => {
                  setSaved(false);
                  setSelected(
                    e.target.checked
                      ? [...selected, c]
                      : selected.filter((v) => v !== c),
                  );
                }}
              />
              {c}
            </label>
          ))}
        </div>
        <p className="desk-note" role="status">
          {saved ? "Черновик сохранён в этой вкладке. " : ""}Выбор каналов —
          предварительная настройка. Для всех форм действует{" "}
          <Link to="/admin/services/email">общий адрес e-mail</Link>.
        </p>
      </section>
    </main>
  );
}
