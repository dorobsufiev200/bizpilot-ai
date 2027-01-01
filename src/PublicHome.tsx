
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
  { name: "Все услуги", icon: "✳" },
  { name: "Красота", icon: "✧" },
  { name: "Здоровье", icon: "＋" },
  { name: "Стоматология", icon: "◈" },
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
    const timer = window.setTimeout(() => setIntro(false), 3500);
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
    return () => { active = false; };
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
      { threshold: 0.1 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [businesses, loading]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const c = city.trim().toLowerCase();

    return businesses.filter((business) => {
      const items = services.filter((s) => s.business_id === business.id);
      const text = [
        business.business_name,
        business.business_type || "",
        ...items.map((s) => s.name),
      ].join(" ").toLowerCase();

      const matchesSearch = !q || text.includes(q);
      const matchesCity = !c || (business.city || "").toLowerCase().includes(c);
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
          <div className="intro-grain" />
          <div className="intro-light intro-light-one" />
          <div className="intro-light intro-light-two" />
          <div className="intro-content">
            <div className="intro-symbol">
              <svg viewBox="0 0 100 100" className="logo-drawing">
                <path d="M25 15 L25 85 L53 85 C86 85 86 55 55 50 C85 45 80 15 53 15 Z" />
                <path className="logo-detail" d="M40 32 L53 32 C68 32 68 45 53 45 L40 45 M40 58 L55 58 C72 58 72 69 55 69 L40 69" />
              </svg>
              <span className="intro-star">✳</span>
            </div>
            <div className="intro-name">BIZPILOT <span>AI</span></div>
            <div className="intro-rule"><i /></div>
            <div className="intro-caption">A WORLD OF BETTER SERVICES</div>
          </div>
          <div className="intro-bottom">
            <span>DISCOVER</span><i /><span>CONNECT</span><i /><span>EXPERIENCE</span>
          </div>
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
            <div className="hero-grid" />
            <div className="hero-glow" />
            <div className="hero-glow hero-glow-small" />

            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                НОВАЯ КУЛЬТУРА СЕРВИСА
              </div>

              <h1>
                Мир услуг.
                <br />
                <em>Новый уровень.</em>
              </h1>

              <p className="hero-description">
                Находите талантливых специалистов, открывайте интересные места
                и выбирайте сервис, который соответствует вашим ожиданиям.
              </p>

              <div className="search-panel">
                <div className="search-field">
                  <span className="field-icon">⌕</span>
                  <div>
                    <label>ЧТО ВЫ ИЩЕТЕ?</label>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Услуга или компания" />
                  </div>
                </div>
                <div className="search-divider" />
                <div className="search-field location-field">
                  <span className="field-icon">◎</span>
                  <div>
                    <label>ГОРОД</label>
                    <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ваш город" />
                  </div>
                </div>
                <button className="search-button" onClick={() => document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" })}>
                  Найти <span>↗</span>
                </button>
              </div>

              <div className="hero-note">
                <span>✦</span> Хороший сервис начинается с правильного выбора
              </div>
            </div>

            <div className="hero-art">
              <div className="art-ring ring-one" />
              <div className="art-ring ring-two" />
              <div className="art-ring ring-three" />
              <div className="art-core">
                <span>B</span>
                <i>✳</i>
              </div>
              <div className="art-orbit-dot dot-one" />
              <div className="art-orbit-dot dot-two" />
              <div className="art-orbit-dot dot-three" />
              <div className="art-caption art-caption-top">YOUR WORLD</div>
              <div className="art-caption art-caption-bottom">WITHOUT LIMITS</div>
            </div>
            <div className="hero-index">01 — DISCOVER</div>
            <div className="hero-scroll">SCROLL TO EXPLORE <span>↓</span></div>
          </section>

          <section className="category-section reveal" id="categories">
            <div className="section-heading">
              <div>
                <div className="section-kicker">EXPLORE BY CATEGORY</div>
                <h2>Откройте мир <em>возможностей.</em></h2>
              </div>
              <p>Всё необходимое — в одном пространстве.</p>
            </div>

            <div className="category-grid">
              {categories.map((item, index) => (
                <button
                  key={item.name}
                  className={`category-card ${category === item.name ? "selected" : ""}`}
                  onClick={() => {
                    setCategory(item.name);
                    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <span className="category-number">0{index + 1}</span>
                  <span className="category-icon">{item.icon}</span>
                  <span className="category-name">{item.name}</span>
                  <span className="category-arrow">↗</span>
                  <span className="category-shine" />
                </button>
              ))}
            </div>
          </section>

          <section className="business-section reveal" id="businesses">
            <div className="section-heading">
              <div>
                <div className="section-kicker">SELECTED PLACES & PEOPLE</div>
                <h2>Найдите то, что <em>вам близко.</em></h2>
              </div>
              <div className="results-count">
                {filtered.length.toString().padStart(2, "0")}
                <span>КОМПАНИЙ</span>
              </div>
            </div>

            {loading ? (
              <div className="empty-state">Загружаем компании...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <span className="empty-symbol">✧</span>
                <h3>Всё интересное впереди.</h3>
                <p>Пока подходящих компаний нет. Попробуйте изменить запрос или загляните позже.</p>
                <button className="reset-button" onClick={() => { setSearch(""); setCity(""); setCategory("Все услуги"); }}>
                  Сбросить фильтры ↗
                </button>
              </div>
            ) : (
              <div className="business-grid">
                {filtered.map((business, index) => {
                  const businessServices = services.filter((s) => s.business_id === business.id);
                  return (
                    <a className="business-card" href={`/b/${business.slug}`} key={business.id} style={{ animationDelay: `${index * 110}ms` }}>
                      <div className="business-card-top">
                        <span className="business-number">{String(index + 1).padStart(2, "0")}</span>
                        <span className="business-open">ОТКРЫТЬ ПРОФИЛЬ ↗</span>
                      </div>
                      <div className="business-monogram">
                        {(business.business_name || "B").charAt(0).toUpperCase()}
                        <span>✳</span>
                      </div>
                      <div className="business-type">{business.business_type || "Услуги"}</div>
                      <h3>{business.business_name}</h3>
                      <p className="business-location">◎ {[business.city, business.country].filter(Boolean).join(", ") || "Местоположение не указано"}</p>
                      <div className="business-card-bottom">
                        <span>{businessServices.length} услуг</span>
                        <span className="card-arrow">↗</span>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </section>

          <section className="business-cta reveal">
            <div className="cta-decoration">B.</div>
            <div className="cta-orbit" />
            <div className="cta-content">
              <div className="section-kicker">FOR BUSINESS OWNERS</div>
              <h2>Создайте своё <em>пространство.</em></h2>
              <p>Представьте свой бизнес, добавьте услуги и откройте новые возможности для роста.</p>
              <a href="/register" className="cta-button">Стать партнёром <span>↗</span></a>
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
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Cormorant+Garamond:wght@400;500;600;700&display=swap');

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; background: #101311; }
        .site { min-height: 100vh; background: #101311; color: #eeeae0; font-family: 'Manrope', sans-serif; overflow: hidden; }
        .intro { position: fixed; inset: 0; z-index: 1000; background: #0c100e; display: flex; justify-content: center; align-items: center; flex-direction: column; overflow: hidden; animation: introOut 1s cubic-bezier(.76,0,.24,1) 2.8s forwards; }
        .intro-grain { position: absolute; inset: 0; opacity: .13; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E"); }
        .intro-light { position: absolute; width: 500px; height: 500px; border-radius: 50%; filter: blur(100px); opacity: .2; }
        .intro-light-one { background: #a68b51; animation: lightDrift 5s ease-in-out infinite alternate; }
        .intro-light-two { background: #526e59; transform: translate(180px,100px); opacity: .11; animation: lightDrift 7s ease-in-out infinite alternate-reverse; }
        @keyframes lightDrift { to { transform: translate(70px,-60px) scale(1.25); } }
        .intro-content { text-align: center; position: relative; z-index: 1; animation: introRise 1.2s cubic-bezier(.2,.8,.2,1) both; }
        .intro-symbol { width: 110px; height: 110px; position: relative; margin: 0 auto 30px; border: 1px solid rgba(201,177,128,.5); transform: rotate(45deg); box-shadow: 0 0 60px rgba(201,177,128,.12), inset 0 0 30px rgba(201,177,128,.08); animation: symbolFloat 5s ease-in-out infinite; }
        .logo-drawing { width: 100%; height: 100%; padding: 18px; transform: rotate(-45deg); overflow: visible; }
        .logo-drawing path { fill: none; stroke: #d3bd8f; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 300; stroke-dashoffset: 300; animation: drawLogo 2s cubic-bezier(.65,0,.35,1) .25s forwards; }
        .logo-drawing .logo-detail { stroke: #eee2c6; stroke-width: 2; animation-delay: .75s; }
        .intro-star { position: absolute; right: -15px; top: -19px; color: #e5d4ac; font-size: 24px; animation: starPulse 2.5s ease-in-out infinite; }
        @keyframes drawLogo { to { stroke-dashoffset: 0; } }
        @keyframes symbolFloat { 50% { transform: rotate(45deg) translateY(-9px); } }
        @keyframes starPulse { 50% { transform: rotate(90deg) scale(1.3); text-shadow: 0 0 20px #d6bd8b; } }
        .intro-name { font-family: 'Manrope', sans-serif; font-size: 23px; letter-spacing: 9px; font-weight: 600; color: #f0ede4; opacity: 0; animation: fadeIn .8s ease 1.1s forwards; }
        .intro-name span { color: #c7b184; }
        .intro-rule { width: 160px; height: 1px; background: rgba(199,177,132,.18); margin: 23px auto 18px; overflow: hidden; }
        .intro-rule i { display: block; width: 0; height: 100%; background: #d7c39a; box-shadow: 0 0 15px #d7c39a; animation: ruleGrow 1s ease 1.2s forwards; }
        .intro-caption { color: #969385; font-size: 9px; letter-spacing: 4px; opacity: 0; animation: fadeIn 1s ease 1.5s forwards; }
        .intro-bottom { position: absolute; bottom: 40px; display: flex; align-items: center; gap: 15px; color: #74796d; font-size: 8px; letter-spacing: 3px; }
        .intro-bottom i { width: 3px; height: 3px; background: #c7b184; border-radius: 50%; }
        @keyframes introOut { to { opacity: 0; visibility: hidden; transform: scale(1.04); } }
        @keyframes introRise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { to { opacity: 1; } }
        @keyframes ruleGrow { to { width: 100%; } }

        .header { height: 86px; padding: 0 7.5%; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(220,215,195,.09); position: relative; z-index: 2; background: rgba(16,19,17,.86); backdrop-filter: blur(18px); }
        .brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: #eeeae0; }
        .brand-symbol { font-family: 'Cormorant Garamond',serif; font-size: 39px; color: #c7b184; line-height: 1; }
        .brand-symbol span { color: #eeeae0; }
        .brand-name { font-size: 17px; letter-spacing: -.7px; font-weight: 700; }
        .brand-name span { color: #c7b184; }
        .nav { display: flex; align-items: center; gap: 38px; }
        .nav a,.login-link { color: #a4a69b; text-decoration: none; font-size: 11px; transition: color .3s; }
        .nav a:hover,.login-link:hover { color: #d7c39a; }
        .header-actions { display: flex; align-items: center; gap: 27px; }
        .header-button { text-decoration: none; background: #c7b184; color: #151812; padding: 14px 19px; font-size: 10px; font-weight: 800; letter-spacing: .3px; transition: .35s; }
        .header-button:hover { background: #e0d0aa; box-shadow: 0 0 30px rgba(199,177,132,.25); transform: translateY(-3px); }
        .header-button span { margin-left: 12px; }

        .hero { min-height: 690px; padding: 100px 7.5% 90px; position: relative; display: flex; align-items: center; border-bottom: 1px solid rgba(220,215,195,.09); isolation: isolate; }
        .hero-grid { position: absolute; inset: 0; z-index: -2; opacity: .14; background-image: linear-gradient(rgba(199,177,132,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(199,177,132,.12) 1px,transparent 1px); background-size: 75px 75px; mask-image: linear-gradient(90deg,black,transparent 85%); }
        .hero-glow { position: absolute; width: 680px; height: 680px; right: 2%; top: -100px; background: radial-gradient(circle,rgba(174,151,101,.18),rgba(16,19,17,0) 68%); pointer-events: none; animation: glowBreath 8s ease-in-out infinite alternate; }
        .hero-glow-small { width: 260px; height: 260px; right: 28%; top: 55%; background: radial-gradient(circle,rgba(105,135,105,.12),transparent 70%); animation-delay: -3s; }
        @keyframes glowBreath { to { transform: scale(1.3) translate(-25px,25px); opacity: .55; } }
        .hero-content { max-width: 720px; position: relative; z-index: 1; animation: heroIn 1.1s ease .3s both; }
        @keyframes heroIn { from { opacity: 0; transform: translateY(35px); } to { opacity: 1; transform: translateY(0); } }
        .eyebrow,.section-kicker { font-size: 9px; letter-spacing: 3px; color: #bba77b; font-weight: 700; }
        .eyebrow { display: flex; align-items: center; gap: 11px; margin-bottom: 27px; }
        .eyebrow-dot { width: 6px; height: 6px; background: #c7b184; border-radius: 50%; box-shadow: 0 0 12px #c7b184; animation: dotPulse 2s infinite; }
        @keyframes dotPulse { 50% { box-shadow: 0 0 22px 5px rgba(199,177,132,.5); } }
        h1 { font-family: 'Cormorant Garamond',serif; font-size: clamp(70px,8vw,108px); font-weight: 500; line-height: .96; letter-spacing: -3px; margin: 0; }
        h1 em,h2 em { color: #c7b184; font-weight: 500; }
        .hero-description { color: #a2a59a; max-width: 470px; font-size: 13px; line-height: 2; margin: 30px 0 35px; }
        .search-panel { display: flex; align-items: center; background: rgba(27,32,28,.92); border: 1px solid rgba(199,177,132,.35); padding: 12px; max-width: 760px; box-shadow: 0 20px 70px rgba(0,0,0,.3); backdrop-filter: blur(15px); transition: border-color .35s,box-shadow .35s; }
        .search-panel:focus-within { border-color: #c7b184; box-shadow: 0 0 35px rgba(199,177,132,.1); }
        .search-field { display: flex; align-items: center; gap: 13px; padding: 7px 15px; flex: 1; min-width: 0; }
        .field-icon { font-size: 25px; color: #c7b184; }
        .search-field label { display: block; font-size: 8px; letter-spacing: 1.5px; color: #a69b7e; margin-bottom: 6px; }
        .search-field input { border: 0; outline: 0; background: transparent; color: #eeeae0; font: inherit; font-size: 11px; width: 100%; min-width: 0; }
        .search-field input::placeholder { color: #777b70; }
        .search-divider { height: 35px; width: 1px; background: rgba(220,215,195,.13); }
        .search-button { border: 0; background: #c7b184; color: #141711; padding: 17px 23px; font-family: inherit; font-size: 11px; font-weight: 800; cursor: pointer; transition: .35s; white-space: nowrap; }
        .search-button:hover { background: #e0d0aa; box-shadow: 0 0 25px rgba(199,177,132,.35); transform: translateY(-2px); }
        .search-button span { margin-left: 15px; }
        .hero-note { margin-top: 21px; color: #858a7d; font-size: 10px; }
        .hero-note span { color: #c7b184; margin-right: 7px; }
        .hero-art { position: absolute; right: 8%; top: 50%; transform: translateY(-50%); width: 390px; height: 390px; display: grid; place-items: center; animation: artEnter 1.5s ease .5s both; }
        @keyframes artEnter { from { opacity: 0; transform: translate(35px,-45%); } to { opacity: .9; transform: translate(0,-50%); } }
        .art-ring { position: absolute; border: 1px solid rgba(199,177,132,.22); border-radius: 50%; }
        .ring-one { width: 350px; height: 350px; animation: rotate 38s linear infinite; }
        .ring-two { width: 275px; height: 275px; border-style: dashed; animation: rotate 55s linear infinite reverse; }
        .ring-three { width: 205px; height: 205px; border-color: rgba(199,177,132,.35); animation: rotate 30s linear infinite; }
        @keyframes rotate { to { transform: rotate(360deg); } }
        .art-core { width: 145px; height: 145px; border: 1px solid #ad9668; transform: rotate(45deg); display: grid; place-items: center; box-shadow: 0 0 65px rgba(199,177,132,.12),inset 0 0 35px rgba(199,177,132,.07); animation: coreFloat 5s ease-in-out infinite; }
        @keyframes coreFloat { 50% { transform: rotate(45deg) translateY(-11px); } }
        .art-core span { transform: rotate(-45deg); font-family: 'Cormorant Garamond',serif; font-size: 115px; color: #c7b184; }
        .art-core i { position: absolute; top: 8px; right: 8px; transform: rotate(-45deg); color: #eee2c6; font-size: 18px; }
        .art-orbit-dot { position: absolute; width: 8px; height: 8px; border-radius: 50%; background: #d5bd8d; box-shadow: 0 0 15px #c7b184; }
        .dot-one { top: 30px; left: 100px; }
        .dot-two { bottom: 55px; right: 38px; }
        .dot-three { top: 70px; right: 50px; width: 4px; height: 4px; }
        .art-caption { position: absolute; color: #8d8d7e; font-size: 8px; letter-spacing: 3px; }
        .art-caption-top { top: 10px; right: -10px; }
        .art-caption-bottom { bottom: 10px; left: -20px; }
        .hero-index,.hero-scroll { position: absolute; bottom: 28px; color: #72786c; font-size: 8px; letter-spacing: 2px; }
        .hero-index { left: 7.5%; }
        .hero-scroll { right: 7.5%; }
        .hero-scroll span { color: #c7b184; margin-left: 10px; animation: scrollArrow 1.5s infinite; display: inline-block; }
        @keyframes scrollArrow { 50% { transform: translateY(5px); } }

        .category-section,.business-section { padding: 110px 7.5%; }
        .section-heading { display: flex; justify-content: space-between; align-items: end; gap: 25px; margin-bottom: 45px; }
        .section-heading h2,.cta-content h2 { font-family: 'Cormorant Garamond',serif; font-size: clamp(45px,5vw,66px); font-weight: 500; letter-spacing: -1px; line-height: 1.05; margin: 15px 0 0; }
        .section-heading > p { color: #92978b; font-size: 11px; max-width: 230px; line-height: 1.9; margin: 0 0 5px; }
        .category-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 13px; }
        .category-card { min-height: 155px; position: relative; overflow: hidden; text-align: left; border: 1px solid rgba(220,215,195,.12); background: #171b18; color: #eeeae0; padding: 23px; cursor: pointer; transition: border-color .4s,background .4s,transform .4s,box-shadow .4s; font-family: inherit; }
        .category-card:hover,.category-card.selected { border-color: #a28e65; background: #20251f; transform: translateY(-6px); box-shadow: 0 15px 35px rgba(0,0,0,.2); }
        .category-number { position: absolute; right: 20px; top: 20px; color: #6e7469; font-size: 8px; letter-spacing: 1px; }
        .category-icon { display: block; font-size: 28px; color: #c7b184; margin-bottom: 28px; transition: transform .5s,color .3s; }
        .category-card:hover .category-icon { transform: rotate(20deg) scale(1.18); color: #e5d3aa; }
        .category-name { font-size: 12px; font-weight: 600; }
        .category-arrow { position: absolute; right: 20px; bottom: 20px; color: #9b927d; font-size: 16px; transition: transform .3s; }
        .category-card:hover .category-arrow { transform: translate(4px,-4px); }
        .category-shine { position: absolute; width: 70px; height: 220%; background: rgba(255,255,255,.035); top: -60%; left: -100px; transform: rotate(25deg); transition: left .7s; }
        .category-card:hover .category-shine { left: 130%; }
        .business-section { background: #151916; border-top: 1px solid rgba(220,215,195,.07); }
        .results-count { color: #c7b184; font-size: 34px; font-family: 'Cormorant Garamond',serif; }
        .results-count span { display: block; color: #777d71; font-family: 'Manrope',sans-serif; font-size: 8px; letter-spacing: 2px; text-align: right; margin-top: 5px; }
        .business-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 17px; }
        .business-card { display: block; text-decoration: none; color: #eeeae0; border: 1px solid rgba(220,215,195,.12); background: #1b201c; padding: 22px; min-height: 315px; transition: .4s cubic-bezier(.2,.8,.2,1); position: relative; overflow: hidden; }
        .business-card:before { content: ''; position: absolute; inset: 0; opacity: 0; background: radial-gradient(circle at 50% 0,rgba(199,177,132,.12),transparent 65%); transition: opacity .4s; }
        .business-card:hover { border-color: #a28e65; transform: translateY(-7px); box-shadow: 0 20px 45px rgba(0,0,0,.25); }
        .business-card:hover:before { opacity: 1; }
        .business-card-top,.business-monogram,.business-type,.business-card h3,.business-location,.business-card-bottom { position: relative; z-index: 1; }
        .business-card-top { display: flex; justify-content: space-between; align-items: center; }
        .business-number { font-family: 'Cormorant Garamond',serif; color: #c7b184; font-size: 22px; }
        .business-open { color: #85897c; font-size: 8px; letter-spacing: 1px; }
        .business-monogram { width: 70px; height: 70px; display: grid; place-items: center; position: relative; border: 1px solid rgba(199,177,132,.45); color: #c7b184; font-family: 'Cormorant Garamond',serif; font-size: 42px; margin: 30px 0 23px; transition: transform .4s; }
        .business-card:hover .business-monogram { transform: rotate(8deg); }
        .business-monogram span { position: absolute; right: -8px; top: -9px; font-size: 16px; }
        .business-type { color: #c7b184; font-size: 9px; letter-spacing: 1.7px; text-transform: uppercase; }
        .business-card h3 { font-family: 'Cormorant Garamond',serif; font-weight: 600; font-size: 31px; margin: 8px 0; }
        .business-location { color: #969b8f; font-size: 10px; }
        .business-card-bottom { border-top: 1px solid rgba(220,215,195,.1); padding-top: 16px; margin-top: 22px; display: flex; justify-content: space-between; color: #8e9386; font-size: 10px; }
        .card-arrow { color: #c7b184; font-size: 18px; transition: transform .3s; }
        .business-card:hover .card-arrow { transform: translate(4px,-4px); }
        .empty-state { text-align: center; padding: 75px 20px; border: 1px solid rgba(220,215,195,.1); }
        .empty-symbol { color: #c7b184; font-size: 30px; }
        .empty-state h3 { font-family: 'Cormorant Garamond',serif; font-size: 34px; font-weight: 500; }
        .empty-state p { color: #93988b; font-size: 11px; line-height: 1.9; max-width: 380px; margin: 0 auto 20px; }
        .reset-button { border: 0; background: none; color: #c7b184; cursor: pointer; font: inherit; font-size: 11px; }
        .business-cta { margin: 85px 7.5%; min-height: 380px; padding: 65px 7%; position: relative; background: #c7b184; color: #171a14; overflow: hidden; display: flex; align-items: center; }
        .cta-content { position: relative; z-index: 1; max-width: 610px; }
        .cta-content .section-kicker { color: #5b523e; }
        .cta-content h2 { font-size: clamp(48px,5vw,68px); }
        .cta-content h2 em { color: #fff8e9; }
        .cta-content p { color: #514d40; font-size: 12px; line-height: 2; max-width: 430px; margin: 22px 0 28px; }
        .cta-button { display: inline-block; padding: 17px 23px; text-decoration: none; color: #e9e5d9; background: #171a14; font-size: 10px; font-weight: 700; transition: .35s; }
        .cta-button:hover { background: #30362c; box-shadow: 0 10px 30px rgba(0,0,0,.2); transform: translateY(-4px); }
        .cta-button span { margin-left: 25px; }
        .cta-decoration { position: absolute; right: 10%; top: -100px; font-family: 'Cormorant Garamond',serif; font-size: 460px; line-height: 1; color: rgba(255,255,255,.14); }
        .cta-orbit { position: absolute; width: 400px; height: 400px; right: 8%; top: -10px; border: 1px solid rgba(255,255,255,.22); border-radius: 50%; animation: rotate 45s linear infinite; }
        .cta-side-text { position: absolute; right: 5%; bottom: 25px; font-size: 8px; letter-spacing: 3px; color: #5c543e; }
        .footer { padding: 28px 7.5%; border-top: 1px solid rgba(220,215,195,.1); display: flex; justify-content: space-between; align-items: center; gap: 20px; }
        .footer-brand .brand-symbol { font-size: 30px; }
        .footer-brand .brand-name { font-size: 14px; }
        .footer-copy,.footer-link { color: #747a6e; font-size: 8px; letter-spacing: 1px; text-decoration: none; }
        .footer-link { color: #c7b184; }
        .reveal { opacity: 0; transform: translateY(35px); transition: opacity 1s cubic-bezier(.2,.8,.2,1),transform 1s cubic-bezier(.2,.8,.2,1); }
        .reveal.visible { opacity: 1; transform: translateY(0); }

        @media (max-width: 900px) {
          .hero-art { right: -80px; opacity: .35; }
          .hero-content { max-width: 680px; }
          .category-grid { grid-template-columns: repeat(2,1fr); }
          .business-grid { grid-template-columns: repeat(2,1fr); }
          .nav { gap: 17px; }
        }
        @media (max-width: 600px) {
          .header { height: 70px; padding: 0 20px; }
          .brand-symbol { font-size: 32px; }
          .brand-name { font-size: 15px; }
          .nav { display: none; }
          .header-actions { gap: 14px; }
          .login-link { font-size: 10px; }
          .header-button { padding: 11px 12px; font-size: 9px; }
          .header-button span { margin-left: 5px; }
          .hero { min-height: 650px; padding: 80px 22px 75px; align-items: flex-start; }
          .hero-art { width: 220px; height: 220px; right: -85px; top: 65%; opacity: .18; }
          .ring-one { width: 200px; height: 200px; }
          .ring-two { width: 155px; height: 155px; }
          .ring-three { width: 110px; height: 110px; }
          .art-core { width: 90px; height: 90px; }
          .art-core span { font-size: 70px; }
          .art-caption { display: none; }
          h1 { font-size: 67px; letter-spacing: -2px; }
          .hero-description { font-size: 11px; max-width: 340px; margin: 25px 0 29px; }
          .search-panel { display: block; padding: 8px; }
          .search-field { padding: 11px 10px; }
          .search-divider { height: 1px; width: 100%; }
          .search-button { width: 100%; margin-top: 7px; padding: 15px; }
          .hero-note { font-size: 9px; }
          .hero-index { left: 22px; }
          .hero-scroll { right: 22px; font-size: 7px; }
          .category-section,.business-section { padding: 75px 20px; }
          .section-heading { display: block; margin-bottom: 30px; }
          .section-heading h2,.cta-content h2 { font-size: 47px; }
          .section-heading > p { margin-top: 16px; }
          .category-grid { gap: 9px; }
          .category-card { min-height: 130px; padding: 16px; }
          .category-icon { margin-bottom: 19px; }
          .category-name { font-size: 11px; }
          .category-arrow { right: 13px; bottom: 13px; }
          .business-grid { grid-template-columns: 1fr; gap: 12px; }
          .business-card { min-height: 285px; }
          .results-count { margin-top: 20px; text-align: left; }
          .results-count span { text-align: left; }
          .business-cta { margin: 50px 20px; padding: 50px 25px; min-height: 390px; }
          .cta-decoration { font-size: 280px; right: -40px; top: 30px; }
          .cta-orbit { width: 250px; height: 250px; right: -80px; top: 70px; }
          .cta-side-text { display: none; }
          .footer { padding: 25px 20px; flex-wrap: wrap; }
          .footer-copy { order: 3; width: 100%; }
          .intro-name { font-size: 18px; letter-spacing: 6px; }
          .intro-symbol { width: 90px; height: 90px; }
        }
        @media (prefers-reduced-motion: reduce) {
          *,*::before,*::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
        }
      `}</style>
    </>
  );
}
