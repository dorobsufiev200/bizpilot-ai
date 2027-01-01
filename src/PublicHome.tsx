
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
  duration_minutes: number;
};

const categories = [
  "Все услуги",
  "Салон красоты",
  "Стоматология",
  "Медицинский центр",
  "Автосервис",
  "Фитнес-клуб",
  "Массаж и SPA",
  "Образование",
  "Другое",
];

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#19243a;font-family:'DM Sans',sans-serif}
button,input{font:inherit}
.market{min-height:100vh}
.market-header{height:76px;padding:0 6%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #edf0f5;background:#ffffffed;position:sticky;top:0;z-index:10;backdrop-filter:blur(14px)}
.market-logo{font:800 25px Manrope;color:#1c3769;letter-spacing:-1px}
.market-logo span{color:#6488d9}
.market-nav{display:flex;align-items:center;gap:12px}
.market-link{border:0;background:transparent;color:#526078;padding:11px 15px;font-weight:600;text-decoration:none}
.market-primary{background:#315eb8;color:#fff;border:0;border-radius:11px;padding:12px 19px;font-weight:700;text-decoration:none;display:inline-block}
.market-hero{padding:80px 7% 66px;background:linear-gradient(125deg,#f3f7ff,#fff 60%,#edf3ff);text-align:center}
.market-tag{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#6483b9;font-weight:700}
.market-hero h1{font:800 clamp(36px,6vw,65px)/1.12 Manrope;letter-spacing:-2px;max-width:850px;margin:20px auto;color:#1d3155}
.market-hero h1 span{color:#527bc1}
.market-hero p{font-size:17px;color:#77849a;max-width:650px;margin:18px auto 30px;line-height:1.7}
.market-search{max-width:900px;margin:35px auto 0;background:#fff;border:1px solid #e6ebf4;border-radius:18px;padding:12px;display:grid;grid-template-columns:1fr 1fr auto;gap:10px;box-shadow:0 16px 50px #294a8012}
.market-search input{border:0;outline:0;padding:13px 15px;min-width:0;background:transparent;color:#19243a}
.market-search button{border:0;border-radius:12px;background:#315eb8;color:white;font-weight:700;padding:0 28px}
.market-content{max-width:1200px;margin:auto;padding:45px 24px 80px}
.market-section-title{font:800 26px Manrope;letter-spacing:-.7px;margin:0 0 8px}
.market-subtitle{color:#8993a5;margin:0 0 23px}
.market-categories{display:flex;gap:9px;overflow-x:auto;padding:5px 0 22px}
.market-category{white-space:nowrap;border:1px solid #e5eaf2;background:#fff;color:#68758a;border-radius:30px;padding:10px 15px;font-size:13px;font-weight:600}
.market-category.active{background:#eaf1ff;border-color:#cddcff;color:#315eb8}
.market-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px}
.market-card{border:1px solid #e9edf4;border-radius:17px;padding:20px;background:#fff;transition:.2s}
.market-card:hover{transform:translateY(-3px);box-shadow:0 14px 35px #233c6810;border-color:#d6e1f4}
.market-card h3{font:700 18px Manrope;margin:0 0 9px;color:#243958}
.market-card p{color:#8390a3;font-size:13px;line-height:1.5;margin:6px 0}
.market-card .market-primary{margin-top:13px;font-size:13px}
.market-icon{width:44px;height:44px;border-radius:13px;background:#edf3ff;color:#527bc1;display:grid;place-items:center;font-size:21px;margin-bottom:16px}
.market-empty{padding:45px 15px;text-align:center;color:#8a95a7;border:1px dashed #dce3ed;border-radius:16px}
.market-footer{background:#172b4d;color:#dce6f6;padding:35px 7%;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap}
.market-footer strong{font:800 20px Manrope}
.market-footer p{color:#aabbd6;font-size:13px}
.market-count{color:#8491a4;font-size:13px;margin:15px 0}
@media(max-width:760px){.market-header{padding:0 17px;height:66px}.market-nav{gap:2px}.market-nav .market-link{display:none}.market-primary{padding:10px 13px;font-size:13px}.market-hero{padding:60px 18px 45px}.market-hero p{font-size:15px}.market-search{grid-template-columns:1fr;gap:5px;padding:10px}.market-search input{border-bottom:1px solid #eef1f6;padding:13px 9px}.market-search button{padding:14px}.market-content{padding:35px 16px 55px}.market-grid{grid-template-columns:1fr}.market-section-title{font-size:23px}}
`;

export default function PublicHome() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("Все услуги");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = styles;
    document.head.appendChild(style);

    async function loadCatalog() {
      setLoading(true);
      setError("");

      const { data: businessData, error: businessError } = await supabase
        .from("business_profiles")
        .select("id,business_name,business_type,city,country,slug,currency")
        .eq("is_public", true)
        .order("business_name");

      if (businessError) {
        setError("Не удалось загрузить каталог: " + businessError.message);
        setLoading(false);
        return;
      }

      const rows = (businessData || []) as Business[];
      setBusinesses(rows);

      if (rows.length) {
        const ids = rows.map((item) => item.id);
        const { data: serviceData, error: serviceError } = await supabase
          .from("services")
          .select("id,business_id,name,description,price,duration_minutes")
          .in("business_id", ids);

        if (serviceError) {
          setError("Не удалось загрузить услуги: " + serviceError.message);
        } else {
          setServices((serviceData || []) as Service[]);
        }
      }

      setLoading(false);
    }

    loadCatalog();
    return () => style.remove();
  }, []);

  const filteredBusinesses = useMemo(() => {
    const term = search.trim().toLowerCase();
    const selectedCity = city.trim().toLowerCase();

    return businesses.filter((business) => {
      const businessServices = services.filter(
        (service) => service.business_id === business.id
      );

      const matchesSearch =
        !term ||
        business.business_name.toLowerCase().includes(term) ||
        (business.business_type || "").toLowerCase().includes(term) ||
        businessServices.some((service) =>
          service.name.toLowerCase().includes(term)
        );

      const matchesCity =
        !selectedCity ||
        (business.city || "").toLowerCase().includes(selectedCity);

      const matchesCategory =
        category === "Все услуги" ||
        (business.business_type || "").toLowerCase().includes(category.toLowerCase());

      return matchesSearch && matchesCity && matchesCategory;
    });
  }, [businesses, services, search, city, category]);

  function businessServiceList(businessId: string) {
    return services.filter((service) => service.business_id === businessId);
  }

  return (
    <div className="market">
      <header className="market-header">
        <a href="/" style={{ textDecoration: "none" }}>
          <div className="market-logo">BizPilot<span> AI</span></div>
        </a>
        <nav className="market-nav">
          <a className="market-link" href="#catalog">Найти услугу</a>
          <a className="market-link" href="#business">Для бизнеса</a>
          <a className="market-link" href="/login">Войти</a>
          <a className="market-primary" href="/register">Добавить бизнес</a>
        </nav>
      </header>

      <section className="market-hero">
        <div className="market-tag">Услуги и специалисты рядом с вами</div>
        <h1>Найдите нужного <span>специалиста.</span><br />Запишитесь онлайн.</h1>
        <p>
          Врачи, мастера, салоны, автосервисы и другие услуги —
          выбирайте специалистов и находите подходящее место.
        </p>

        <div className="market-search">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Какая услуга или специалист вам нужны?"
          />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Город"
          />
          <button onClick={() =>
            document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })
          }>
            Найти
          </button>
        </div>
      </section>

      <main className="market-content" id="catalog">
        <h2 className="market-section-title">Выберите направление</h2>
        <p className="market-subtitle">Найдите нужную услугу в подходящей категории.</p>

        <div className="market-categories">
          {categories.map((item) => (
            <button
              key={item}
              className={`market-category ${category === item ? "active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <h2 className="market-section-title">Компании и специалисты</h2>
        <p className="market-subtitle">
          Выбирайте компанию, знакомьтесь с услугами и переходите к записи.
        </p>

        {loading ? (
          <div className="market-empty">Загружаем компании и услуги…</div>
        ) : error ? (
          <div className="market-empty">{error}</div>
        ) : filteredBusinesses.length === 0 ? (
          <div className="market-empty">
            Пока нет подходящих компаний. Попробуйте изменить поиск или категорию.
          </div>
        ) : (
          <>
            <div className="market-count">
              Найдено компаний: {filteredBusinesses.length}
            </div>
            <div className="market-grid">
              {filteredBusinesses.map((business) => {
                const businessServices = businessServiceList(business.id);

                return (
                  <article className="market-card" key={business.id}>
                    <div className="market-icon">✧</div>
                    <h3>{business.business_name}</h3>
                    <p>
                      {[business.business_type, business.city, business.country]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p>
                      {businessServices.length
                        ? `${businessServices.length} услуг`
                        : "Информация о компании"}
                    </p>
                    {businessServices.slice(0, 3).map((service) => (
                      <p key={service.id}>• {service.name}</p>
                    ))}
                    <a
                      className="market-primary"
                      href={`/b/${business.slug}`}
                    >
                      Смотреть и записаться
                    </a>
                  </article>
                );
              })}
            </div>
          </>
        )}

        <section id="business" style={{
          marginTop: 65,
          borderRadius: 22,
          padding: "35px 28px",
          background: "linear-gradient(120deg,#edf3ff,#f8faff)"
        }}>
          <div className="market-tag">Для предпринимателей</div>
          <h2 className="market-section-title" style={{ marginTop: 12 }}>
            Разместите свой бизнес на BizPilot AI
          </h2>
          <p className="market-subtitle">
            Добавьте услуги, сотрудников и расписание. Сделайте свои услуги
            доступными для новых клиентов.
          </p>
          <a className="market-primary" href="/register">
            Зарегистрировать бизнес
          </a>
        </section>
      </main>

      <footer className="market-footer">
        <div>
          <strong>BizPilot AI</strong>
          <p>Единая платформа услуг и онлайн-записи.</p>
        </div>
        <div>
          <p>Для клиентов · Для предпринимателей</p>
          <p>© {new Date().getFullYear()} BizPilot AI</p>
        </div>
      </footer>
    </div>
  );
}
