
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
  Menu,
  X,
  Snowflake,
  Archive,
  RotateCcw,
} from "lucide-react";

type Business = {
  id: string;
  name: string;
  type: string | null;
  city: string | null;
  country: string | null;
  slug: string | null;
  is_public: boolean;
  is_frozen: boolean;
  archived_at: string | null;
};

type DashboardData = {
  users: number;
  businesses: number;
  services: number;
  team_members: number;
  leads: number;
  pending: number;
  business_list: Business[];
};

type Filter = "all" | "active" | "pending" | "frozen" | "archived";

export default function OwnerAdmin() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [section, setSection] = useState("overview");
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        setAuthorized(false);
        setError("Войдите в аккаунт владельца платформы.");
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

  const manageBusiness = async (
    business: Business,
    action: "freeze" | "unfreeze" | "archive" | "restore"
  ) => {
    const messages = {
      freeze: `Заморозить бизнес «${business.name}»? Его публичная страница станет недоступна.`,
      unfreeze: `Разморозить бизнес «${business.name}»?`,
      archive: `Переместить бизнес «${business.name}» в архив? Его публичная страница станет недоступна. Данные и заявки сохранятся.`,
      restore: `Восстановить бизнес «${business.name}» из архива?`,
    };

    if (!window.confirm(messages[action])) return;

    setBusyId(business.id);
    setError("");
    setNotice("");

    try {
      const { data: result, error: actionError } = await supabase.rpc(
        "owner_manage_business",
        {
          p_business_id: business.id,
          p_action: action,
        }
      );

      if (actionError) throw actionError;

      const successMessages: Record<string, string> = {
        frozen: "Бизнес заморожен.",
        unfrozen: "Бизнес разморожен.",
        archived: "Бизнес перемещён в архив.",
        restored: "Бизнес восстановлен из архива.",
      };

      setNotice(successMessages[result] || "Действие выполнено.");
      await loadDashboard();
    } catch (e: any) {
      setError(e?.message || "Не удалось выполнить действие.");
    } finally {
      setBusyId("");
    }
  };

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
    { label: "На проверке", value: data?.pending ?? 0, icon: Clock },
  ];

  const businesses = data?.business_list || [];

  const filteredBusinesses = businesses.filter((business) => {
    if (filter === "archived") return !!business.archived_at;
    if (business.archived_at) return false;
    if (filter === "frozen") return business.is_frozen;
    if (filter === "active") return business.is_public && !business.is_frozen;
    if (filter === "pending") return !business.is_public && !business.is_frozen;
    return true;
  });

  const statusLabel = (business: Business) => {
    if (business.archived_at) return "В архиве";
    if (business.is_frozen) return "Заморожен";
    if (business.is_public) return "Опубликован";
    return "На проверке";
  };

  const renderBusinessRow = (business: Business) => (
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
        <small>/{business.slug || "без-slug"}</small>
        <span
          className={
            business.archived_at
              ? "owner-status archived"
              : business.is_frozen
              ? "owner-status frozen"
              : business.is_public
              ? "owner-status public"
              : "owner-status pending"
          }
        >
          {statusLabel(business)}
        </span>

        <div className="owner-actions">
          {business.archived_at ? (
            <button
              className="owner-action restore"
              disabled={busyId === business.id}
              onClick={() => manageBusiness(business, "restore")}
            >
              <RotateCcw size={14} /> Восстановить
            </button>
          ) : (
            <>
              {business.is_frozen ? (
                <button
                  className="owner-action restore"
                  disabled={busyId === business.id}
                  onClick={() => manageBusiness(business, "unfreeze")}
                >
                  <RotateCcw size={14} /> Разморозить
                </button>
              ) : (
                <button
                  className="owner-action freeze"
                  disabled={busyId === business.id}
                  onClick={() => manageBusiness(business, "freeze")}
                >
                  <Snowflake size={14} /> Заморозить
                </button>
              )}

              <button
                className="owner-action archive"
                disabled={busyId === business.id}
                onClick={() => manageBusiness(business, "archive")}
              >
                <Archive size={14} /> В архив
              </button>
            </>
          )}

          {busyId === business.id && (
            <span className="owner-busy">Обработка...</span>
          )}
        </div>
      </div>
    </div>
  );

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
        <button onClick={() => (window.location.href = "/login?next=/owner")}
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
              <RefreshCw size={16} /> Обновить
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

            {businesses.slice(0, 5).map(renderBusinessRow)}

            {!businesses.length && (
              <p className="owner-empty">Пока нет зарегистрированных бизнесов.</p>
            )}
          </div>
        </>
      );
    }

    if (section === "businesses") {
      const filters: { id: Filter; label: string }[] = [
        { id: "all", label: "Все" },
        { id: "active", label: "Активные" },
        { id: "pending", label: "На проверке" },
        { id: "frozen", label: "Замороженные" },
        { id: "archived", label: "Архив" },
      ];

      return (
        <div className="owner-panel">
          <span className="owner-eyebrow">BUSINESS MANAGEMENT</span>
          <h2>Управление бизнесами</h2>
          <p className="owner-description">
            Замораживай, восстанавливай и архивируй бизнесы. При архивировании
            заявки и связанные данные сохраняются.
          </p>

          <div className="owner-filters">
            {filters.map((item) => (
              <button
                key={item.id}
                className={filter === item.id ? "selected" : ""}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="owner-count">
            Найдено бизнесов: {filteredBusinesses.length}
          </p>

          {filteredBusinesses.map(renderBusinessRow)}

          {!filteredBusinesses.length && (
            <p className="owner-empty">В этом разделе пока нет бизнесов.</p>
          )}
        </div>
      );
    }

    const placeholders: Record<string, { title: string; description: string }> = {
      users: {
        title: "Управление пользователями",
        description: "Управление аккаунтами и ролями подключим следующим этапом.",
      },
      security: {
        title: "Безопасность платформы",
        description: "Здесь появится мониторинг событий безопасности. IP-адреса посетителей не собираем.",
      },
      reports: {
        title: "Жалобы и обращения",
        description: "Раздел будет подключён после создания системы обращений.",
      },
      settings: {
        title: "Настройки платформы",
        description: "Здесь будут настройки платформы и тарифы.",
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
          --gold:#d6ad61;--gold-light:#f0d79e;--bg:#0b0d12;
          --panel:#131720;--line:rgba(214,173,97,.16);
          min-height:100vh;background:var(--bg);color:#f4f0e8;
          font-family:'DM Sans',sans-serif;display:flex;
        }
        .owner-sidebar {
          width:255px;flex-shrink:0;background:#10131a;
          border-right:1px solid var(--line);padding:28px 17px;
          display:flex;flex-direction:column;
        }
        .owner-brand {padding:4px 12px 32px;display:flex;gap:12px;align-items:center;}
        .owner-brand-icon {
          width:42px;height:42px;display:grid;place-items:center;
          color:var(--gold);background:rgba(214,173,97,.1);
          border:1px solid var(--line);border-radius:13px;
        }
        .owner-brand strong {display:block;letter-spacing:1.5px;font-size:13px;}
        .owner-brand span {color:#858b99;font-size:10px;letter-spacing:2px;}
        .owner-nav-label {color:#707786;font-size:10px;letter-spacing:2px;padding:0 12px 12px;}
        .owner-nav {display:flex;flex-direction:column;gap:6px;}
        .owner-nav button {
          display:flex;align-items:center;gap:12px;border:0;
          background:transparent;color:#9299a7;padding:13px 12px;
          border-radius:10px;text-align:left;font:inherit;cursor:pointer;transition:.2s;
        }
        .owner-nav button:hover,.owner-nav button.active {
          color:var(--gold-light);background:rgba(214,173,97,.09);
        }
        .owner-sidebar-bottom {margin-top:auto;}
        .owner-security-note {
          padding:14px;background:rgba(214,173,97,.055);
          border:1px solid var(--line);border-radius:12px;margin-bottom:15px;
        }
        .owner-security-note strong {display:block;color:var(--gold-light);font-size:12px;margin:8px 0 4px;}
        .owner-security-note span {color:#818896;font-size:10px;line-height:1.5;}
        .owner-logout {
          width:100%;display:flex;align-items:center;gap:10px;padding:12px;
          color:#a4a9b3;background:transparent;border:1px solid #292e38;
          border-radius:10px;cursor:pointer;font:inherit;
        }
        .owner-main {flex:1;min-width:0;padding:30px 38px 55px;}
        .owner-topbar {display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;}
        .owner-topbar-label {color:#858b99;font-size:12px;}
        .owner-topbar-label strong {color:var(--gold-light);font-weight:600;}
        .owner-live {display:flex;gap:8px;align-items:center;color:#9fa79f;font-size:11px;}
        .owner-live-dot {width:7px;height:7px;border-radius:50%;background:#70c99a;box-shadow:0 0 12px #70c99a;}
        .owner-welcome {
          min-height:185px;padding:30px 34px;border-radius:18px;
          border:1px solid rgba(214,173,97,.25);
          background:radial-gradient(ellipse at 85% 50%,rgba(214,173,97,.13),transparent 40%),linear-gradient(120deg,#1b1b20,#151820);
          display:flex;justify-content:space-between;align-items:center;
          margin-bottom:35px;animation:ownerIn .6s ease both;
        }
        .owner-eyebrow {display:block;color:var(--gold);font-size:9px;letter-spacing:2.5px;font-weight:700;margin-bottom:12px;}
        .owner-welcome h1 {font-family:'Playfair Display',serif;font-size:clamp(24px,3vw,39px);margin:0 0 10px;}
        .owner-welcome p {color:#999eaa;margin:0;font-size:13px;}
        .owner-crown {
          width:100px;height:100px;border-radius:50%;display:grid;place-items:center;
          color:var(--gold);background:rgba(214,173,97,.08);
          border:1px solid rgba(214,173,97,.25);box-shadow:0 0 50px rgba(214,173,97,.09);
        }
        .owner-section-heading,.owner-panel-title {
          display:flex;align-items:center;justify-content:space-between;gap:15px;margin-bottom:18px;
        }
        .owner-section-heading h2,.owner-panel h2 {margin:0;font-size:19px;font-weight:700;}
        .owner-refresh,.owner-panel-title button {
          display:flex;gap:8px;align-items:center;border:1px solid var(--line);
          background:#171b24;color:var(--gold-light);padding:10px 13px;
          border-radius:9px;cursor:pointer;font:inherit;font-size:11px;
        }
        .owner-stats {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-bottom:30px;}
        .owner-stat-card {
          background:var(--panel);border:1px solid #252a34;border-radius:13px;
          padding:18px;transition:.25s;animation:ownerIn .5s ease both;
        }
        .owner-stat-card:hover {border-color:rgba(214,173,97,.4);transform:translateY(-3px);}
        .owner-stat-icon {
          width:36px;height:36px;display:grid;place-items:center;border-radius:10px;
          color:var(--gold);background:rgba(214,173,97,.09);margin-bottom:14px;
        }
        .owner-stat-card span {color:#8d94a1;font-size:11px;display:block;}
        .owner-stat-card strong {display:block;font-size:25px;margin-top:5px;font-weight:700;}
        .owner-panel {background:var(--panel);border:1px solid #252a34;border-radius:14px;padding:22px;margin-bottom:20px;}
        .owner-business-row {display:flex;align-items:flex-start;gap:13px;padding:15px 0;border-top:1px solid #252a34;}
        .owner-business-avatar {
          width:40px;height:40px;flex-shrink:0;display:grid;place-items:center;
          color:var(--gold);background:rgba(214,173,97,.08);border-radius:11px;
        }
        .owner-business-info {flex:1;min-width:0;}
        .owner-business-info strong {display:block;font-size:13px;overflow-wrap:anywhere;}
        .owner-business-info span,.owner-business-info small {display:block;color:#858c99;font-size:10px;margin-top:5px;}
        .owner-status {display:inline-block!important;width:max-content;padding:6px 9px;border-radius:20px;font-size:9px!important;font-weight:700;margin-top:8px!important;}
        .owner-status.public {color:#8ad2a8;background:rgba(84,190,126,.1);}
        .owner-status.pending {color:#e5bf75;background:rgba(214,173,97,.1);}
        .owner-status.frozen {color:#9bc9ef;background:rgba(75,145,205,.13);}
        .owner-status.archived {color:#c1a6d9;background:rgba(150,110,180,.15);}
        .owner-actions {display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;}
        .owner-action {
          display:inline-flex;align-items:center;gap:6px;padding:8px 10px;
          border-radius:8px;font:inherit;font-size:10px;cursor:pointer;
          border:1px solid #343946;background:#191e28;color:#ddd;
        }
        .owner-action:disabled {opacity:.5;cursor:wait;}
        .owner-action.freeze {color:#a9d2f0;border-color:rgba(100,160,210,.25);}
        .owner-action.archive {color:#e1c0a1;border-color:rgba(200,150,100,.25);}
        .owner-action.restore {color:#a3d8b5;border-color:rgba(100,190,130,.25);}
        .owner-busy {font-size:10px;color:var(--gold-light);align-self:center;}
        .owner-filters {display:flex;flex-wrap:wrap;gap:7px;margin:20px 0 12px;}
        .owner-filters button {
          padding:9px 12px;border-radius:20px;border:1px solid #343946;
          color:#aeb4c0;background:#191e28;font:inherit;font-size:10px;cursor:pointer;
        }
        .owner-filters button.selected {color:#f0d79e;border-color:#d6ad61;background:rgba(214,173,97,.12);}
        .owner-count {color:#858c99;font-size:11px;margin:12px 0;}
        .owner-empty {color:#858c99;font-size:12px;padding:15px 0;}
        .owner-description {color:#9299a7;font-size:12px;line-height:1.6;margin-bottom:18px;}
        .owner-placeholder {min-height:270px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;}
        .owner-placeholder-icon {color:var(--gold);margin-bottom:17px;}
        .owner-placeholder p {color:#9299a7;max-width:430px;font-size:13px;line-height:1.7;}
        .owner-coming {color:var(--gold);letter-spacing:2px;font-size:9px;margin-top:12px;}
        .owner-loading {
          min-height:100vh;display:flex;flex-direction:column;justify-content:center;
          align-items:center;gap:13px;background:#0b0d12;color:#d6ad61;
          font-family:sans-serif;text-align:center;padding:25px;
        }
        .owner-loading p {color:#9ba1ad;font-size:13px;}
        .owner-loading button {padding:12px 20px;border-radius:9px;border:1px solid #d6ad61;color:#f0d79e;background:transparent;cursor:pointer;}
        .owner-loader {width:35px;height:35px;border:3px solid #35302a;border-top-color:#d6ad61;border-radius:50%;animation:ownerSpin .8s linear infinite;}
        .owner-mobile-menu {display:none;}
        @keyframes ownerSpin {to{transform:rotate(360deg);}}
        @keyframes ownerIn {from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @media(max-width:850px) {
          .owner-sidebar {width:215px;}
          .owner-main {padding:25px 20px 45px;}
          .owner-stats {grid-template-columns:repeat(2,minmax(0,1fr));}
        }
        @media(max-width:620px) {
          .owner-app {display:block;}
          .owner-sidebar {
            display:none;position:fixed;z-index:20;inset:0 auto 0 0;
            width:min(285px,85vw);box-shadow:20px 0 70px #000;
          }
          .owner-sidebar.open {display:flex;}
          .owner-main {padding:18px 14px 35px;}
          .owner-mobile-menu {
            display:grid;place-items:center;width:39px;height:39px;
            border:1px solid var(--line);border-radius:10px;
            color:var(--gold);background:#171b24;
          }
          .owner-topbar {margin-bottom:20px;}
          .owner-welcome {padding:23px 19px;min-height:160px;}
          .owner-welcome h1 {font-size:24px;}
          .owner-welcome p {font-size:11px;line-height:1.5;}
          .owner-crown {width:58px;height:58px;flex-shrink:0;}
          .owner-crown svg {width:29px;}
          .owner-stats {gap:9px;}
          .owner-stat-card {padding:13px;}
          .owner-stat-card strong {font-size:22px;}
          .owner-stat-card span {font-size:10px;}
          .owner-panel {padding:16px;}
          .owner-business-row {gap:9px;}
          .owner-business-info strong {font-size:11px;}
          .owner-business-info span {font-size:9px;}
          .owner-filters {gap:6px;}
        }
      `}</style>

      <aside className={`owner-sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="owner-brand">
          <div className="owner-brand-icon"><Crown size={22} /></div>
          <div><strong>BIZPILOT AI</strong><span>OWNER CONTROL</span></div>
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
                <Icon size={18} /> {item.label}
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
        {notice && <div className="owner-notice">{notice}</div>}

        {renderContent()}
      </main>
    </div>
  );
}
