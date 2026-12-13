type Entry = { time: number; id?: string; action: string; status: number };
const entries: Entry[] = [];
export const failures = () => entries.slice();
export function clearFailures() {
  entries.length = 0;
}
export function recordFailure(path: string, method: string, status: number) {
  const [, , id, op] = path.split("/");
  const action =
    method === "GET"
      ? "Загрузка данных"
      : op === "archive"
        ? "Изменение архива"
        : op === "status"
          ? "Смена статуса"
          : "Обработка заявки";
  entries.unshift({
    time: Date.now(),
    id: /^[a-f0-9-]{36}$/i.test(id) ? id : undefined,
    action,
    status,
  });
  if (entries.length > 100) entries.pop();
}
