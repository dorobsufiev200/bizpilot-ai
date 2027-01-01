import { useEffect, useState } from "react";
import type { FormEvent, CSSProperties } from "react";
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

type Section = "home" | "clients" | "leads" | "assistant";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [section, setSection] = useState<Section>("home");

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
      supabase.from("clients").select("*").order("created_at", { ascending: false }),
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
    ]);

    if (clientsResult.error) {
      setError("Ошибка клиентов: " + clientsResult.error.message);
    } else {
      setClients(clientsResult.data ?? []);
    }

    if (leadsResult.error) {
      setError("Ошибка обращений: " + leadsResult.error.message);
    } else {
      setLeads(leadsResult.data ?? []);
    }
  }

  async function handleAuth(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        setMessage(
          data.session
            ? "Регистрация успешна."
            : "Проверьте почту и подтвердите регистрацию."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage("Вход выполнен.");
      }
    } catch (err: any) {
      setError(err.message || "Ошибка авторизации.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
    else setMessage("Вы вышли из аккаунта.");
  }

  async function addClient(event: FormEvent) {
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

  async function addLead(event: FormEvent) {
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
    return <div className="loading">Загрузка BizPilot AI...</div>;
  }

  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="logo">✦ BizPilot AI</div>
          <h1>{mode === "login" ? "С возвращением" : "Создать аккаунт"}</h1>
          <p className="muted">AI-помощник для управления вашим бизнесом</p>

          <form onSubmit={handleAuth} className="form">
            <label>Электронная почта</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />

            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Не менее 6 символов"
              minLength={6}
              required
            />

            <button className="primary" disabled={busy}>
              {busy ? "Подождите..." : mode === "login" ? "Войти" : "Зарегистрироваться"}
            </button>
          </form>

          <button
            className="link-button"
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

          {error && <div className="error">{error}</div>}
          {message && <div className="success">{message}</div>}
        </div>
      </div>
    );
  }

  const navItems: { id: Section; icon: string; label: string }[] = [
    { id: "home", icon: "⌂", label: "Главная" },
    { id: "clients", icon: "♙", label: "Клиенты" },
    { id: "leads", icon: "▤", label: "Обращения" },
    { id: "assistant", icon: "✧", label: "AI-чат" },
  ];

  const titles: Record<Section, string> = {
    home: "Главная",
    clients: "Клиенты",
    leads: "Обращения",
    assistant: "AI-помощник",
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">✦ BizPilot AI</div>
        <div className="sidebar-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>

        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-button ${section === item.id ? "active" : ""}`}
            onClick={() => {
              setSection(item.id);
              setError("");
              setMessage("");
            }}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="avatar">{user.email?.charAt(0).toUpperCase()}</div>
            <div className="user-text">
              <strong>Мой аккаунт</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <button className="logout" onClick={logout}>Выйти из аккаунта</button>
        </div>
      </aside>

      <main className="main">
        <header className="header">
          <div>
            <div className="breadcrumb">BizPilot AI / Рабочее пространство</div>
            <h1>{titles[section]}</h1>
          </div>
          <div className="account-status">● Аккаунт активен</div>
        </header>

        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}

        {section === "home" && (
          <>
            <section className="welcome">
              <h2>Добро пожаловать в BizPilot AI</h2>
              <p className="muted">
                Управляйте клиентами и обращениями вашего бизнеса в одном месте.
              </p>
            </section>

            <div className="stats">
              <div className="stat-card">
                <span>Всего клиентов</span>
                <strong>{clients.length}</strong>
                <small>Ваши сохранённые клиенты</small>
              </div>
              <div className="stat-card">
                <span>Обращения</span>
                <strong>{leads.length}</strong>
                <small>Ваши сохранённые обращения</small>
              </div>
              <div className="stat-card">
                <span>Статус</span>
                <strong className="active-text">Активен</strong>
                <small>Аккаунт подключён</small>
              </div>
            </div>

            <section className="panel">
              <h2>Быстрые действия</h2>
              <p className="muted">Выберите раздел, чтобы продолжить работу.</p>
              <div className="actions">
                <button className="primary" onClick={() => setSection("clients")}>
                  Открыть клиентов
                </button>
                <button className="secondary" onClick={() => setSection("leads")}>
                  Открыть обращения
                </button>
              </div>
            </section>
          </>
        )}

        {section === "clients" && (
          <>
            <section className="panel">
              <h2>Добавить клиента</h2>
              <form onSubmit={addClient} className="form">
                <label>Имя клиента *</label>
                <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Имя клиента" required />
                <label>Телефон</label>
                <input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="+7..." />
                <label>Электронная почта</label>
                <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="name@example.com" />
                <button className="primary" disabled={busy}>
                  {busy ? "Сохранение..." : "Сохранить клиента"}
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Список клиентов ({clients.length})</h2>
              {clients.length === 0 ? (
                <p className="muted">Пока клиентов нет.</p>
              ) : (
                <div className="list">
                  {clients.map((client) => (
                    <div className="list-item" key={client.id}>
                      <div className="item-avatar">{client.name.charAt(0).toUpperCase()}</div>
                      <div className="item-content">
                        <strong>{client.name}</strong>
                        <span>{client.phone || "Телефон не указан"}</span>
                        {client.email && <span>{client.email}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {section === "leads" && (
          <>
            <section className="panel">
              <h2>Новое обращение</h2>
              <form onSubmit={addLead} className="form">
                <label>Имя клиента *</label>
                <input value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Имя клиента" required />
                <label>Телефон</label>
                <input value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} placeholder="+7..." />
                <label>Сообщение</label>
                <textarea value={leadMessage} onChange={(e) => setLeadMessage(e.target.value)} placeholder="Что интересует клиента?" rows={4} />
                <button className="primary" disabled={busy}>
                  {busy ? "Сохранение..." : "Сохранить обращение"}
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Все обращения ({leads.length})</h2>
              {leads.length === 0 ? (
                <p className="muted">Пока обращений нет.</p>
              ) : (
                <div className="list">
                  {leads.map((lead) => (
                    <div className="list-item lead-item" key={lead.id}>
                      <div className="item-content">
                        <strong>{lead.name}</strong>
                        <span>{lead.phone || "Телефон не указан"}</span>
                        <p>{lead.message || "Без сообщения"}</p>
                        <small className="lead-status">{lead.status || "new"}</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {section === "assistant" && (
          <section className="panel">
            <div className="assistant-icon">✧</div>
            <h2>AI-помощник</h2>
            <p className="muted">Здесь будет интеллектуальный помощник вашего бизнеса.</p>
            <div className="notice">
              Подключение настоящего AI пока не выполнено. Сейчас доступны сохранение клиентов и обращений.
            </div>
          </section>
        )}
      </main>

      <nav className="mobile-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`mobile-nav-item ${section === item.id ? "selected" : ""}`}
            onClick={() => {
              setSection(item.id);
              setError("");
              setMessage("");
            }}
          >
            <span className="mobile-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
          </div>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #0b1020;
  color: #f1f5f9;
  font-family: Arial, sans-serif;
}

button, input, textarea {
  font: inherit;
}

button {
  cursor: pointer;
}

.loading {
  min-height: 100vh;
  display: grid;
  place-items: center;
  color: #cbd5e1;
}

.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 20px;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 32px;
  background: #151d32;
  border: 1px solid #293550;
  border-radius: 20px;
}

.logo {
  color: #a78bfa;
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 28px;
}

h1 {
  font-size: 28px;
  margin: 0 0 12px;
}

h2 {
  font-size: 20px;
  margin: 0 0 12px;
}

.muted, small {
  color: #94a3b8;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
}

.form label {
  color: #cbd5e1;
  font-size: 14px;
}

.form input, .form textarea {
  width: 100%;
  padding: 13px 14px;
  border: 1px solid #334155;
  border-radius: 10px;
  background: #0f172a;
  color: white;
  outline: none;
}

.form input:focus, .form textarea:focus {
  border-color: #8b5cf6;
}

.primary, .secondary, .link-button, .logout {
  border: 0;
  border-radius: 10px;
  padding: 13px 16px;
  font-weight: bold;
}

.primary {
  background: #7c3aed;
  color: white;
}

.primary:disabled {
  opacity: .6;
}

.secondary {
  background: #26334e;
  color: white;
}

.link-button {
  margin-top: 16px;
  width: 100%;
  background: transparent;
  color: #c4b5fd;
}

.error, .success, .notice {
  padding: 13px;
  border-radius: 10px;
  margin: 16px 0;
  overflow-wrap: anywhere;
}

.error {
  background: #451d2a;
  color: #fecaca;
}

.success {
  background: #153b32;
  color: #bbf7d0;
}

.notice {
  background: #292348;
  color: #ddd6fe;
}

.app {
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  position: fixed;
  inset: 0 auto 0 0;
  padding: 28px 18px;
  background: #111a2e;
  border-right: 1px solid #26334e;
  display: flex;
  flex-direction: column;
}

.sidebar-label, .breadcrumb {
  color: #64748b;
  font-size: 11px;
  letter-spacing: 1px;
  margin-bottom: 18px;
}

.nav-button {
  width: 100%;
  text-align: left;
  padding: 13px;
  margin-bottom: 7px;
  border: 0;
  border-radius: 10px;
  color: #cbd5e1;
  background: transparent;
}

.nav-button span {
  margin-right: 12px;
}

.nav-button.active {
  background: #31245c;
  color: #ddd6fe;
}

.sidebar-bottom {
  margin-top: auto;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.avatar, .item-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #433078;
  color: white;
  flex-shrink: 0;
}

.user-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.user-text span {
  color: #94a3b8;
}

.logout {
  width: 100%;
  background: #26334e;
  color: #cbd5e1;
}

.main {
  margin-left: 250px;
  padding: 35px;
  max-width: 1500px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
}

.header h1 {
  margin: 0;
}

.account-status {
  color: #86efac;
  font-size: 13px;
}

.welcome, .panel, .stat-card {
  background: #151d32;
  border: 1px solid #293550;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 20px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin: 20px 0;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}

.stat-card span {
  color: #94a3b8;
  font-size: 14px;
}

.stat-card strong {
  font-size: 30px;
}

.stat-card small {
  font-size: 12px;
}

.active-text {
  color: #86efac;
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.list {
  display: flex;
  flex-direction: column;
}

.list-item {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #293550;
}

.item-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.item-content span, .item-content p {
  color: #94a3b8;
  font-size: 14px;
  margin: 0;
}

.lead-status {
  color: #c4b5fd;
}

.assistant-icon {
  font-size: 35px;
  color: #c4b5fd;
  margin-bottom: 12px;
}

.mobile-nav {
  display: none;
}

@media (max-width: 700px) {
  .sidebar {
    display: none;
  }

  .main {
    margin-left: 0;
    padding: 22px 16px 105px;
  }

  .header {
    align-items: flex-start;
    gap: 10px;
  }

  .header h1 {
    font-size: 25px;
  }

  .account-status {
    font-size: 11px;
    white-space: nowrap;
    padding-top: 5px;
  }

  .breadcrumb {
    font-size: 10px;
    margin-bottom: 12px;
  }

  .stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .stat-card {
    padding: 18px;
  }

  .stat-card strong {
    font-size: 26px;
  }

  .welcome, .panel {
    padding: 19px;
  }

  .actions {
    flex-direction: column;
  }

  .actions button {
    width: 100%;
  }

  .mobile-nav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    position: fixed;
    z-index: 10;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 9px 5px calc(9px + env(safe-area-inset-bottom));
    background: #111a2e;
    border-top: 1px solid #334155;
  }

  .mobile-nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    border: 0;
    background: transparent;
    color: #94a3b8;
    font-size: 10px;
    padding: 5px 2px;
  }

  .mobile-nav-item.selected {
    color: #c4b5fd;
  }

  .mobile-icon {
    font-size: 20px;
  }

  .auth-card {
    padding: 24px;
  }
}
`;

const styleElement = document.createElement("style");
styleElement.textContent = styles;
document.head.appendChild(styleElement);
