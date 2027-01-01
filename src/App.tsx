import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Client = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
};

type Lead = {
  id: string;
  name: string;
  phone: string | null;
  message: string | null;
  status: string | null;
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [section, setSection] = useState("home");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [clients, setClients] = useState<Client[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");

  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadMessage, setLeadMessage] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setError(error.message);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      loadData();
    } else {
      setClients([]);
      setLeads([]);
    }
  }, [user]);

  async function loadData() {
    setError("");

    const [clientsResult, leadsResult] = await Promise.all([
      supabase
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (clientsResult.error) {
      setError("Не удалось загрузить клиентов: " + clientsResult.error.message);
    } else {
      setClients(clientsResult.data ?? []);
    }

    if (leadsResult.error) {
      setError("Не удалось загрузить обращения: " + leadsResult.error.message);
    } else {
      setLeads(leadsResult.data ?? []);
    }
  }

  async function handleAuth(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Регистрация успешна. Вы вошли в систему.");
        } else {
          setMessage(
            "Регистрация почти завершена. Проверьте почту и подтвердите адрес."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        setMessage("Вход выполнен.");
      }
    } catch (err: any) {
      setError(err.message || "Произошла ошибка.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setError("");
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    } else {
      setMessage("Вы вышли из аккаунта.");
    }
  }

  async function addClient(event: React.FormEvent) {
    event.preventDefault();
    if (!user || !clientName.trim()) return;

    setBusy(true);
    setError("");
    setMessage("");

    const { error } = await supabase.from("clients").insert({
      name: clientName.trim(),
      phone: clientPhone.trim() || null,
      email: clientEmail.trim() || null,
      user_id: user.id,
    });

    setBusy(false);

    if (error) {
      setError("Не удалось добавить клиента: " + error.message);
      return;
    }

    setClientName("");
    setClientPhone("");
    setClientEmail("");
    setMessage("Клиент добавлен.");
    await loadData();
  }

  async function addLead(event: React.FormEvent) {
    event.preventDefault();
    if (!user || !leadName.trim()) return;

    setBusy(true);
    setError("");
    setMessage("");

    const { error } = await supabase.from("leads").insert({
      name: leadName.trim(),
      phone: leadPhone.trim() || null,
      message: leadMessage.trim() || null,
      status: "new",
      user_id: user.id,
    });

    setBusy(false);

    if (error) {
      setError("Не удалось добавить обращение: " + error.message);
      return;
    }

    setLeadName("");
    setLeadPhone("");
    setLeadMessage("");
    setMessage("Обращение сохранено.");
    await loadData();
  }

  if (loading) {
    return <div style={styles.center}>Загрузка BizPilot AI...</div>;
  }

  if (!user) {
    return (
      <div style={styles.authPage}>
        <div style={styles.authCard}>
          <div style={styles.logo}>✦ BizPilot AI</div>
          <h1>{mode === "login" ? "С возвращением" : "Создать аккаунт"}</h1>
          <p style={styles.muted}>
            AI-помощник для управления вашим бизнесом
          </p>

          <form onSubmit={handleAuth} style={styles.form}>
            <label>Электронная почта</label>
            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />

            <label>Пароль</label>
            <input
              style={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Не менее 6 символов"
              minLength={6}
              required
            />

            <button style={styles.primaryButton} disabled={busy}>
              {busy
                ? "Подождите..."
                : mode === "login"
                  ? "Войти"
                  : "Зарегистрироваться"}
            </button>
          </form>

          <button
            style={styles.linkButton}
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
              setMessage("");
            }}
          >
            {mode === "login"
              ? "Нет аккаунта? Зарегистрироваться"
              : "Уже есть аккаунт? Войти"}
          </button>

          {error && <div style={styles.error}>{error}</div>}
          {message && <div style={styles.success}>{message}</div>}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>✦ BizPilot AI</div>
        <div style={styles.sidebarLabel}>РАБОЧЕЕ ПРОСТРАНСТВО</div>

        <button
          style={navStyle(section === "home")}
          onClick={() => setSection("home")}
        >
          ◫ Главная
        </button>

        <button
          style={navStyle(section === "clients")}
          onClick={() => setSection("clients")}
        >
          ♙ Клиенты
        </button>

        <button
          style={navStyle(section === "leads")}
          onClick={() => setSection("leads")}
        >
          ▤ Обращения
        </button>

        <button
          style={navStyle(section === "assistant")}
          onClick={() => setSection("assistant")}
        >
          ✧ AI-помощник
        </button>

        <div style={{ flex: 1 }} />

        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            {user.email?.charAt(0).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <strong>Мой аккаунт</strong>
            <div style={styles.smallText}>{user.email}</div>
          </div>
        </div>

        <button style={styles.logoutButton} onClick={logout}>
          Выйти из аккаунта
        </button>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <div style={styles.muted}>BizPilot AI / Рабочее пространство</div>
            <h1 style={styles.pageTitle}>
              {section === "home" && "Главная"}
              {section === "clients" && "Клиенты"}
              {section === "leads" && "Обращения"}
              {section === "assistant" && "AI-помощник"}
            </h1>
          </div>
          <div style={styles.status}>● Аккаунт активен</div>
        </header>

        {error && <div style={styles.error}>{error}</div>}
        {message && <div style={styles.success}>{message}</div>}

        {section === "home" && (
          <>
            <h2>Добро пожаловать в BizPilot AI</h2>
            <p style={styles.muted}>
              Управляйте клиентами и обращениями вашего бизнеса в одном месте.
            </p>

            <div style={styles.stats}>
              <div style={styles.statCard}>
                <span>Клиенты</span>
                <strong>{clients.length}</strong>
              </div>
              <div style={styles.statCard}>
                <span>Обращения</span>
                <strong>{leads.length}</strong>
              </div>
              <div style={styles.statCard}>
                <span>Статус</span>
                <strong style={{ fontSize: 20 }}>Активен</strong>
              </div>
            </div>

            <div style={styles.panel}>
              <h2>Начните работу</h2>
              <p style={styles.muted}>
                Добавьте первого клиента или сохраните новое обращение.
              </p>
              <div style={styles.actions}>
                <button
                  style={styles.primaryButton}
                  onClick={() => setSection("clients")}
                >
                  Открыть клиентов
                </button>
                <button
                  style={styles.secondaryButton}
                  onClick={() => setSection("leads")}
                >
                  Открыть обращения
                </button>
              </div>
            </div>
          </>
        )}

        {section === "clients" && (
          <>
            <div style={styles.panel}>
              <h2>Добавить клиента</h2>
              <form onSubmit={addClient} style={styles.form}>
                <label>Имя клиента *</label>
                <input
                  style={styles.input}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Имя"
                  required
                />
                <label>Телефон</label>
                <input
                  style={styles.input}
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+7..."
                />
                <label>Электронная почта</label>
                <input
                  style={styles.input}
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="name@example.com"
                />
                <button style={styles.primaryButton} disabled={busy}>
                  {busy ? "Сохранение..." : "Сохранить клиента"}
                </button>
              </form>
            </div>

            <div style={styles.panel}>
              <h2>Список клиентов ({clients.length})</h2>
              {clients.length === 0 ? (
                <p style={styles.muted}>Пока клиентов нет.</p>
              ) : (
                clients.map((client) => (
                  <div key={client.id} style={styles.listItem}>
                    <strong>{client.name}</strong>
                    <div style={styles.muted}>{client.phone || "Телефон не указан"}</div>
                    <div style={styles.muted}>{client.email || ""}</div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {section === "leads" && (
          <>
            <div style={styles.panel}>
              <h2>Новое обращение</h2>
              <form onSubmit={addLead} style={styles.form}>
                <label>Имя клиента *</label>
                <input
                  style={styles.input}
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Имя"
                  required
                />
                <label>Телефон</label>
                <input
                  style={styles.input}
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="+7..."
                />
                <label>Сообщение</label>
                <textarea
                  style={styles.input}
                  value={leadMessage}
                  onChange={(e) => setLeadMessage(e.target.value)}
                  placeholder="Что интересует клиента?"
                  rows={4}
                />
                <button style={styles.primaryButton} disabled={busy}>
                  {busy ? "Сохранение..." : "Сохранить обращение"}
                </button>
              </form>
            </div>

            <div style={styles.panel}>
              <h2>Все обращения ({leads.length})</h2>
              {leads.length === 0 ? (
                <p style={styles.muted}>Пока обращений нет.</p>
              ) : (
                leads.map((lead) => (
                  <div key={lead.id} style={styles.listItem}>
                    <strong>{lead.name}</strong>
                    <div style={styles.muted}>{lead.phone || "Телефон не указан"}</div>
                    <p>{lead.message || "Без сообщения"}</p>
                    <span style={styles.status}>{lead.status || "new"}</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {section === "assistant" && (
          <div style={styles.panel}>
            <h2>AI-помощник</h2>
            <p style={styles.muted}>
              Раздел пока находится в разработке. Подключение настоящего AI
              будет следующим этапом.
            </p>
            <div style={styles.notice}>
              Сейчас BizPilot AI сохраняет клиентов и обращения. Он пока не
              отвечает клиентам автоматически.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function navStyle(active: boolean): React.CSSProperties {
  return {
    ...styles.navButton,
    background: active ? "#252c43" : "transparent",
    color: active ? "#ffffff" : "#a8b0c5",
  };
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    minHeight: "100vh",
    display: "flex",
    background: "#0c1020",
    color: "#f5f6fb",
    fontFamily: "Arial, sans-serif",
  },
  center: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    background: "#0c1020",
    color: "white",
  },
  authPage: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: 20,
    background: "radial-gradient(circle at top, #252b49, #0c1020 65%)",
    color: "white",
    fontFamily: "Arial, sans-serif",
  },
  authCard: {
    width: "100%",
    maxWidth: 420,
    boxSizing: "border-box",
    padding: 30,
    borderRadius: 18,
    background: "#171d30",
    border: "1px solid #303951",
  },
  logo: {
    fontSize: 23,
    fontWeight: 800,
    color: "#9b8cff",
    marginBottom: 28,
  },
  muted: {
    color: "#929bb2",
    lineHeight: 1.6,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginTop: 22,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    borderRadius: 9,
    border: "1px solid #39425b",
    background: "#101629",
    color: "white",
    fontSize: 15,
    outline: "none",
  },
  primaryButton: {
    border: 0,
    borderRadius: 9,
    padding: "13px 17px",
    background: "#7663e9",
    color: "white",
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
  },
  secondaryButton: {
    border: "1px solid #48516d",
    borderRadius: 9,
    padding: "13px 17px",
    background: "#202840",
    color: "white",
    cursor: "pointer",
  },
  linkButton: {
    width: "100%",
    marginTop: 18,
    padding: 10,
    border: 0,
    background: "transparent",
    color: "#aaa0ff",
    cursor: "pointer",
  },
  error: {
    margin: "15px 0",
    padding: 13,
    borderRadius: 9,
    background: "#49252e",
    color: "#ffb5bd",
  },
  success: {
    margin: "15px 0",
    padding: 13,
    borderRadius: 9,
    background: "#1d3c35",
    color: "#9de4c8",
  },
  sidebar: {
    width: 245,
    minHeight: "100vh",
    boxSizing: "border-box",
    padding: 22,
    display: "flex",
    flexDirection: "column",
    background: "#12182a",
    borderRight: "1px solid #293149",
  },
  sidebarLabel: {
    fontSize: 10,
    color: "#77819b",
    letterSpacing: 1.2,
    marginBottom: 15,
  },
  navButton: {
    border: 0,
    textAlign: "left",
    padding: "13px 14px",
    marginBottom: 7,
    borderRadius: 9,
    fontSize: 14,
    cursor: "pointer",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "14px 0",
    borderTop: "1px solid #293149",
    fontSize: 12,
  },
  avatar: {
    width: 34,
    height: 34,
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "#7663e9",
    fontWeight: 700,
  },
  smallText: {
    color: "#929bb2",
    marginTop: 4,
    maxWidth: 150,
    overflowWrap: "anywhere",
  },
  logoutButton: {
    padding: 12,
    border: "1px solid #39425b",
    borderRadius: 8,
    background: "transparent",
    color: "#c5cada",
    cursor: "pointer",
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: 32,
    maxWidth: 1200,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
    marginBottom: 35,
    borderBottom: "1px solid #293149",
    paddingBottom: 20,
  },
  pageTitle: {
    margin: "8px 0 0",
    fontSize: 28,
  },
  status: {
    color: "#83d9b7",
    fontSize: 13,
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: 15,
    margin: "25px 0",
  },
  statCard: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    padding: 22,
    borderRadius: 13,
    border: "1px solid #303951",
    background: "#171e32",
    color: "#aab2c8",
  },
  panel: {
    marginBottom: 22,
    padding: 23,
    borderRadius: 13,
    border: "1px solid #303951",
    background: "#171e32",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 20,
  },
  listItem: {
    padding: "16px 0",
    borderBottom: "1px solid #303951",
    overflowWrap: "anywhere",
  },
  notice: {
    marginTop: 20,
    padding: 16,
    borderRadius: 10,
    background: "#252c43",
    color: "#c5caff",
    lineHeight: 1.6,
  },
};
