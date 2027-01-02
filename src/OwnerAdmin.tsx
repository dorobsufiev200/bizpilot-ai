
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import {
  ShieldCheck,
  Users,
  Building2,
  BriefcaseBusiness,
  CalendarCheck,
  Clock,
  RefreshCw,
  LogOut,
  Crown,
  LockKeyhole,
  Globe,
  Activity,
  CheckCircle2,
  XCircle,
  Menu,
  X,
} from "lucide-react";

type DashboardData = {
  users: number;
  businesses: number;
  services: number;
  team_members: number;
  leads: number;
  pending: number;
  business_list: {
    id: string;
    name: string;
    type: string | null;
    city: string | null;
    country: string | null;
    slug: string | null;
    is_public: boolean;
  }[];
};

export default function OwnerAdmin() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [section, setSection] = useState("overview");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        setAuthorized(false);
        setError("Войдите в аккаунт владельца платформы.");
        setLoading(false);
        return;
      }

      const { data: access, error: accessError } = await supabase
        .from("owner_access")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (accessError || !access) {
        setAuthorized(false);
        setError("У вас нет доступа к кабинету владельца.");
        setLoading(false);
        return;
      }

      setAuthorized(true);

      const { data: dashboard, error: dashboardError } =
        await supabase.rpc("get_owner_dashboard");

      if (dashboardError) throw dashboardError;

      setData(dashboard as DashboardData);
    } catch (e: any) {
      setError(e?.message || "Не удалось загрузить данные.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadDashboard();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const navigation = [
    { id: "overview", label: "Обзор", icon: Activity },
    { id: "businesses", label: "Бизнесы", icon: Building2 },
    { id: "users", label: "Пользователи", icon: Users },
    { id: "security", label: "Безопасность", icon: ShieldCheck },
    { id: "reports", label: "Жалобы", icon: BriefcaseBusiness },
    { id: "settings", label: "Настройки", icon: Globe },
  ];

  const stats = [
    { label: "Пользователи", value: data?.users ?? 0, icon: Users },
    { label: "Бизнесы", value: data?.businesses ?? 0, icon: Building2 },
    { label: "Услуги", value: data?.services ?? 0, icon: BriefcaseBusiness },
    { label: "Сотрудники", value: data?.team_members ?? 0, icon: Users },
    { label: "Заявки", value: data?.leads ?? 0, icon: CalendarCheck },
    { label: "На модерации", value: data?.pending ?? 0, icon: Clock },
  ];

  if (loading) {
    return (
      <div className="owner-loading">
        <div className="owner-loader" />
        <p>Подготавливаем кабинет владельца...</p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="owner-loading">
        <LockKeyhole size={42} />
        <h2>Доступ ограничен</h2>
        <p>{error}</p>
        <button onClick={() => (window.location.href = "/login")}>
          Перейти ко входу
        </button>
      </div>
    );
  }

  const renderContent = () => {
    if (section === "overview") {
      return (
        <>
          <div className="owner-welcome">
            <div>
              <span className="owner-eyebrow">BIZPILOT AI · CONTROL CENTER</span>
              <h1>ДОБРО ПОЖАЛОВАТЬ, БОСС!</h1>
              <p>Полный контроль над платформой начинается здесь.</p>
            </div>
            <div className="owner-crown">
              <Crown size={48} />
            </div>
          </div>

          <div className="owner-section-heading">
            <div>
              <span className="owner-eyebrow">LIVE OVERVIEW</span>
              <h2>Статистика платформы</h2>
            </div>
            <button className="owner-refresh" onClick={loadDashboard}>
              <RefreshCw size={16} />
              Обновить
            </button>
          </div>

          <div className="owner-stats">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div className="owner-stat-card" key={item.label}>
                  <div className="owner-stat-icon"><Icon size={21} /></div>
                  <span>{item.label}</span>
                  <strong>{item.value.toLocaleString("ru-RU")}</strong>
                </div>
              );
            })}
          </div>

          <div className="owner-panel">
            <div className="owner-panel-title">
              <div>
                <span className="owner-eyebrow">MODERATION CENTER</span>
                <h2>Последние бизнесы</h2>
              </div>
              <button onClick={() => setSection("businesses")}>
                Все бизнесы →
              </button>
            </div>

            {data?.business_list.slice(0, 5).map((business) => (
              <div className="owner-business-row" key={business.id}>
                <div className="owner-business-avatar">
                  <Building2 size={20} />
                </div>
                <div className="owner-business-info">
                  <strong>{business.name}</strong>
                  <span>
                    {[business.type, business.city, business.country]
                      .filter(Boolean)
                      .join(" · ") || "Информация не указана"}
                  </span>
                </div>
                <span className={business.is_public ? "owner-status public" : "owner-status pending"}>
                  {business.is_public ? "Опубликован" : "На проверке"}
                </span>
              </div>
            ))}

            {!data?.business_list.length && (
              <p className="owner-empty">Пока нет зарегистрированных бизнесов.</p>
            )}
          </div>
        </>
      );
    }

    if (section === "businesses") {
      return (
        <div className="owner-panel">
          <span className="owner-eyebrow">BUSINESS MANAGEMENT</span>
          <h2>Все бизнесы платформы</h2>
          <p className="owner-description">
            Здесь отображаются зарегистрированные бизнесы и их статус публикации.
          </p>

          {data?.business_list.map((business) => (
            <div className="owner-business-row" key={business.id}>
              <div className="owner-business-avatar"><Building2 size={20} /></div>
              <div className="owner-business-info">
                <strong>{business.name}</strong>
                <span>
                  {[business.type, business.city, business.country]
                    .filter(Boolean).join(" · ")}
                </span>
                <small>/{business.slug || "без-slug"}</small>
              </div>
              <span className={business.is_public ? "owner-status public" : "owner-status pending"}>
                {business.is_public ? "Опубликован" : "На проверке"}
              </span>
            </div>
          ))}
        </div>
      );
    }

    const placeholders: Record<string, { title: string; description: string }> = {
      users: {
        title: "Управление пользователями",
        description: "Управление аккаунтами, ролями и доступом будет подключено следующим этапом.",
      },
      security: {
        title: "Безопасность платформы",
        description: "Здесь появится мониторинг событий безопасности и подозрительной активности. IP-адреса посетителей не собираем.",
      },
      reports: {
        title: "Жалобы и обращения",
        description: "Раздел будет подключён после создания системы обращений.",
      },
      settings: {
        title: "Настройки платформы",
        description: "Здесь будут настройки платформы, тарифы и параметры публикации бизнесов.",
      },
    };

    const item = placeholders[section];

    return (
      <div className="owner-panel owner-placeholder">
        <div className="owner-placeholder-icon"><ShieldCheck size={32} /></div>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <span className="owner-coming">СЛЕДУЮЩИЙ ЭТАП РАЗРАБОТКИ</span>
      </div>
    );
  };

  return (
    <div className="owner-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap');

        .owner-app {
          --gold: #d6ad61;
          --gold-light: #f0d79e;
          --bg: #0b0d12;
          --panel: #131720;
          --line: rgba(214,173,97,.16);
          min-height: 100vh;
          background: var(--bg);
          color: #f4f0e8;
          font-family: 'DM Sans', sans-serif;
          display: flex;
        }

        .owner-sidebar {
          width: 255px;
          flex-shrink: 0;
          background: #10131a;
          border-right: 1px solid var(--line);
          padding: 28px 17px;
          display: flex;
          flex-direction: column;
        }

        .owner-brand {
          padding: 4px 12px 32px;
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .owner-brand-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: rgba(214,173,97,.1);
          border: 1px solid var(--line);
          border-radius: 13px;
        }

        .owner-brand strong { display: block; letter-spacing: 1.5px; font-size: 13px; }
        .owner-brand span { color: #858b99; font-size: 10px; letter-spacing: 2px; }

        .owner-nav-label {
          color: #707786;
          font-size: 10px;
          letter-spacing: 2px;
          padding: 0 12px 12px;
        }

        .owner-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .owner-nav button {
          display: flex;
          align-items: center;
          gap: 12px;
          border: 0;
          background: transparent;
          color: #9299a7;
          padding: 13px 12px;
          border-radius: 10px;
          text-align: left;
          font: inherit;
          cursor: pointer;
          transition: .2s;
        }

        .owner-nav button:hover, .owner-nav button.active {
          color: var(--gold-light);
          background: rgba(214,173,97,.09);
        }

        .owner-sidebar-bottom { margin-top: auto; }

        .owner-security-note {
          padding: 14px;
          background: rgba(214,173,97,.055);
          border: 1px solid var(--line);
          border-radius: 12px;
          margin-bottom: 15px;
        }

        .owner-security-note strong {
          display: block;
          color: var(--gold-light);
          font-size: 12px;
          margin: 8px 0 4px;
        }

        .owner-security-note span { color: #818896; font-size: 10px; line-height: 1.5; }

        .owner-logout {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          color: #a4a9b3;
          background: transparent;
          border: 1px solid #292e38;
          border-radius: 10px;
          cursor: pointer;
          font: inherit;
        }

        .owner-main { flex: 1; min-width: 0; padding: 30px 38px 55px; }

        .owner-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
        }

        .owner-topbar-label { color: #858b99; font-size: 12px; }
        .owner-topbar-label strong { color: var(--gold-light); font-weight: 600; }

        .owner-live {
          display: flex;
          gap: 8px;
          align-items: center;
          color: #9fa79f;
          font-size: 11px;
        }

        .owner-live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #70c99a;
          box-shadow: 0 0 12px #70c99a;
        }

        .owner-welcome {
          min-height: 185px;
          padding: 30px 34px;
          border-radius: 18px;
          border: 1px solid rgba(214,173,97,.25);
          background: radial-gradient(ellipse at 85% 50%, rgba(214,173,97,.13), transparent 40%), linear-gradient(120deg,#1b1b20,#151820);
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 35px;
          animation: ownerIn .6s ease both;
        }

        .owner-eyebrow {
          display: block;
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 2.5px;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .owner-welcome h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(24px, 3vw, 39px);
          margin: 0 0 10px;
          letter-spacing: .5px;
        }

        .owner-welcome p { color: #999eaa; margin: 0; font-size: 13px; }

        .owner-crown {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: rgba(214,173,97,.08);
          border: 1px solid rgba(214,173,97,.25);
          box-shadow: 0 0 50px rgba(214,173,97,.09);
        }

        .owner-section-heading, .owner-panel-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 18px;
        }

        .owner-section-heading h2, .owner-panel h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 700;
        }

        .owner-refresh, .owner-panel-title button {
          display: flex;
          gap: 8px;
          align-items: center;
          border: 1px solid var(--line);
          background: #171b24;
          color: var(--gold-light);
          padding: 10px 13px;
          border-radius: 9px;
          cursor: pointer;
          font: inherit;
          font-size: 11px;
        }

        .owner-stats {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 13px;
          margin-bottom: 30px;
        }

        .owner-stat-card {
          background: var(--panel);
          border: 1px solid #252a34;
          border-radius: 13px;
          padding: 18px;
          transition: .25s;
          animation: ownerIn .5s ease both;
        }

        .owner-stat-card:hover {
          border-color: rgba(214,173,97,.4);
          transform: translateY(-3px);
        }

        .owner-stat-icon {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          color: var(--gold);
          background: rgba(214,173,97,.09);
          margin-bottom: 14px;
        }

        .owner-stat-card span { color: #8d94a1; font-size: 11px; display: block; }
        .owner-stat-card strong { display: block; font-size: 25px; margin-top: 5px; font-weight: 700; }

        .owner-panel {
          background: var(--panel);
          border: 1px solid #252a34;
          border-radius: 14px;
          padding: 22px;
          margin-bottom: 20px;
        }

        .owner-business-row {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px 0;
          border-top: 1px solid #252a34;
        }

        .owner-business-avatar {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--gold);
          background: rgba(214,173,97,.08);
          border-radius: 11px;
        }

        .owner-business-info { flex: 1; min-width: 0; }
        .owner-business-info strong { display: block; font-size: 13px; }
        .owner-business-info span, .owner-business-info small {
          display: block;
          color: #858c99;
          font-size: 10px;
          margin-top: 5px;
        }

        .owner-status {
          flex-shrink: 0;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
        }

        .owner-status.public { color: #8ad2a8; background: rgba(84,190,126,.1); }
        .owner-status.pending { color: #e5bf75; background: rgba(214,173,97,.1); }

        .owner-empty { color: #858c99; font-size: 12px; padding: 15px 0; }
        .owner-description { color: #9299a7; font-size: 12px; line-height: 1.6; margin-bottom: 18px; }

        .owner-placeholder { min-height: 270px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }
        .owner-placeholder-icon { color: var(--gold); margin-bottom: 17px; }
        .owner-placeholder p { color: #9299a7; max-width: 430px; font-size: 13px; line-height: 1.7; }
        .owner-coming { color: var(--gold); letter-spacing: 2px; font-size: 9px; margin-top: 12px; }

        .owner-loading {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 13px;
          background: #0b0d12;
          color: #d6ad61;
          font-family: sans-serif;
          text-align: center;
          padding: 25px;
        }

        .owner-loading p { color: #9ba1ad; font-size: 13px; }

        .owner-loading button {
          padding: 12px 20px;
          border-radius: 9px;
          border: 1px solid #d6ad61;
          color: #f0d79e;
          background: transparent;
          cursor: pointer;
        }

        .owner-loader {
          width: 35px;
          height: 35px;
          border: 3px solid #35302a;
          border-top-color: #d6ad61;
          border-radius: 50%;
          animation: ownerSpin .8s linear infinite;
        }

        .owner-mobile-menu { display: none; }

        @keyframes ownerSpin { to { transform: rotate(360deg); } }
        @keyframes ownerIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

        @media(max-width:850px) {
          .owner-sidebar { width: 215px; }
          .owner-main { padding: 25px 20px 45px; }
          .owner-stats { grid-template-columns: repeat(2,minmax(0,1fr)); }
        }

        @media(max-width:620px) {
          .owner-app { display: block; }
          .owner-sidebar {
            display: none;
            position: fixed;
            z-index: 20;
            inset: 0 auto 0 0;
            width: min(285px,85vw);
            box-shadow: 20px 0 70px #000;
          }
          .owner-sidebar.open { display: flex; }
          .owner-main { padding: 18px 14px 35px; }
          .owner-mobile-menu {
            display: grid;
            place-items: center;
            width: 39px;
            height: 39px;
            border: 1px solid var(--line);
            border-radius: 10px;
            color: var(--gold);
            background: #171b24;
          }
          .owner-topbar { margin-bottom: 20px; }
          .owner-welcome { padding: 23px 19px; min-height: 160px; }
          .owner-welcome h1 { font-size: 24px; }
          .owner-welcome p { font-size: 11px; line-height: 1.5; }
          .owner-crown { width: 58px; height: 58px; flex-shrink: 0; }
          .owner-crown svg { width: 29px; }
          .owner-stats { gap: 9px; }
          .owner-stat-card { padding: 13px; }
          .owner-stat-card strong { font-size: 22px; }
          .owner-stat-card span { font-size: 10px; }
          .owner-panel { padding: 16px; }
          .owner-business-row { gap: 9px; }
          .owner-business-info strong { font-size: 11px; }
          .owner-business-info span { font-size: 9px; }
          .owner-status { font-size: 8px; padding: 5px 7px; }
        }
      `}</style>

      <aside className={`owner-sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="owner-brand">
          <div className="owner-brand-icon"><Crown size={22} /></div>
          <div>
            <strong>BIZPILOT AI</strong>
            <span>OWNER CONTROL</span>
          </div>
        </div>

        <div className="owner-nav-label">УПРАВЛЕНИЕ</div>
        <nav className="owner-nav">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={section === item.id ? "active" : ""}
                onClick={() => {
                  setSection(item.id);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="owner-sidebar-bottom">
          <div className="owner-security-note">
            <ShieldCheck size={20} color="#d6ad61" />
            <strong>Защищённый доступ</strong>
            <span>Панель доступна только аккаунту владельца платформы.</span>
          </div>
          <button className="owner-logout" onClick={logout}>
            <LogOut size={17} /> Выйти
          </button>
        </div>
      </aside>

      <main className="owner-main">
        <header className="owner-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              className="owner-mobile-menu"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="owner-topbar-label">
              Панель управления / <strong>Владелец</strong>
            </div>
          </div>
          <div className="owner-live">
            <span className="owner-live-dot" /> Система активна
          </div>
        </header>

        {error && <div style={{ color: "#e5bf75", marginBottom: 15 }}>{error}</div>}

        {renderContent()}
      </main>
    </div>
  );
}
