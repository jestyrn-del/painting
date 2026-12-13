import { Back } from "../../components/DeskControls";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AdminHeader } from "../../components/AdminHeader/AdminHeader";
import { failures } from "../../requestLog";
export default function ErrorLog() {
  const [query, search] = useState("");
  const rows = failures().filter((e) =>
    [e.id, e.action, e.status]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <main className="desk">
      <AdminHeader onSearch={search} />
      <section className="desk-stack">
        <Back to="/admin/requests" />
        <div className="desk-line">
          <h1>Заявки</h1>
          <strong>Журнал ошибок · {rows.length}</strong>
        </div>
        <p className="desk-note">
          Ошибки API заявок в этой вкладке с момента загрузки страницы.
          Серверный журнал рассылки не подключён.
        </p>
        <div className="desk-scroll">
          <table className="desk-log">
            <thead>
              <tr>
                {["Дата и время", "Операция", "Сервис", "Заявка", "Ошибка"].map(
                  (x) => (
                    <th key={x}>{x}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((e, i) => (
                <tr key={e.time + "-" + i}>
                  <td>{new Date(e.time).toLocaleString("ru-RU")}</td>
                  <td>{e.action}</td>
                  <td>API</td>
                  <td>
                    {e.id ? (
                      <Link to={"/admin/requests/" + e.id}>{e.id}</Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="desk-danger">HTTP {e.status}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={5}>
                    {query ? "Совпадений нет" : "Ошибок пока нет"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
