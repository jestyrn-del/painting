const ExampleCardImage = `${import.meta.env.BASE_URL}Assets/Solution-image-2.svg`;

export type NewsItem = {
  id: number;
  date: string;
  category: string;
  title: string;
  description: string;
  image?: string;
};

export const initialNews: NewsItem[] = [
  {
    id: 1,
    date: "01.01.2026",
    image: ExampleCardImage,
    category: "Технологии",
    title: "Заголовок новости",
    description: "Основной текст новости для отображения в карточке.",
  },
  {
    id: 2,
    date: "15.12.2025",
    category: "Производство",
    title: "Обновление производственных мощностей",
    description: "Рассказываем о новых возможностях нашего производства.",
  },
  {
    id: 3,
    date: "10.12.2025",
    category: "Компания",
    title: "Новые проекты компании",
    description: "Рассказываем о проектах и последних событиях компании.",
  },
  {
    id: 4,
    date: "05.12.2025",
    category: "Технологии",
    title: "Современные технологии окраски",
    description: "Новые решения для качественной обработки изделий.",
  },
  {
    id: 5,
    date: "28.11.2025",
    category: "Производство",
    title: "Работа нашего производства",
    description: "Подробнее о производственных процессах и оборудовании.",
  },
  {
    id: 6,
    date: "20.11.2025",
    category: "Компания",
    title: "Новости и события",
    description: "Важные события и новости нашей компании.",
  },
  {
    id: 7,
    date: "12.11.2025",
    category: "Технологии",
    title: "Новые решения для заказчиков",
    description: "Расширяем возможности и совершенствуем наши услуги.",
  },
];
