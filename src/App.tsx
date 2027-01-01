
import { useState } from "react";
import {
  LayoutDashboard, Bot, Users, MessageSquare,
  Settings, Bell, Search, Menu, X, ArrowUpRight,
  ArrowDownRight, Plus, Send, Sparkles, Clock,
  CheckCircle2, MoreHorizontal, Zap, CalendarDays,
  ChevronRight, TrendingUp, CircleHelp
} from "lucide-react";

type Section = "Главная" | "AI-помощник" | "Клиенты" | "Обращения" | "Настройки";

const navigation = [
  { name: "Главная" as Section, icon: LayoutDashboard },
  { name: "AI-помощник" as Section, icon: Bot },
  { name: "Клиенты" as Section, icon: Users },
  { name: "Обращения" as Section, icon: MessageSquare },
  { name: "Настройки" as Section, icon: Settings },
];

const requests = [
  { name: "Анна Смирнова", initials: "АС", color: "violet", message: "Здравствуйте! Подскажите стоимость услуг.", time: "2 мин назад", status: "Новая" },
  { name: "Максим Иванов", initials: "МИ", color: "blue", message: "Можно записаться на завтра?", time: "18 мин назад", status: "В работе" },
  { name: "Екатерина Волкова", initials: "ЕВ", color: "orange", message: "Какие услуги у вас доступны?", time: "42 мин назад", status: "Завершена" },
  { name: "Дмитрий Козлов", initials: "ДК", color: "green", message: "Спасибо за консультацию!", time: "1 час назад", status: "Завершена" },
];

