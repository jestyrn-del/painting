import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./AdminNews.css";

import ArrowDark from '../../../public/Assets/Common-Right-Arrow-Dark.svg';
import Arrow from '../../../public/Assets/Common-Right-Arrow.svg';
import AddDark from '../../../public/Assets/Common-Add-Dark.svg';

import ExampleCardImage from '../../../public/Assets/Solution-image-2.svg';

import { AdminHeader } from '../../components/AdminHeader/AdminHeader';

type NewsItem = {
  id: number;
  date: string;
  category: string;
  title: string;
  description: string;
  image?: string;
};

const initialNews: NewsItem[] = [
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

function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="admin-news-card">
      {item.image ? (
        <img className="admin-news-card-image" src={item.image} alt=""/>
      ) : (
        <div className="admin-news-card-image admin-news-card-placeholder">
          <span>V</span>
        </div>
      )}

      <div className="admin-news-card-content">
        <div className="admin-news-card-meta">
          <time>{item.date}</time>
          <span>{item.category}</span>
        </div>

        <div className="admin-news-card-description">
          <h2>{item.title}</h2>
          <p>{item.description}</p>
        </div>

        <div className="admin-news-card-bottom">
          <Link to={`/admin/news/${item.id}`}>
            Читать <img src={Arrow} alt="arrow" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function AdminNews() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const filteredNews = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return initialNews;

    return initialNews.filter((item) =>
      [
        item.title,
        item.description,
        item.category,
        item.date,
      ]
      .join(" ").toLowerCase().includes(value),
    );
  }, [search]);

  return (
    <main className="admin-news-page">
      <AdminHeader />

      <div className="admin-news-shell">
        <section className="admin-news-content">
          <div className="admin-news-back">
            <button type="button" className="admin-news-back-button" onClick={() => navigate(-1)}>
              <img src={ArrowDark} alt="" />
              <span>Назад</span>
            </button>
          </div>

          <div className="admin-news-title-row">
            <h1>Новостной поток</h1>

            <Link className="admin-news-create-button" to="/admin/news/create">
              <img src={AddDark} alt="add" />
              <span>Добавить новость</span>
            </Link>
          </div>

          <h2 className="admin-news-section-title">Все новости</h2>

          {filteredNews.length > 0 ? (
            <div className="admin-news-grid">
              {filteredNews.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="admin-news-empty">
              <p>Новости не найдены</p>
              <span>Попробуйте изменить поисковый запрос</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}