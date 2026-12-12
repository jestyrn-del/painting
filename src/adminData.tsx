import { useEffect, useState } from "react";
import { Link, Outlet, useOutletContext } from "react-router-dom";
import { admin } from "./api";
export function useAdminEmail() {
  return useOutletContext<string>();
}
export type Item = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  comment?: string;
  formType: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  reply?: string;
  replyHtml?: string;
  archivedAt?: string;
  notifiedAt?: string;
  notifyAfter?: string;
  files: { id: string; fileName: string }[];
  calculation?: { direction: string; equipmentType?: string };
  productionVisit?: { visitDate: string; visitTime: string };
};
export type RequestSummary = Omit<
  Item,
  | "files"
  | "replyHtml"
  | "reply"
  | "notifyAfter"
  | "notifiedAt"
  | "productionVisit"
  | "updatedAt"
>;
export const types: Record<string, string> = {
  callback: "Обратный звонок",
  calculation: "Расчёт",
  production_visit: "Визит на производство",
};
export const statuses: Record<string, string> = {
  New: "Не начат",
  InProgress: "В работе",
  Completed: "Завершено",
  Cancelled: "Отменено",
  Called: "Звонок записан",
  Sending: "Отправляется",
  Answered: "Ответ отправлен",
};
export function useData<T>(path: string) {
  const [data, set] = useState<T>();
  const [error, fail] = useState("");
  const [version, refresh] = useState(0);
  useEffect(() => {
    let current = true;
    fail("");
    set(undefined);
    admin(path)
      .then((r) => r.json())
      .then((d) => {
        if (current) set(d);
      })
      .catch((e) => {
        if (current) fail(e.message);
      });
    return () => {
      current = false;
    };
  }, [path, version]);
  return {
    data,
    reload: () => refresh((n) => n + 1),
    pending: error ? (
      <p role="alert">
        {error} <button onClick={() => refresh((n) => n + 1)}>Повторить</button>
      </p>
    ) : (
      <p>Загрузка…</p>
    ),
  };
}

export function AdminGate() {
  const { data, pending } = useData<{ mail: string; role: string[] }>(
    "/auth/me",
  );
  if (!data) return <main className="admin-requests">{pending}</main>;
  if (!data.role.some((r) => r === "Admin" || r === "SuperAdmin"))
    return (
      <p>
        Нет доступа. <Link to="/admin-login">Сменить аккаунт</Link>
      </p>
    );
  return <Outlet context={data.mail} />;
}

export const manualStatuses = [
  "В работе",
  "Не начат",
  "Завершено",
  "Отменено",
] as const;
export type RequestStatus = (typeof manualStatuses)[number];
const codes: Record<RequestStatus, string> = {
  "Не начат": "New",
  "В работе": "InProgress",
  Завершено: "Completed",
  Отменено: "Cancelled",
};
export function changeStatus(
  id: string,
  previous: string,
  label: RequestStatus,
) {
  return admin("/requests/" + id + "/status", "PATCH", {
    previous,
    status: codes[label],
  });
}
export function archiveRequest(id: string, archived: boolean) {
  return admin("/requests/" + id + "/archive", "PUT", archived);
}
