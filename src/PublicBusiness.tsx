import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "./supabase";

type Business = {
  id: string;
  business_name: string;
  business_type: string | null;
  city: string | null;
  country: string | null;
  currency?: string | null;
};

type Service = {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number | null;
  price: number | null;
};

type Member = {
  id: string;
  name: string;
  role: string | null;
  specialization: string | null;
};

const currencyNames: Record<string, string> = {
  RUB: "₽",
  TJS: "сомони",
  KZT: "₸",
  UZS: "сум",
  BYN: "Br",
  USD: "$",
  EUR: "€",
};

function parseSlug(): string {
  const path = window.location.pathname;
  // Поддерживаем форматы: /b/slug и /slug
  const match = path.match(/^\/b\/([^/]+)/);
  if (match) return decodeURIComponent(match[1]);
  const single = path.replace(/^\/+|\/+$/g, "");
  return single ? decodeURIComponent(single) : "";
}

export default function PublicBusiness() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    async function loadPage() {
      const slug = parseSlug();

      if (!slug) {
        setError("Страница бизнеса не найдена.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("business_profiles")
        .select("id,business_name,business_type,city,country,currency")
        .eq("slug", slug)
        .eq("is_public", true)
        .maybeSingle();

      if (!active) return;

      if (profileError) {
        setError("Ошибка загрузки. Попробуйте обновить страницу.");
        setLoading(false);
        return;
      }
      if (!profile) {
        setError("Страница бизнеса не найдена или пока недоступна.");
        setLoading(false);
        return;
      }

      setBusiness(profile as Business);

      const [serviceResult, memberResult] = await Promise.all([
        supabase
          .from("services")
          .select("id,name,description,duration_minutes,price")
          .eq("business_id", profile.id)
          .order("created_at", { ascending: true }),

        supabase
          .from("team_members")
          .select("id,name,role,specialization")
          .eq("business_id", profile.id)
          .eq("is_active", true)
          .order("created_at", { ascending: true }),
      ]);

      if (!active) return;

      if (serviceResult.error || memberResult.error) {
        setError("Не удалось загрузить информацию о бизнесе.");
      } else {
        setServices(serviceResult.data || []);
        setMembers(memberResult.data || []);
      }

      setLoading(false);
    }

    loadPage();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!business) return;
    const title = `${business.business_name}${
      business.business_type ? " — " + business.business_type : ""
    }`;
    document.title = title;
    document.documentElement.lang = "ru";

    const desc = `${business.business_name}. ${
      business.business_type || "Услуги для клиентов"
    }. ${[business.city, business.country].filter(Boolean).join(", ")}`;

    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", desc);
  }, [business]);

  if (loading) {
    return <div style={styles.center}>Загружаем страницу бизнеса...</div>;
  }

  if (error || !business) {
    return (
      <div style={styles.center}>
        <div style={styles.errorBox}>
          <h2 style={styles.errorTitle}>Страница пока недоступна</h2>
          <p style={styles.errorText}>{error || "Бизнес не найден."}</p>
          <div style={styles.errorActions}>
            <button
              type="button"
              style={styles.retryButton}
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Повторить
            </button>
            <a href="/" style={styles.link}>
              BizPilot AI
            </a>
          </div>
        </div>
      </div>
    );
  }

  const businessType = business.business_type || "Услуги для клиентов";
  const location = [business.city, business.country].filter(Boolean).join(", ");
  const currency =
    currencyNames[business.currency || "TJS"] || business.currency || "сомони";

  function formatPrice(price: number | null) {
    if (price === null) return "Цена уточняется";
    return `${Number(price).toLocaleString("ru-RU")} ${currency}`;
  }

  return (
    <main style={styles.page}>
      <style>{responsiveCss}</style>

      <header style={styles.header}>
        <a href="/" style={styles.brand}>
          <span style={styles.logo} aria-hidden="true">
            B
          </span>
          <span>BizPilot AI</span>
        </a>
        <span style={styles.headerCategory}>{businessType}</span>
      </header>

      <section className="pb-hero" style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.eyebrow}>ВАШ БИЗНЕС · ВАШ СЕРВИС</div>
          <h1 className="pb-heading" style={styles.heading}>
            {business.business_name}
          </h1>
          <p style={styles.heroDescription}>
            {businessType}. Ознакомьтесь с услугами и нашей командой. Мы будем
            рады помочь вам.
          </p>
          {location && <div style={styles.location}>⌖ {location}</div>}
          <a href="#services" style={styles.button}>
            Посмотреть услуги
          </a>
        </div>
      </section>

      <section style={styles.section} id="services">
        <div style={styles.eyebrow}>УСЛУГИ И ПРЕДЛОЖЕНИЯ</div>
        <h2 style={styles.sectionTitle}>Чем мы можем помочь</h2>

        {services.length === 0 ? (
          <p style={styles.muted}>Услуги пока не добавлены.</p>
        ) : (
          <div style={styles.grid}>
            {services.map((service) => (
              <article key={service.id} style={styles.serviceCard}>
                <h3 style={styles.cardTitle}>{service.name}</h3>
                {service.description && (
                  <p style={styles.cardDescription}>{service.description}</p>
                )}
                <div style={styles.cardBottom}>
                  <strong style={styles.price}>
                    {formatPrice(service.price)}
                  </strong>
                  <span style={styles.duration}>
                    {service.duration_minutes
                      ? `${service.duration_minutes} мин.`
                      : ""}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={styles.teamSection}>
        <div style={styles.eyebrow}>НАША КОМАНДА</div>
        <h2 style={styles.sectionTitle}>Специалисты</h2>

        {members.length === 0 ? (
          <p style={styles.muted}>Информация о сотрудниках скоро появится.</p>
        ) : (
          <div style={styles.grid}>
            {members.map((member) => (
              <article key={member.id} style={styles.memberCard}>
                <div style={styles.avatar} aria-hidden="true">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <h3 style={styles.cardTitle}>{member.name}</h3>
                <p style={styles.cardDescription}>
                  {[member.role, member.specialization]
                    .filter(Boolean)
                    .join(" · ") || "Специалист"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={styles.contact}>
        <div style={styles.eyebrow}>МЫ БУДЕМ РАДЫ ВАС ВИДЕТЬ</div>
        <h2 style={styles.contactTitle}>{business.business_name}</h2>
        {location && <p style={styles.contactLocation}>{location}</p>}
        <p style={styles.contactNote}>Страница создана с помощью BizPilot AI.</p>
      </section>

      <footer style={styles.footer}>
        <span>{business.business_name}</span>
        <span>Powered by BizPilot AI</span>
      </footer>
    </main>
  );
}

const responsiveCss = `
@media (max-width: 640px) {
  .pb-hero { min-height: auto !important; padding: 44px 7% !important; }
  .pb-heading { letter-spacing: -1.5px !important; font-size: clamp(34px, 10vw, 52px) !important; }
}
`;

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f7f6f2",
    color: "#20201e",
    fontFamily: "Arial, sans-serif",
  },
  center: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    padding: 24,
    background: "#f7f6f2",
    color: "#20201e",
    fontSize: 17,
  },
  errorBox: {
    maxWidth: 420,
  },
  errorTitle: {
    margin: "0 0 12px",
    fontSize: 22,
  },
  errorText: {
    color: "#77766f",
    margin: "0 0 22px",
    fontSize: 14,
    lineHeight: 1.6,
  },
  errorActions: {
    display: "flex",
    gap: 12,
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
  },
  retryButton: {
    background: "#252522",
    color: "#fff",
    border: 0,
    borderRadius: 8,
    padding: "11px 20px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  header: {
    minHeight: 76,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    padding: "14px 7%",
    borderBottom: "1px solid #e8e6df",
    flexWrap: "wrap",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    color: "#20201e",
    textDecoration: "none",
    fontWeight: 800,
    letterSpacing: 1,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 12,
    background: "#252522",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
  },
  headerCategory: {
    color: "#77766f",
    fontSize: 13,
  },
  hero: {
    minHeight: 440,
    display: "flex",
    alignItems: "center",
    padding: "65px 9%",
    background:
      "linear-gradient(110deg, #242522 0%, #353630 60%, #777467 100%)",
    color: "#fff",
  },
  heroContent: {
    maxWidth: 700,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 2,
    color: "#a18a62",
    marginBottom: 20,
  },
  heading: {
    fontSize: "clamp(42px, 8vw, 76px)",
    lineHeight: 1.05,
    letterSpacing: -3,
    margin: "0 0 22px",
  },
  heroDescription: {
    fontSize: 16,
    lineHeight: 1.8,
    color: "#d0cfc8",
    maxWidth: 490,
    marginBottom: 18,
  },
  location: {
    color: "#d7c19a",
    marginBottom: 28,
    fontSize: 14,
  },
  button: {
    display: "inline-block",
    background: "#d7c19a",
    color: "#252522",
    padding: "16px 25px",
    borderRadius: 7,
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 13,
  },
  section: {
    padding: "80px 8%",
  },
  teamSection: {
    padding: "80px 8%",
    background: "#eeede7",
  },
  sectionTitle: {
    fontSize: "clamp(29px, 5vw, 43px)",
    letterSpacing: -1.5,
    margin: "0 0 38px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
    gap: 18,
  },
  serviceCard: {
    background: "#fff",
    border: "1px solid #e9e7e0",
    borderRadius: 12,
    padding: 25,
    minHeight: 145,
    display: "flex",
    flexDirection: "column",
  },
  cardTitle: {
    fontSize: 18,
    margin: "0 0 12px",
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 1.6,
    color: "#77766f",
  },
  cardBottom: {
    marginTop: "auto",
    paddingTop: 20,
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
  },
  price: {
    fontWeight: 700,
    fontSize: 15,
  },
  duration: {
    color: "#88877f",
    fontSize: 12,
  },
  memberCard: {
    background: "#fff",
    borderRadius: 12,
    padding: 25,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: "50%",
    background: "#e8dfcf",
    display: "grid",
    placeItems: "center",
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 20,
  },
  muted: {
    color: "#88877f",
    fontSize: 14,
  },
  contact: {
    padding: "75px 8%",
    textAlign: "center",
    background: "#282925",
  },
  contactTitle: {
    color: "#fff",
    fontSize: "clamp(30px, 5vw, 48px)",
    letterSpacing: -1.5,
  },
  contactLocation: {
    color: "#d7c19a",
  },
  contactNote: {
    color: "#b9b8b0",
    fontSize: 13,
  },
  footer: {
    padding: 25,
    display: "flex",
    justifyContent: "space-between",
    gap: 15,
    flexWrap: "wrap",
    color: "#88877f",
    fontSize: 11,
    letterSpacing: 1,
  },
  link: {
    color: "#75603f",
    fontWeight: 700,
    textDecoration: "none",
    fontSize: 13,
  },
};
