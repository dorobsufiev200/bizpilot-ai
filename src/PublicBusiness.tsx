import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Business = {
  id: string;
  business_name: string;
  business_type: string | null;
  city: string | null;
  country: string | null;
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

export default function PublicBusiness() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPage() {
      const { data: profile, error: profileError } = await supabase
        .from("business_profiles")
        .select("id,business_name,business_type,city,country")
        .eq("slug", "barber-house")
        .eq("is_public", true)
        .maybeSingle();

      if (profileError || !profile) {
        setError("Страница бизнеса пока недоступна.");
        setLoading(false);
        return;
      }

      setBusiness(profile);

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

      if (serviceResult.error || memberResult.error) {
        setError("Не удалось загрузить информацию. Попробуйте позже.");
      } else {
        setServices(serviceResult.data || []);
        setMembers(memberResult.data || []);
      }

      setLoading(false);
    }

    loadPage();
  }, []);

  if (loading) {
    return <div style={styles.center}>Загружаем Barber House...</div>;
  }

  if (error || !business) {
    return <div style={styles.center}>{error || "Бизнес не найден."}</div>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.logo}>BH</div>
        <span style={styles.brand}>BARBER HOUSE</span>
        <span style={styles.headerText}>Мужская парикмахерская</span>
      </header>

      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.eyebrow}>МУЖСКОЙ СТИЛЬ · ПРОФЕССИОНАЛЬНЫЙ УХОД</div>
          <h1 style={styles.heading}>
            Твой стиль.
            <br />
            Твои правила.
          </h1>
          <p style={styles.description}>
            Профессиональные стрижки и внимание к каждой детали.
            Запланируй свой следующий визит в Barber House.
          </p>
          <a href="#services" style={styles.button}>
            Смотреть услуги
          </a>
        </div>
      </section>

      <section style={styles.section} id="services">
        <div style={styles.eyebrow}>НАШИ УСЛУГИ</div>
        <h2 style={styles.sectionTitle}>Выбери свой стиль</h2>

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
                  <span style={styles.price}>
                    {service.price !== null
                      ? `${Number(service.price).toLocaleString("ru-RU")} сомони`
                      : "Цена уточняется"}
                  </span>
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
        <h2 style={styles.sectionTitle}>Мастера своего дела</h2>

        {members.length === 0 ? (
          <p style={styles.muted}>Информация о мастерах скоро появится.</p>
        ) : (
          <div style={styles.grid}>
            {members.map((member) => (
              <article key={member.id} style={styles.memberCard}>
                <div style={styles.avatar}>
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
        <div style={styles.eyebrow}>BARBER HOUSE</div>
        <h2 style={styles.contactTitle}>Пора обновить образ?</h2>
        <p style={styles.description}>
          {business.city || ""}{business.country ? `, ${business.country}` : ""}
        </p>
        <p style={styles.muted}>
          Онлайн-запись и AI-консультант появятся на следующем этапе.
        </p>
      </section>

      <footer style={styles.footer}>
        <span>BARBER HOUSE</span>
        <span>Powered by BizPilot AI</span>
      </footer>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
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
    padding: 24,
    background: "#f7f6f2",
    color: "#20201e",
    fontSize: 17,
  },
  header: {
    height: 76,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "0 7%",
    borderBottom: "1px solid #e8e6df",
    flexWrap: "wrap",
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
  brand: { fontWeight: 800, letterSpacing: 2, fontSize: 14 },
  headerText: { marginLeft: "auto", color: "#77766f", fontSize: 12 },
  hero: {
    minHeight: 470,
    display: "flex",
    alignItems: "center",
    padding: "65px 9%",
    background:
      "linear-gradient(110deg, #242522 0%, #353630 60%, #777467 100%)",
    color: "#fff",
  },
  heroContent: { maxWidth: 650 },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 2,
    color: "#a18a62",
    marginBottom: 20,
  },
  heading: {
    fontSize: "clamp(44px, 8vw, 78px)",
    lineHeight: 1.03,
    letterSpacing: -3,
    margin: "0 0 22px",
  },
  description: {
    fontSize: 16,
    lineHeight: 1.8,
    color: "#b9b8b0",
    maxWidth: 470,
    marginBottom: 30,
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
  section: { padding: "85px 8%" },
  teamSection: {
    padding: "80px 8%",
    background: "#eeede7",
  },
  sectionTitle: {
    fontSize: "clamp(30px, 5vw, 43px)",
    letterSpacing: -1.5,
    margin: "0 0 38px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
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
  cardTitle: { fontSize: 18, margin: "0 0 12px" },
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
  },
  price: { fontWeight: 700, fontSize: 15 },
  duration: { color: "#88877f", fontSize: 12 },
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
  muted: { color: "#88877f", fontSize: 14 },
  contact: {
    padding: "85px 8%",
    textAlign: "center",
    background: "#282925",
  },
  contactTitle: {
    color: "#fff",
    fontSize: "clamp(30px, 5vw, 48px)",
    letterSpacing: -1.5,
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
};
