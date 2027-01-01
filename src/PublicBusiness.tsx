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
  design_theme?: string | null;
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

type BusinessPhoto = {
  id: string;
  url: string;
  category: string;
  is_cover: boolean;
  sort_order: number;
};

const currencyNames: Record<string, string> = {
  RUB: "₽",
  TJS: "сомони",
  KZT: "₸",
  UZS: "сум",
  BYN: "Br",
  USD: "$",
  EUR: "€",
  KGS: "сом",
  AMD: "֏",
  GEL: "₾",
  MDL: "L",
  UAH: "₴",
};

const themePalettes = [
  {
    background: "#f7f6f2",
    surface: "#ffffff",
    text: "#20201e",
    muted: "#77766f",
    accent: "#d7c19a",
    hero: "linear-gradient(115deg, #242522, #55564b)",
  },
  {
    background: "#f0f5f4",
    surface: "#ffffff",
    text: "#173b39",
    muted: "#647c79",
    accent: "#80b9ad",
    hero: "linear-gradient(115deg, #123b38, #39766c)",
  },
  {
    background: "#f7f0ed",
    surface: "#ffffff",
    text: "#432c32",
    muted: "#8a6e75",
    accent: "#d5a1a8",
    hero: "linear-gradient(115deg, #462b35, #96616d)",
  },
  {
    background: "#f1f3f8",
    surface: "#ffffff",
    text: "#202c48",
    muted: "#71809d",
    accent: "#9bb6e8",
    hero: "linear-gradient(115deg, #172746, #526d9c)",
  },
  {
    background: "#f4f1e9",
    surface: "#ffffff",
    text: "#393323",
    muted: "#81765c",
    accent: "#c5a96c",
    hero: "linear-gradient(115deg, #332e22, #786849)",
  },
];

function parseSlug(): string {
  const path = window.location.pathname;
  const match = path.match(/^\/b\/([^/]+)/);
  if (match) return decodeURIComponent(match[1]);
  const single = path.replace(/^\/+|\/+$/g, "");
  return single ? decodeURIComponent(single) : "";
}

function getThemeIndex(theme?: string | null): number {
  if (!theme) return 0;
  const match = theme.match(/[-_](\d+)$/);
  if (!match) return 0;
  const number = Number(match[1]);
  return number >= 1 && number <= 5 ? number - 1 : 0;
}