function App() {
  const [active, setActive] = useState<Section>("Главная");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Здравствуйте! Я BizPilot AI — ваш бизнес-помощник. Пока это демонстрационный режим. Вы можете проверить интерфейс и отправку сообщений." }
  ]);

  const title = active === "Главная" ? "Обзор" : active;
  const subtitle = active === "Главная"
    ? "Вот что происходит с вашим бизнесом сегодня."
    : `Управляйте разделом «${active.toLowerCase()}» в одном месте.`;

  function sendMessage() {
    if (!question.trim()) return;
    setMessages(prev => [
      ...prev,
      { role: "user", text: question.trim() }
    ]);
    setQuestion("");
  }

  return (
    <div className="app-shell">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

        * { box-sizing: border-box; }
        body { margin: 0; background: #080b14; color: #f1f3fa; font-family: 'DM Sans', sans-serif; }
        button, input { font: inherit; }
        button { cursor: pointer; }
        .app-shell { min-height: 100vh; background: #080b14; }
        .sidebar { position: fixed; inset: 0 auto 0 0; width: 250px; background: #0c101c; border-right: 1px solid #1d2332; padding: 27px 17px; display: flex; flex-direction: column; z-index: 20; }
        .brand { display: flex; align-items: center; gap: 11px; padding: 0 9px; margin-bottom: 43px; }
        .brand-icon { width: 39px; height: 39px; display: grid; place-items: center; background: linear-gradient(135deg,#8157fa,#5532ca); border-radius: 12px; box-shadow: 0 5px 25px #7048e544; }
        .brand-name { font-family: Manrope,sans-serif; font-size: 19px; font-weight: 800; letter-spacing: -.7px; }
        .brand-name span { color: #a78bfa; }
        .workspace-label { color: #69738a; font-size: 10px; font-weight: 700; letter-spacing: 1.4px; padding: 0 11px; margin-bottom: 13px; }
        .nav-list { display: grid; gap: 6px; }
        .nav-item { width: 100%; display: flex; align-items: center; gap: 12px; border: 0; border-radius: 10px; background: transparent; padding: 12px; color: #8993a9; text-align: left; font-size: 13px; font-weight: 600; transition: .2s; }
        .nav-item:hover { background: #171d2d; color: #fff; }
        .nav-item.active { background: #211b3c; color: #b9a5ff; }
        .nav-item.active svg { color: #a78bfa; }
        .nav-bottom { margin-top: auto; }
        .help-card { padding: 15px; border: 1px solid #26243d; border-radius: 13px; background: linear-gradient(145deg,#19172b,#111523); margin-bottom: 19px; }
        .help-card strong { display: block; font-size: 12px; margin: 9px 0 5px; }
        .help-card p { color: #858da2; font-size: 11px; line-height: 1.6; margin: 0 0 12px; }
        .help-link { color: #b6a2ff; font-size: 11px; font-weight: 700; }
        .profile { border-top: 1px solid #202637; padding: 17px 5px 0; display: flex; align-items: center; gap: 10px; }
        .avatar { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: #30254f; color: #d3c6ff; font-size: 11px; font-weight: 700; flex-shrink: 0; }
        .profile-name { font-size: 12px; font-weight: 700; }
        .profile-email { font-size: 10px; color: #778198; margin-top: 3px; }
        .main { margin-left: 250px; min-height: 100vh; }
        .topbar { height: 76px; border-bottom: 1px solid #1d2332; display: flex; align-items: center; justify-content: space-between; padding: 0 38px; background: #0b0f19; }
        .crumb { color: #778198; font-size: 12px; }
        .top-actions { display: flex; align-items: center; gap: 17px; }
        .search-box { display: flex; align-items: center; gap: 9px; border: 1px solid #252c3d; background: #111725; border-radius: 9px; padding: 9px 12px; color: #79849b; }
        .search-box input { width: 145px; color: #e8eaf2; background: transparent; border: 0; outline: 0; font-size: 11px; }
        .icon-btn { width: 36px; height: 36px; display: grid; place-items: center; border: 1px solid #252c3d; background: #111725; color: #a4aec1; border-radius: 10px; }
        .content { max-width: 1350px; padding: 36px 38px 55px; margin: auto; }
        .welcome { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 27px; }
        .eyebrow { color: #a78bfa; font-size: 10px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 10px; }
        h1 { font-family: Manrope,sans-serif; font-size: 27px; letter-spacing: -.8px; margin: 0; font-weight: 800; }
        .muted { color: #828da4; font-size: 12px; margin-top: 8px; }
        .primary-btn { border: 0; border-radius: 9px; background: linear-gradient(120deg,#8158f5,#6842d8); color: white; font-size: 12px; font-weight: 700; padding: 12px 16px; display: flex; align-items: center; gap: 8px; box-shadow: 0 5px 22px #7048e52b; }
        .primary-btn:hover { filter: brightness(1.13); }
        .stats { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 15px; margin-bottom: 20px; }
        .stat-card { background: #101624; border: 1px solid #20283a; border-radius: 13px; padding: 19px; min-width: 0; }
        .stat-top { display: flex; justify-content: space-between; align-items: center; color: #8c97ad; font-size: 11px; gap: 8px; }
        .stat-icon { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; background: #27203f; color: #b39aff; }
        .stat-value { font-family: Manrope,sans-serif; font-size: 27px; font-weight: 800; margin: 16px 0 7px; letter-spacing: -.8px; }
        .stat-foot { color: #758198; font-size: 10px; display: flex; align-items: center; gap: 5px; }
        .positive { color: #48d6a0; }
        .dashboard-grid { display: grid; grid-template-columns: minmax(0,1.55fr) minmax(250px,1fr); gap: 17px; }
        .panel { background: #101624; border: 1px solid #20283a; border-radius: 13px; padding: 20px; min-width: 0; }
        .panel-heading { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 19px; }
        .panel-heading h2 { font-size: 13px; margin: 0; font-weight: 700; }
        .panel-heading span { color: #818ba1; font-size: 10px; }
        .request-list { display: grid; }
        .request { display: flex; align-items: center; gap: 11px; padding: 13px 0; border-top: 1px solid #20283a; min-width: 0; }
        .request:first-child { border-top: 0; }
        .request-info { flex: 1; min-width: 0; }
        .request-name { font-size: 11px; font-weight: 700; }
        .request-message { color: #8994a9; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 5px; }
        .request-time { color: #778198; font-size: 9px; margin-top: 5px; }
        .request-status { font-size: 9px; padding: 5px 8px; border-radius: 20px; white-space: nowrap; background: #27203e; color: #b9a4ff; }
        .request-status.done { background: #153329; color: #5ed9a7; }
        .request-status.progress { background: #30291c; color: #e9bd6e; }
        .color-blue { background: #1d314d; color: #8fc2ff; }
        .color-orange { background: #38291f; color: #ffc18b; }
        .color-green { background: #18352d; color: #83dcb5; }
        .quick-list { display: grid; gap: 10px; }
        .quick-action { display: flex; align-items: center; gap: 11px; padding: 13px; background: #151d2d; border: 1px solid #252e43; border-radius: 10px; color: #e6e9f2; text-align: left; width: 100%; }
        .quick-action:hover { border-color: #7654db; }
        .quick-action strong { display: block; font-size: 11px; }
        .quick-action small { display: block; color: #8792a8; font-size: 9px; margin-top: 4px; }
        .quick-icon { width: 31px; height: 31px; display: grid; place-items: center; background: #292044; color: #b6a1ff; border-radius: 8px; flex-shrink: 0; }
        .quick-action > svg:last-child { margin-left: auto; color: #6e7990; }
        .bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 17px; margin-top: 17px; }
        .activity-line { display: flex; align-items: flex-start; gap: 11px; padding: 9px 0; }
        .activity-dot { width: 8px; height: 8px; border-radius: 50%; background: #9c7aff; margin-top: 4px; box-shadow: 0 0 10px #9c7aff66; }
        .activity-text { color: #aab3c5; font-size: 10px; line-height: 1.5; }
        .activity-text span { color: #78839a; display: block; margin-top: 3px; font-size: 9px; }
        .assistant-box { background: linear-gradient(140deg,#1d1935,#131a2a); border: 1px solid #383052; border-radius: 13px; padding: 20px; }
        .assistant-top { display: flex; align-items: center; gap: 10px; margin-bottom: 17px; }
        .assistant-symbol { width: 37px; height: 37px; border-radius: 11px; display: grid; place-items: center; background: linear-gradient(135deg,#865afa,#5735be); }
        .assistant-top strong { font-size: 12px; display: block; }
        .assistant-top small { color: #9a8ebd; font-size: 9px; display: block; margin-top: 4px; }
        .chat-messages { display: grid; gap: 10px; max-height: 310px; overflow-y: auto; margin-bottom: 15px; }
        .chat-message { font-size: 11px; line-height: 1.6; padding: 11px 13px; border-radius: 10px; max-width: 90%; }
        .chat-message.assistant { background: #24213b; color: #ded8f5; }
        .chat-message.user { background: #6243bc; color: white; margin-left: auto; }
        .chat-input { display: flex; gap: 8px; background: #0f1422; border: 1px solid #35304c; border-radius: 9px; padding: 6px; }
        .chat-input input { min-width: 0; flex: 1; background: transparent; border: 0; outline: 0; color: white; padding: 7px; font-size: 10px; }
        .send-btn { border: 0; background: #7952e5; color: white; border-radius: 7px; width: 34px; display: grid; place-items: center; }
        .notice { margin-top: 12px; color: #8e85a8; font-size: 9px; line-height: 1.5; }
        .empty-section { min-height: 320px; display: grid; place-items: center; text-align: center; }
        .empty-section .quick-icon { margin: auto auto 15px; width: 55px; height: 55px; }
        .empty-section h2 { font-size: 18px; margin: 0; }
        .empty-section p { color: #8994a9; font-size: 12px; max-width: 330px; line-height: 1.7; }
        .mobile-menu-btn { display: none; }
        .overlay { display: none; }

        @media(max-width:1050px) {
          .stats { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .topbar { padding: 0 25px; }
          .content { padding: 28px 25px; }
        }
        @media(max-width:700px) {
          .sidebar { transform: translateX(-100%); transition: transform .25s; width: 260px; box-shadow: 15px 0 40px #0007; }
          .sidebar.open { transform: translateX(0); }
          .overlay.show { display: block; position: fixed; inset: 0; background: #0009; z-index: 15; }
          .main { margin-left: 0; }
          .topbar { height: 64px; padding: 0 16px; }
          .mobile-menu-btn { display: grid; }
          .top-actions { gap: 9px; }
          .search-box { display: none; }
          .content { padding: 27px 16px 40px; }
          .welcome { align-items: flex-start; }
          h1 { font-size: 23px; }
          .muted { font-size: 11px; line-height: 1.5; }
          .welcome .primary-btn { padding: 10px; font-size: 10px; }
          .stats { gap: 10px; }
          .stat-card { padding: 14px; }
          .stat-value { font-size: 23px; }
          .stat-top { font-size: 10px; }
          .dashboard-grid, .bottom-grid { grid-template-columns: 1fr; }
          .panel { padding: 15px; }
          .request { gap: 8px; }
          .request-status { font-size: 8px; padding: 4px 6px; }
        }
        @media(max-width:380px) {
          .welcome .primary-btn { font-size: 0; gap: 0; }
          .welcome .primary-btn svg { width: 19px; }
          .stat-top { align-items: flex-start; }
          .stat-icon { width: 28px; height: 28px; }
        }
      `}</style>

      <div className={`overlay ${mobileOpen ? "show" : ""}`} onClick={() => setMobileOpen(false)} />

      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Zap size={21} color="white" /></div>
          <div className="brand-name">BizPilot <span>AI</span></div>
        </div>

        <div className="workspace-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="nav-list">
          {navigation.map(item => (
            <button
              key={item.name}
              className={`nav-item ${active === item.name ? "active" : ""}`}
              onClick={() => { setActive(item.name); setMobileOpen(false); }}
            >
              <item.icon size={17} />
              {item.name}
              {item.name === "Обращения" && <span style={{ marginLeft: "auto", fontSize: 9, background: "#6948c9", color: "white", borderRadius: 10, padding: "3px 7px" }}>4</span>}
            </button>
          ))}
        </nav>

        <div className="nav-bottom">
          <div className="help-card">
            <Sparkles size={17} color="#b49cff" />
            <strong>Нужна помощь?</strong>
            <p>Узнайте, как BizPilot AI может упростить работу вашего бизнеса.</p>
            <span className="help-link">Центр поддержки <ArrowUpRight size={11} /></span>
          </div>
          <div className="profile">
            <div className="avatar">БП</div>
            <div>
              <div className="profile-name">Мой бизнес</div>
              <div className="profile-email">Бесплатный тариф</div>
            </div>
            <MoreHorizontal size={17} color="#8290a5" style={{ marginLeft: "auto" }} />
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="icon-btn mobile-menu-btn" onClick={() => setMobileOpen(true)}><Menu size={18} /></button>
            <div className="crumb">Рабочее пространство / <span style={{ color: "#e5e8f0" }}>{active}</span></div>
          </div>
          <div className="top-actions">
            <div className="search-box"><Search size={14} /><input placeholder="Поиск..." /></div>
            <button className="icon-btn" aria-label="Уведомления"><Bell size={16} /></button>
            <div className="avatar">БП</div>
          </div>
        </header>

        <div className="content">
          <div className="welcome">
            <div>
              <div className="eyebrow">BIZPILOT AI / ПАНЕЛЬ УПРАВЛЕНИЯ</div>
              <h1>{title}</h1>
              <div className="muted">{subtitle}</div>
            </div>
            <button className="primary-btn" onClick={() => setActive("AI-помощник")}>
              <Plus size={15} /> Новый запрос
            </button>
          </div>

          {active === "Главная" && <>
            <section className="stats">
              {[
                { label: "Всего обращений", value: "128", change: "+12,5%", icon: MessageSquare },
                { label: "Новых клиентов", value: "36", change: "+8,2%", icon: Users },
                { label: "Ответов AI", value: "94", change: "+18,4%", icon: Bot },
                { label: "Время сэкономлено", value: "12 ч", change: "За неделю", icon: Clock },
              ].map((stat, i) => (
                <div className="stat-card" key={stat.label}>
                  <div className="stat-top"><span>{stat.label}</span><div className="stat-icon"><stat.icon size={16} /></div></div>
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-foot"><TrendingUp size={12} className="positive" /><span className="positive">{stat.change}</span><span>за период</span></div>
                </div>
              ))}
            </section>

            <section className="dashboard-grid">
              <div className="panel">
                <div className="panel-heading">
                  <h2>Последние обращения</h2>
                  <button onClick={() => setActive("Обращения")} style={{ background: "none", border: 0, color: "#b49aff", fontSize: 10 }}>Все обращения <ChevronRight size={12} /></button>
                </div>
                <div className="request-list">
                  {requests.map((r, i) => (
                    <div className="request" key={r.name}>
                      <div className={`avatar ${i === 1 ? "color-blue" : i === 2 ? "color-orange" : i === 3 ? "color-green" : ""}`}>{r.initials}</div>
                      <div className="request-info">
                        <div className="request-name">{r.name}</div>
                        <div className="request-message">{r.message}</div>
                        <div className="request-time">{r.time}</div>
                      </div>
                      <span className={`request-status ${r.status === "Завершена" ? "done" : r.status === "В работе" ? "progress" : ""}`}>{r.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-heading"><h2>Быстрые действия</h2><span>Инструменты</span></div>
                <div className="quick-list">
                  <button className="quick-action" onClick={() => setActive("AI-помощник")}>
                    <div className="quick-icon"><Bot size={17} /></div>
                    <div><strong>Открыть AI-помощника</strong><small>Задать вопрос искусственному интеллекту</small></div>
                    <ChevronRight size={15} />
                  </button>
                  <button className="quick-action" onClick={() => setActive("Клиенты")}>
                    <div className="quick-icon"><Users size={17} /></div>
                    <div><strong>Мои клиенты</strong><small>Просмотр клиентской базы</small></div>
                    <ChevronRight size={15} />
                  </button>
                  <button className="quick-action" onClick={() => setActive("Обращения")}>
                    <div className="quick-icon"><MessageSquare size={17} /></div>
                    <div><strong>Обращения</strong><small>Управление запросами клиентов</small></div>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel">
                <div className="panel-heading"><h2>Активность</h2><span>Последние события</span></div>
                {[
                  ["Получено новое обращение от Анны Смирновой", "2 минуты назад"],
                  ["AI-помощник обработал запрос клиента", "18 минут назад"],
                  ["Добавлен новый клиент", "42 минуты назад"],
                ].map(item => <div className="activity-line" key={item[0]}><div className="activity-dot" /><div className="activity-text">{item[0]}<span>{item[1]}</span></div></div>)}
              </div>
              <div className="assistant-box">
                <div className="assistant-top">
                  <div className="assistant-symbol"><Sparkles size={19} color="white" /></div>
                  <div><strong>Ваш AI-помощник</strong><small>Демонстрационный режим</small></div>
                </div>
                <div style={{ color: "#c5bddf", fontSize: 11, lineHeight: 1.7 }}>Попробуйте задать вопрос. Здесь будет работать интеллектуальный помощник вашего бизнеса.</div>
                <button className="primary-btn" style={{ marginTop: 16 }} onClick={() => setActive("AI-помощник")}>Начать общение <ArrowUpRight size={14} /></button>
              </div>
            </section>
          </>}

          {active === "AI-помощник" && (
            <div className="panel">
              <div className="assistant-top">
                <div className="assistant-symbol"><Bot size={20} color="white" /></div>
                <div><strong>BizPilot AI</strong><small>Демонстрационный чат · AI API пока не подключён</small></div>
              </div>
              <div className="chat-messages">
                {messages.map((m, i) => <div key={i} className={`chat-message ${m.role}`}>{m.text}</div>)}
              </div>
              <div className="chat-input">
                <input value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} placeholder="Напишите сообщение..." />
                <button className="send-btn" onClick={sendMessage}><Send size={15} /></button>
              </div>
              <div className="notice">Это демонстрационный интерфейс. Настоящие ответы AI подключим на следующем этапе.</div>
            </div>
          )}

          {active === "Клиенты" && (
            <div className="panel">
              <div className="panel-heading"><h2>Клиентская база</h2><span>Демонстрационные данные</span></div>
              {requests.map(r => <div className="request" key={r.name}><div className="avatar">{r.initials}</div><div className="request-info"><div className="request-name">{r.name}</div><div className="request-message">{r.message}</div></div><ChevronRight size={15} color="#8792a8" /></div>)}
            </div>
          )}

          {active === "Обращения" && (
            <div className="panel">
              <div className="panel-heading"><h2>Все обращения</h2><span>4 демонстрационных обращения</span></div>
              {requests.map(r => <div className="request" key={r.name}><div className="avatar">{r.initials}</div><div className="request-info"><div className="request-name">{r.name}</div><div className="request-message">{r.message}</div><div className="request-time">{r.time}</div></div><span className="request-status">{r.status}</span></div>)}
            </div>
          )}

          {active === "Настройки" && (
            <div className="panel">
              <div className="panel-heading"><h2>Настройки компании</h2><span>Демонстрационный профиль</span></div>
              <div className="empty-section">
                <div>
                  <div className="quick-icon"><Settings size={25} /></div>
                  <h2>Настройки рабочего пространства</h2>
                  <p>Здесь появятся настройки компании, информация для AI-помощника, профиль пользователя и управление подпиской.</p>
                  <span className="request-status">Будет реализовано следующим этапом</span>
                </div>
              </div>
            </div>
          )}

          <div style={{ textAlign: "center", color: "#58637a", fontSize: 10, marginTop: 28 }}>
            BizPilot AI © 2027 · Интеллектуальные инструменты для вашего бизнеса
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
