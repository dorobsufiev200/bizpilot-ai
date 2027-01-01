
import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

type Business = {
  id: string;
  business_name: string;
  business_type: string | null;
  city: string | null;
  country: string | null;
  slug: string;
  currency: string | null;
};

type Service = {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  price: number | null;
  duration_minutes: number | null;
};

const categories = [
  { name: "Все услуги", icon: "✦" },
  { name: "Красота", icon: "◈" },
  { name: "Здоровье", icon: "✧" },
  { name: "Стоматология", icon: "＋" },
  { name: "Автосервис", icon: "⌁" },
  { name: "Фитнес", icon: "◇" },
  { name: "Массаж и SPA", icon: "〰" },
  { name: "Образование", icon: "⌂" },
];

export default function PublicHome() {
  const [intro, setIntro] = useState(true);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("Все услуги");

  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), 2600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);

      const { data } = await supabase
        .from("business_profiles")
        .select("id,business_name,business_type,city,country,slug,currency")
        .eq("is_public", true)
        .order("created_at", { ascending: false });

      if (!active) return;

      const rows = (data || []) as Business[];
      setBusinesses(rows);

      if (rows.length) {
        const { data: serviceData } = await supabase
          .from("services")
          .select("id,business_id,name,description,price,duration_minutes")
          .in("business_id", rows.map((b) => b.id));

        if (active) setServices((serviceData || []) as Service[]);
      } else {
        setServices([]);
      }

      if (active) setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [businesses, loading]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const c = city.trim().toLowerCase();

    return businesses.filter((business) => {
      const businessServices = services.filter(
        (s) => s.business_id === business.id
      );

      const text = [
        business.business_name,
        business.business_type || "",
        ...businessServices.map((s) => s.name),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !q || text.includes(q);
      const matchesCity =
        !c || (business.city || "").toLowerCase().includes(c);

      const type = (business.business_type || "").toLowerCase();
      const matchesCategory =
        category === "Все услуги" ||
        (category === "Красота" && /beauty|красот|салон|barber|парикмах/.test(type)) ||
        (category === "Здоровье" && /health|medical|медицин|здоров/.test(type)) ||
        (category === "Стоматология" && /dental|стомат/.test(type)) ||
        (category === "Автосервис" && /auto|car|авто|сервис/.test(type)) ||
        (category === "Фитнес" && /fitness|фитнес|спорт|gym/.test(type)) ||
        (category === "Массаж и SPA" && /massage|spa|массаж/.test(type)) ||
        (category === "Образование" && /education|обуч|образован/.test(type));

      return matchesSearch && matchesCity && matchesCategory;
    });
  }, [businesses, services, search, city, category]);

  return (
    <>
      {intro && (
        <div className="intro">
          <div className="intro-content">
            <div className="intro-mark">
              <span>B</span>
              <i />
            </div>
            <div className="intro-name">BIZPILOT <span>AI</span></div>
            <div className="intro-line" />
            <div className="intro-caption">A smarter way to find services</div>
          </div>
          <div className="intro-bottom">DISCOVER · CONNECT · BOOK</div>
        </div>
      )}

      <div className="site">
        <header className="header">
          <a className="brand" href="/">
            <span className="brand-symbol">B<span>.</span></span>
            <span className="brand-name">bizpilot<span>ai</span></span>
          </a>

          <nav className="nav">
            <a href="#explore">Обзор</a>
            <a href="#categories">Категории</a>
            <a href="#businesses">Компании</a>
          </nav>

          <div className="header-actions">
            <a className="login-link" href="/login">Войти</a>
            <a className="header-button" href="/register">Для бизнеса <span>↗</span></a>
          </div>
        </header>

        <main>
          <section className="hero" id="explore">
            <div className="hero-glow" />
            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                НОВЫЙ УРОВЕНЬ СЕРВИСА
              </div>

              <h1>
                Найдите своё.
                <br />
                <em>Запишитесь легко.</em>
              </h1>

              <p className="hero-description">
                Пространство, где встречаются хорошие специалисты,
                качественные услуги и люди, которые ценят своё время.
              </p>

              <div className="search-panel">
                <div className="search-field">
                  <span className="field-icon">⌕</span>
                  <div>
                    <label>ЧТО ВЫ ИЩЕТЕ?</label>
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Услуга, специалист или компания"
                    />
                  </div>
                </div>

                <div className="search-divider" />

                <div className="search-field location-field">
                  <span className="field-icon">◎</span>
                  <div>
                    <label>ГОРОД</label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ваш город"
                    />
                  </div>
                </div>

                <button
                  className="search-button"
                  onClick={() =>
                    document.getElementById("businesses")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                >
                  Найти <span>↗</span>
                </button>
              </div>

              <div className="hero-note">
                <span>✦</span> Открывайте новые возможности рядом с вами
              </div>
            </div>

            <div className="hero-side">
              <div className="side-orbit orbit-one" />
              <div className="side-orbit orbit-two" />
              <div className="hero-emblem">
                <span className="emblem-letter">B</span>
                <span className="emblem-star">✳</span>
              </div>
              <div className="floating-label label-top">YOUR WORLD OF SERVICES</div>
              <div className="floating-label label-bottom">DISCOVER SOMETHING BETTER</div>
            </div>

            <div className="hero-index">01 — DISCOVER</div>
          </section>

          <section className="category-section reveal" id="categories">
            <div className="section-heading">
              <div>
                <div className="section-kicker">EXPLORE BY CATEGORY</div>
                <h2>Что вам <em>интересно?</em></h2>
              </div>
              <p>Выберите направление и найдите подходящий сервис.</p>
            </div>

            <div className="category-grid">
              {categories.map((item, index) => (
                <button
                  key={item.name}
                  className={`category-card ${category === item.name ? "selected" : ""}`}
                  onClick={() => {
                    setCategory(item.name);
                    document.getElementById("businesses")?.scrollIntoView({
                      behavior: "smooth",
                    });
                  }}
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <span className="category-icon">{item.icon}</span>
                  <span className="category-name">{item.name}</span>
                  <span className="category-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>

          <section className="business-section reveal" id="businesses">
            <div className="section-heading">
              <div>
                <div className="section-kicker">CURATED FOR YOU</div>
                <h2>Места, которые <em>стоит открыть.</em></h2>
              </div>
              <div className="results-count">
                {filtered.length.toString().padStart(2, "0")} <span>КОМПАНИЙ</span>
              </div>
            </div>

            {loading ? (
              <div className="empty-state">Загружаем компании...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <span className="empty-symbol">✧</span>
                <h3>Здесь начинается поиск.</h3>
                <p>
                  Пока подходящих компаний нет. Попробуйте изменить запрос
                  или загляните сюда немного позже.
                </p>
                <button
                  className="reset-button"
                  onClick={() => {
                    setSearch("");
                    setCity("");
                    setCategory("Все услуги");
                  }}
                >
                  Сбросить фильтры ↗
                </button>
              </div>
            ) : (
              <div className="business-grid">
                {filtered.map((business, index) => {
                  const businessServices = services.filter(
                    (s) => s.business_id === business.id
                  );

                  return (
                    <a
                      className="business-card"
                      href={`/b/${business.slug}`}
                      key={business.id}
                      style={{ animationDelay: `${index * 90}ms` }}
                    >
                      <div className="business-card-top">
                        <span className="business-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="business-open">ОТКРЫТЬ ПРОФИЛЬ ↗</span>
                      </div>
                      <div className="business-monogram">
                        {(business.business_name || "B").charAt(0).toUpperCase()}
                      </div>
                      <div className="business-info">
                        <div className="business-type">
                          {business.business_type || "Услуги"}
                        </div>
                        <h3>{business.business_name}</h3>
                        <p className="business-location">
                          ◎ {[business.city, business.country].filter(Boolean).join(", ") || "Местоположение не указано"}
                        </p>
                        <div className="business-card-bottom">
                          <span>{businessServices.length} услуг</span>
                          <span className="card-arrow">↗</span>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </section>

          <section className="business-cta reveal">
            <div className="cta-decoration">B.</div>
            <div className="cta-content">
              <div className="section-kicker">FOR BUSINESS OWNERS</div>
              <h2>Ваш бизнес заслуживает <em>большего.</em></h2>
              <p>
                Создайте профиль компании, представьте свои услуги
                и станьте частью новой платформы.
              </p>
              <a href="/register" className="cta-button">
                Добавить компанию <span>↗</span>
              </a>
            </div>
            <div className="cta-side-text">GROW WITH BIZPILOT AI</div>
          </section>
        </main>

        <footer className="footer">
          <a className="brand footer-brand" href="/">
            <span className="brand-symbol">B<span>.</span></span>
            <span className="brand-name">bizpilot<span>ai</span></span>
          </a>
          <span className="footer-copy">© 2027 BIZPILOT AI. ALL RIGHTS RESERVED.</span>
          <a href="/register" className="footer-link">Присоединиться ↗</a>
        </footer>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap');

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; background: #101311; }
        .site {
          min-height: 100vh;
          background: #101311;
          color: #eeeae0;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }
        .intro {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: #101311;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-direction: column;
          animation: introOut .65s ease 2.05s forwards;
        }
        .intro-content { text-align: center; animation: introRise 1s ease both; }
        .intro-mark {
          position: relative;
          width: 76px;
          height: 76px;
          margin: 0 auto 25px;
          border: 1px solid #bba77b;
          display: grid;
          place-items: center;
          transform: rotate(45deg);
          animation: markReveal 1.1s cubic-bezier(.2,.8,.2,1) both;
        }
        .intro-mark span {
          font-family: 'Playfair Display', serif;
          font-size: 46px;
          color: #d7c39a;
          transform: rotate(-45deg);
        }
        .intro-mark i {
          position: absolute;
          width: 7px;
          height: 7px;
          background: #d7c39a;
          right: -4px;
          top: -4px;
          border-radius: 50%;
        }
        .intro-name {
          font-size: 21px;
          letter-spacing: 8px;
          font-weight: 500;
          color: #f0ede4;
        }
        .intro-name span { color: #c7b184; }
        .intro-line {
          height: 1px;
          width: 0;
          background: #bba77b;
          margin: 21px auto 15px;
          animation: lineGrow .8s ease .5s forwards;
        }
        .intro-caption {
          color: #888b81;
          font-size: 10px;
          letter-spacing: 3px;
          text-transform: uppercase;
          opacity: 0;
          animation: fadeIn .7s ease .9s forwards;
        }
        .intro-bottom {
          position: absolute;
          bottom: 35px;
          font-size: 9px;
          letter-spacing: 4px;
          color: #666b60;
        }
        @keyframes introOut { to { opacity: 0; visibility: hidden; } }
        @keyframes introRise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes markReveal { from { opacity: 0; transform: rotate(20deg) scale(.6); } to { opacity: 1; transform: rotate(45deg) scale(1); } }
        @keyframes lineGrow { to { width: 125px; } }
        @keyframes fadeIn { to { opacity: 1; } }

        .header {
          height: 86px;
          padding: 0 7.5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(220,215,195,.09);
          position: relative;
          z-index: 2;
        }
        .brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: #eeeae0; }
        .brand-symbol {
          font-family: 'Playfair Display', serif;
          font-size: 32px;
          color: #c7b184;
          line-height: 1;
        }
        .brand-symbol span { color: #eeeae0; }
        .brand-name { font-size: 17px; letter-spacing: -.7px; font-weight: 600; }
        .brand-name span { color: #c7b184; }
        .nav { display: flex; align-items: center; gap: 38px; }
        .nav a, .login-link {
          color: #a4a69b;
          text-decoration: none;
          font-size: 12px;
          transition: color .25s;
        }
        .nav a:hover, .login-link:hover { color: #d7c39a; }
        .header-actions { display: flex; align-items: center; gap: 27px; }
        .header-button {
          text-decoration: none;
          background: #c7b184;
          color: #151812;
          padding: 13px 18px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .3px;
          transition: .25s;
        }
        .header-button:hover, .cta-button:hover { background: #e0d0aa; transform: translateY(-2px); }
        .header-button span { margin-left: 12px; }

        .hero {
          min-height: 650px;
          padding: 100px 7.5% 90px;
          position: relative;
          display: flex;
          align-items: center;
          border-bottom: 1px solid rgba(220,215,195,.09);
        }
        .hero-glow {
          position: absolute;
          width: 680px;
          height: 680px;
          right: 2%;
          top: -100px;
          background: radial-gradient(circle, rgba(174,151,101,.13), rgba(16,19,17,0) 68%);
          pointer-events: none;
        }
        .hero-content { max-width: 720px; position: relative; z-index: 1; animation: heroIn 1s ease .15s both; }
        @keyframes heroIn { from { opacity: 0; transform: translateY(25px); } to { opacity: 1; transform: translateY(0); } }
        .eyebrow, .section-kicker {
          font-size: 9px;
          letter-spacing: 3px;
          color: #bba77b;
          font-weight: 600;
        }
        .eyebrow { display: flex; align-items: center; gap: 11px; margin-bottom: 27px; }
        .eyebrow-dot { width: 6px; height: 6px; background: #c7b184; border-radius: 50%; box-shadow: 0 0 12px #c7b184; }
        h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(53px, 6.4vw, 88px);
          font-weight: 500;
          line-height: 1.08;
          letter-spacing: -3px;
          margin: 0;
        }
        h1 em, h2 em { color: #c7b184; font-weight: 500; }
        .hero-description {
          color: #999d91;
          max-width: 470px;
          font-size: 14px;
          line-height: 1.9;
          margin: 27px 0 34px;
        }
        .search-panel {
          display: flex;
          align-items: center;
          background: #1b201c;
          border: 1px solid rgba(199,177,132,.3);
          padding: 12px;
          max-width: 760px;
          box-shadow: 0 18px 60px rgba(0,0,0,.2);
        }
        .search-field { display: flex; align-items: center; gap: 13px; padding: 7px 15px; flex: 1; min-width: 0; }
        .field-icon { font-size: 25px; color: #c7b184; }
        .search-field label { display: block; font-size: 8px; letter-spacing: 1.5px; color: #a69b7e; margin-bottom: 6px; }
        .search-field input { border: 0; outline: 0; background: transparent; color: #eeeae0; font: inherit; font-size: 12px; width: 100%; min-width: 0; }
        .search-field input::placeholder { color: #777b70; }
        .search-divider { height: 35px; width: 1px; background: rgba(220,215,195,.13); }
        .search-button {
          border: 0;
          background: #c7b184;
          color: #141711;
          padding: 17px 23px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .25s;
          white-space: nowrap;
        }
        .search-button:hover { background: #e0d0aa; }
        .search-button span { margin-left: 15px; }
        .hero-note { margin-top: 21px; color: #777d71; font-size: 10px; letter-spacing: .4px; }
        .hero-note span { color: #c7b184; margin-right: 7px; }
        .hero-side {
          position: absolute;
          right: 8%;
          top: 50%;
          transform: translateY(-50%);
          width: 350px;
          height: 350px;
          display: grid;
          place-items: center;
          opacity: .8;
        }
        .side-orbit { position: absolute; border: 1px solid rgba(199,177,132,.2); border-radius: 50%; }
        .orbit-one { width: 290px; height: 290px; animation: rotate 28s linear infinite; }
        .orbit-one:before, .orbit-one:after { content: ''; position: absolute; width: 7px; height: 7px; border-radius: 50%; background: #c7b184; }
        .orbit-one:before { top: 30px; left: 43px; }
        .orbit-one:after { bottom: 40px; right: 20px; }
        .orbit-two { width: 220px; height: 220px; border-style: dashed; animation: rotate 42s linear infinite reverse; }
        @keyframes rotate { to { transform: rotate(360deg); } }
        .hero-emblem {
          width: 145px;
          height: 145px;
          border: 1px solid #9c8961;
          transform: rotate(45deg);
          display: grid;
          place-items: center;
          box-shadow: 0 0 65px rgba(199,177,132,.1), inset 0 0 35px rgba(199,177,132,.05);
          animation: emblemFloat 5s ease-in-out infinite;
        }
        @keyframes emblemFloat { 50% { transform: rotate(45deg) translateY(-9px); } }
        .emblem-letter { transform: rotate(-45deg); font-family: 'Playfair Display',serif; font-size: 100px; color: #c7b184; }
        .emblem-star { position: absolute; color: #eee2c6; font-size: 18px; right: 10px; top: 8px; transform: rotate(-45deg); }
        .floating-label { position: absolute; color: #8d8d7e; font-size: 8px; letter-spacing: 2px; }
        .label-top { top: 15px; right: -25px; }
        .label-bottom { bottom: 12px; left: -20px; }
        .hero-index { position: absolute; bottom: 28px; left: 7.5%; color: #62685d; font-size: 9px; letter-spacing: 2px; }

        .category-section, .business-section { padding: 105px 7.5%; }
        .section-heading { display: flex; justify-content: space-between; align-items: end; gap: 25px; margin-bottom: 42px; }
        .section-heading h2, .cta-content h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(35px, 4vw, 52px);
          font-weight: 500;
          letter-spacing: -1.5px;
          line-height: 1.15;
          margin: 14px 0 0;
        }
        .section-heading > p { color: #92978b; font-size: 12px; max-width: 230px; line-height: 1.8; margin: 0 0 5px; }
        .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .category-card {
          min-height: 145px;
          position: relative;
          text-align: left;
          border: 1px solid rgba(220,215,195,.12);
          background: #171b18;
          color: #eeeae0;
          padding: 23px;
          cursor: pointer;
          transition: .3s ease;
          font-family: inherit;
        }
        .category-card:hover, .category-card.selected { border-color: #9c8961; background: #20251f; transform: translateY(-4px); }
        .category-icon { display: block; font-size: 25px; color: #c7b184; margin-bottom: 27px; }
        .category-name { font-size: 13px; font-weight: 500; }
        .category-arrow { position: absolute; right: 20px; bottom: 20px; color: #9b927d; font-size: 16px; }
        .business-section { background: #151916; border-top: 1px solid rgba(220,215,195,.07); }
        .results-count { color: #c7b184; font-size: 27px; font-family: 'Playfair Display',serif; }
        .results-count span { display: block; color: #777d71; font-family: 'DM Sans',sans-serif; font-size: 8px; letter-spacing: 2px; text-align: right; margin-top: 5px; }
        .business-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 17px; }
        .business-card {
          display: block;
          text-decoration: none;
          color: #eeeae0;
          border: 1px solid rgba(220,215,195,.12);
          background: #1b201c;
          padding: 22px;
          min-height: 300px;
          transition: .3s ease;
        }
        .business-card:hover { border-color: #a28e65; transform: translateY(-5px); background: #20261f; }
        .business-card-top { display: flex; justify-content: space-between; align-items: center; }
        .business-number { font-family: 'Playfair Display',serif; color: #c7b184; font-size: 18px; }
        .business-open { color: #85897c; font-size: 8px; letter-spacing: 1px; }
        .business-monogram {
          width: 66px;
          height: 66px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(199,177,132,.45);
          color: #c7b184;
          font-family: 'Playfair Display',serif;
          font-size: 37px;
          margin: 30px 0 24px;
        }
        .business-type { color: #c7b184; font-size: 9px; letter-spacing: 1.7px; text-transform: uppercase; }
        .business-info h3 { font-family: 'Playfair Display',serif; font-weight: 500; font-size: 25px; margin: 9px 0; }
        .business-location { color: #969b8f; font-size: 11px; }
        .business-card-bottom { border-top: 1px solid rgba(220,215,195,.1); padding-top: 16px; margin-top: 22px; display: flex; justify-content: space-between; color: #8e9386; font-size: 10px; }
        .card-arrow { color: #c7b184; font-size: 17px; }
        .empty-state { text-align: center; padding: 75px 20px; border: 1px solid rgba(220,215,195,.1); }
        .empty-symbol { color: #c7b184; font-size: 30px; }
        .empty-state h3 { font-family: 'Playfair Display',serif; font-size: 27px; font-weight: 500; }
        .empty-state p { color: #93988b; font-size: 12px; line-height: 1.8; max-width: 380px; margin: 0 auto 20px; }
        .reset-button { border: 0; background: none; color: #c7b184; cursor: pointer; font: inherit; font-size: 11px; }
        .business-cta {
          margin: 85px 7.5%;
          min-height: 350px;
          padding: 65px 7%;
          position: relative;
          background: #c7b184;
          color: #171a14;
          overflow: hidden;
          display: flex;
          align-items: center;
        }
        .cta-content { position: relative; z-index: 1; max-width: 610px; }
        .cta-content .section-kicker { color: #5b523e; }
        .cta-content h2 { font-size: clamp(36px, 4vw, 52px); }
        .cta-content h2 em { color: #fff8e9; }
        .cta-content p { color: #514d40; font-size: 13px; line-height: 1.9; max-width: 430px; margin: 20px 0 27px; }
        .cta-button { display: inline-block; padding: 16px 21px; text-decoration: none; color: #e9e5d9; background: #171a14; font-size: 11px; transition: .25s; }
        .cta-button span { margin-left: 25px; }
        .cta-decoration { position: absolute; right: 10%; top: -100px; font-family: 'Playfair Display',serif; font-size: 420px; line-height: 1; color: rgba(255,255,255,.13); }
        .cta-side-text { position: absolute; right: 5%; bottom: 25px; font-size: 8px; letter-spacing: 3px; color: #5c543e; }
        .footer { padding: 28px 7.5%; border-top: 1px solid rgba(220,215,195,.1); display: flex; justify-content: space-between; align-items: center; gap: 20px; }
        .footer-brand .brand-symbol { font-size: 25px; }
        .footer-brand .brand-name { font-size: 14px; }
        .footer-copy, .footer-link { color: #747a6e; font-size: 8px; letter-spacing: 1px; text-decoration: none; }
        .footer-link { color: #c7b184; }
        .reveal { opacity: 0; transform: translateY(22px); transition: opacity .8s ease, transform .8s ease; }
        .reveal.visible { opacity: 1; transform: translateY(0); }

        @media (max-width: 900px) {
          .hero-side { right: -90px; opacity: .35; }
          .hero-content { max-width: 680px; }
          .category-grid { grid-template-columns: repeat(2,1fr); }
          .business-grid { grid-template-columns: repeat(2,1fr); }
          .nav { gap: 17px; }
        }
        @media (max-width: 600px) {
          .header { height: 70px; padding: 0 20px; }
          .brand-symbol { font-size: 28px; }
          .brand-name { font-size: 15px; }
          .nav { display: none; }
          .header-actions { gap: 14px; }
          .login-link { font-size: 11px; }
          .header-button { padding: 11px 12px; font-size: 10px; }
          .header-button span { margin-left: 5px; }
          .hero { min-height: 620px; padding: 80px 22px 75px; align-items: flex-start; }
          .hero-side { width: 220px; height: 220px; right: -80px; top: 63%; opacity: .17; }
          .orbit-one { width: 190px; height: 190px; }
          .orbit-two { width: 145px; height: 145px; }
          .hero-emblem { width: 95px; height: 95px; }
          .emblem-letter { font-size: 65px; }
          .floating-label { display: none; }
          h1 { font-size: 54px; letter-spacing: -2px; }
          .hero-description { font-size: 12px; max-width: 340px; margin: 23px 0 28px; }
          .search-panel { display: block; padding: 8px; }
          .search-field { padding: 11px 10px; }
          .search-divider { height: 1px; width: 100%; }
          .search-button { width: 100%; margin-top: 7px; padding: 15px; }
          .hero-note { font-size: 9px; }
          .hero-index { left: 22px; }
          .category-section, .business-section { padding: 70px 20px; }
          .section-heading { display: block; margin-bottom: 30px; }
          .section-heading h2, .cta-content h2 { font-size: 37px; }
          .section-heading > p { margin-top: 16px; }
          .category-grid { gap: 9px; }
          .category-card { min-height: 125px; padding: 16px; }
          .category-icon { margin-bottom: 19px; }
          .category-name { font-size: 11px; }
          .category-arrow { right: 13px; bottom: 13px; }
          .business-grid { grid-template-columns: 1fr; gap: 12px; }
          .business-card { min-height: 270px; }
          .results-count { margin-top: 20px; text-align: left; }
          .results-count span { text-align: left; }
          .business-cta { margin: 50px 20px; padding: 50px 25px; min-height: 370px; }
          .cta-decoration { font-size: 270px; right: -40px; top: 30px; }
          .cta-side-text { display: none; }
          .footer { padding: 25px 20px; flex-wrap: wrap; }
          .footer-copy { order: 3; width: 100%; }
          .intro-name { font-size: 18px; letter-spacing: 5px; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
        }
      `}</style>
    </>
  );
}