function setMeta(property: string, content: string, useName = false) {
  const attr = useName ? "name" : "property";
  let tag = document.querySelector(`meta[${attr}="${property}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, property);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

export default function PublicBusiness() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [photos, setPhotos] = useState<BusinessPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      setLoading(true);
      setError("");

      const slug = parseSlug();

      if (!slug) {
        setError("Страница бизнеса не найдена.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("business_profiles")
        .select("id,business_name,business_type,city,country,currency,design_theme")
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

      const [serviceResult, memberResult, photoResult] = await Promise.all([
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

        supabase
          .from("business_photos")
          .select("id,url,category,is_cover,sort_order")
          .eq("business_id", profile.id)
          .eq("is_public", true)
          .order("is_cover", { ascending: false })
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      if (serviceResult.error || memberResult.error) {
        setError("Не удалось загрузить информацию о бизнесе.");
      } else {
        setServices(serviceResult.data || []);
        setMembers(memberResult.data || []);
        // Фото — необязательный блок: ошибка не должна ломать страницу
        setPhotos(photoResult.error ? [] : photoResult.data || []);
      }

      setLoading(false);
    }

    loadPage();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const coverPhoto = photos.find((photo) => photo.is_cover);
  const galleryPhotos = photos.filter((photo) => !photo.is_cover);

  useEffect(() => {
    if (!business) return;

    const businessType = business.business_type || "Услуги для клиентов";
    const location = [business.city, business.country].filter(Boolean).join(", ");
    const title = `${business.business_name}${
      business.business_type ? " — " + business.business_type : ""
    }`;
    const desc = `${business.business_name}. ${businessType}. ${location}`.trim();

    document.title = title;
    document.documentElement.lang = "ru";

    setMeta("description", desc, true);
    setMeta("og:title", title);
    setMeta("og:description", desc);
    setMeta("og:type", "website");
    setMeta("twitter:card", "summary_large_image", true);
    setMeta("twitter:title", title, true);
    setMeta("twitter:description", desc, true);

    if (coverPhoto) {
      setMeta("og:image", coverPhoto.url);
      setMeta("twitter:image", coverPhoto.url, true);
    }

    return () => {
      // При смене бизнеса/размонтировании не трогаем title — SPA сам обновит
    };
  }, [business, coverPhoto]);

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

  const theme = themePalettes[getThemeIndex(business.design_theme)];

  function formatPrice(price: number | null) {
    if (price === null) return "Цена уточняется";
    return `${Number(price).toLocaleString("ru-RU")} ${currency}`;
  }

  const heroStyle: CSSProperties = {
    ...styles.hero,
    background: coverPhoto
      ? `linear-gradient(90deg, rgba(20,22,20,.88), rgba(20,22,20,.42)), url("${coverPhoto.url}") center/cover`
      : theme.hero,
  };

  return (
    <main
      style={{
        ...styles.page,
        background: theme.background,
        color: theme.text,
      }}
    >
      <style>{responsiveCss}</style>

      <header
        style={{
          ...styles.header,
          borderBottom: `1px solid ${theme.accent}55`,
        }}
      >
        <a href="/" style={{ ...styles.brand, color: theme.text }}>
          <span style={{ ...styles.logo, background: theme.text }} aria-hidden="true">
            B
          </span>
          <span>BizPilot AI</span>
        </a>
        <span style={{ ...styles.headerCategory, color: theme.muted }}>
          {businessType}
        </span>
      </header>

      <section className="pb-hero" style={heroStyle}>
        <div style={styles.heroContent}>
          <div style={{ ...styles.eyebrow, color: theme.accent }}>
            ВАШ БИЗНЕС · ВАШ СЕРВИС
          </div>

          <h1 className="pb-heading" style={styles.heading}>
            {business.business_name}
          </h1>

          <p style={styles.heroDescription}>
            {businessType}. Ознакомьтесь с услугами и нашей командой. Мы будем
            рады помочь вам.
          </p>

          {location && <div style={styles.location}>⌖ {location}</div>}

          <a
            href="#services"
            style={{
              ...styles.button,
              background: theme.accent,
              color: theme.text,
            }}
          >
            Посмотреть услуги
          </a>
        </div>
      </section>

      {galleryPhotos.length > 0 && (
        <section style={styles.section}>
          <div style={{ ...styles.eyebrow, color: theme.muted }}>
            ФОТОГАЛЕРЕЯ
          </div>
          <h2 style={styles.sectionTitle}>Наш бизнес в фотографиях</h2>

          <div className="pb-gallery">
            {galleryPhotos.map((photo) => (
              <a
                key={photo.id}
                href={photo.url}
                target="_blank"
                rel="noreferrer"
                className="pb-gallery-item"
              >
                <img
                  src={photo.url}
                  alt={`${business.business_name} — ${photo.category || "фотография"}`}
                  loading="lazy"
                  onError={(e) => {
                    const parent = e.currentTarget.parentElement as HTMLElement | null;
                    if (parent) parent.style.display = "none";
                  }}
                />
              </a>
            ))}
          </div>
        </section>
      )}

      <section style={styles.section} id="services">
        <div style={{ ...styles.eyebrow, color: theme.muted }}>
          УСЛУГИ И ПРЕДЛОЖЕНИЯ
        </div>
        <h2 style={styles.sectionTitle}>Чем мы можем помочь</h2>

        {services.length === 0 ? (
          <p style={{ ...styles.muted, color: theme.muted }}>
            Услуги пока не добавлены.
          </p>
        ) : (
          <div style={styles.grid}>
            {services.map((service) => (
              <article
                key={service.id}
                style={{
                  ...styles.serviceCard,
                  background: theme.surface,
                  borderColor: `${theme.accent}66`,
                }}
              >
                <h3 style={styles.cardTitle}>{service.name}</h3>

                {service.description && (
                  <p style={{ ...styles.cardDescription, color: theme.muted }}>
                    {service.description}
                  </p>
                )}

                <div style={styles.cardBottom}>
                  <strong style={styles.price}>
                    {formatPrice(service.price)}
                  </strong>
                  <span style={{ ...styles.duration, color: theme.muted }}>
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

      <section
        style={{
          ...styles.teamSection,
          background: `${theme.accent}22`,
        }}
      >
        <div style={{ ...styles.eyebrow, color: theme.muted }}>
          НАША КОМАНДА
        </div>
        <h2 style={styles.sectionTitle}>Специалисты</h2>

        {members.length === 0 ? (
          <p style={{ ...styles.muted, color: theme.muted }}>
            Информация о сотрудниках скоро появится.
          </p>
        ) : (
          <div style={styles.grid}>
            {members.map((member) => (
              <article
                key={member.id}
                style={{
                  ...styles.memberCard,
                  background: theme.surface,
                }}
              >
                <div
                  style={{
                    ...styles.avatar,
                    background: `${theme.accent}66`,
                    color: theme.text,
                  }}
                  aria-hidden="true"
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>

                <h3 style={styles.cardTitle}>{member.name}</h3>

                <p style={{ ...styles.cardDescription, color: theme.muted }}>
                  {[member.role, member.specialization]
                    .filter(Boolean)
                    .join(" · ") || "Специалист"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={{ ...styles.contact, background: theme.text }}>
        <div style={{ ...styles.eyebrow, color: theme.accent }}>
          МЫ БУДЕМ РАДЫ ВАС ВИДЕТЬ
        </div>
        <h2 style={{ ...styles.contactTitle, color: theme.background }}>
          {business.business_name}
        </h2>
        {location && <p style={{ color: theme.accent }}>{location}</p>}
        <p style={styles.contactNote}>Страница создана с помощью BizPilot AI.</p>
      </section>

      <footer style={{ ...styles.footer, color: theme.muted }}>
        <span>{business.business_name}</span>
        <span>Powered by BizPilot AI</span>
      </footer>
    </main>
  );
}

const responsiveCss = `
@media (max-width: 640px) {
  .pb-hero {
    min-height: auto !important;
    padding: 55px 7% !important;
  }
  .pb-heading {
    letter-spacing: -1.5px !important;
    font-size: clamp(34px, 10vw, 52px) !important;
  }
  .pb-gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 10px !important;
  }
}
.pb-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.pb-gallery-item {
  display: block;
  overflow: hidden;
  border-radius: 14px;
  aspect-ratio: 4 / 3;
  background: #e8e8e8;
}
.pb-gallery-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .35s ease;
}
.pb-gallery-item:hover img {
  transform: scale(1.05);
}
`;

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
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
    flexWrap: "wrap",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    textDecoration: "none",
    fontWeight: 800,
    letterSpacing: 1,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 12,
    color: "#fff",
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
  },
  headerCategory: {
    fontSize: 13,
  },
  hero: {
    minHeight: 440,
    display: "flex",
    alignItems: "center",
    padding: "65px 9%",
    color: "#fff",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  heroContent: {
    maxWidth: 700,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 2,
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
    color: "#e1e1dc",
    maxWidth: 490,
    marginBottom: 18,
  },
  location: {
    color: "#eee0c4",
    marginBottom: 28,
    fontSize: 14,
  },
  button: {
    display: "inline-block",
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
    fontSize: 12,
  },
  memberCard: {
    borderRadius: 12,
    padding: 25,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 20,
  },
  muted: {
    fontSize: 14,
  },
  contact: {
    padding: "75px 8%",
    textAlign: "center",
  },
  contactTitle: {
    fontSize: "clamp(30px, 5vw, 48px)",
    letterSpacing: -1.5,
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
