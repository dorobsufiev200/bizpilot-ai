import { useState } from "react";
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Settings,
  Bell,
  Sparkles,
  Send,
  Menu,
  X,
  CalendarDays,
  TrendingUp,
  Clock,
  Plus,
  Search,
  Bot
} from "lucide-react";

type Section = "Главная" | "AI-помощник" | "Клиенты" | "Обращения" | "Настройки";

const navigation = [
  { name: "Главная" as Section, icon: LayoutDashboard },
  { name: "AI-помощник" as Section, icon: MessageSquare },
  { name: "Клиенты" as Section, icon: Users },
  { name: "Обращения" as Section, icon: Bell },
  { name: "Настройки" as Section, icon: Settings }
];

function App() {
  const [section, setSection] = useState<Section>("Главная");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Здравствуйте! Я BizPilot AI. Чем могу помочь вашему бизнесу сегодня?"
    }
  ]);

  function sendMessage() {
    if (!message.trim()) return;

    setMessages([
      ...messages,
      { role: "user", text: message }
    ]);
    setMessage("");
  }

  return (
    <div className="app">
      <style>{`
        * { box-sizing: border-box; }
        body { background: #080b14; color: #f1f3fa; }
        .app { min-height: 100vh; display: flex; font-family: Arial, sans-serif; }
        .sidebar { width: 250px; background: #0d1120; border-right: 1px solid #20263a; padding: 28px 18px; display: flex; flex-direction: column; flex-shrink: 0; }
        .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 42px; }
        .brand-icon { width: 40px; height: 40px; background: linear-gradient(135deg,#8065ed,#4e9cf5); border-radius: 12px; display: grid; place-items: center; }
        .brand-name { font-size: 19px; font-weight: 800; }
        .brand-name span { color: #a68bff; }
        .nav-label { color: #707b98; font-size: 11px; letter-spacing: 1.5px; margin: 0 0 15px 10px; }
        .nav { display: flex; flex-direction: column; gap: 7px; }
        .nav button { background: transparent; color: #929bb3; border: 0; padding: 13px 14px; display: flex; align-items: center; gap: 13px; border-radius: 10px; text-align: left; font-size: 14px; }
        .nav button.active { background: #24203d; color: #b6a2ff; }
        .nav button:hover { background: #1b2032; color: white; }
        .sidebar-bottom { margin-top: auto; padding: 15px; background: #151a2a; border-radius: 12px; }
        .sidebar-bottom p { font-size: 12px; color: #929bb3; line-height: 1.5; }
        .main { flex: 1; min-width: 0; padding: 30px 38px; }
        .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 35px; }
        .topbar h2 { font-size: 14px; font-weight: 500; color: #929bb3; }
        .top-actions { display: flex; align-items: center; gap: 18px; }
        .icon-button { background: #151a2a; border: 1px solid #282e43; color: #c6cce0; border-radius: 10px; padding: 10px; }
        .avatar { width: 38px; height: 38px; border-radius: 50%; background: #7059c9; display: grid; place-items: center; font-weight: bold; }
        .welcome { margin-bottom: 30px; }
        .welcome h1 { font-size: 30px; margin: 0 0 9px; }
        .welcome p { color: #929bb3; margin: 0; font-size: 14px; }
        .accent { color: #a68bff; }
        .stats { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 16px; margin-bottom: 25px; }
        .card { background: #111728; border: 1px solid #252c42; border-radius: 15px; padding: 20px; }
        .stat-top { display: flex; justify-content: space-between; color: #929bb3; font-size: 13px; }
        .stat-number { font-size: 28px; font-weight: 750; margin: 17px 0 8px; }
        .stat-change { color: #5bd6a1; font-size: 12px; }
        .content-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 18px; }
        .card-title { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .card-title h3 { margin: 0; font-size: 16px; }
        .muted { color: #929bb3; font-size: 13px; }
        .activity { display: flex; align-items: center; gap: 13px; padding: 14px 0; border-bottom: 1px solid #252c42; }
        .activity:last-child { border: 0; }
        .activity-icon { width: 38px; height: 38px; border-radius: 11px; background: #25203e; color: #a68bff; display: grid; place-items: center; }
        .activity-info { flex: 1; }
        .activity-info strong { display: block; font-size: 13px; margin-bottom: 5px; }
        .activity-info span { font-size: 12px; color: #929bb3; }
        .status { font-size: 11px; color: #5bd6a1; background: #17352e; padding: 6px 9px; border-radius: 20px; }
        .primary-button { background: #8065ed; border: 0; border-radius: 10px; color: white; padding: 11px 15px; font-weight: 600; display: inline-flex; gap: 8px; align-items: center; }
        .primary-button:hover { background: #947cf5; }
        .page-heading { font-size: 27px; margin: 0 0 10px; }
        .page-description { color: #929bb3; margin: 0 0 25px; font-size: 14px; }
        .chat { height: 65vh; min-height: 390px; display: flex; flex-direction: column; }
        .chat-messages { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 13px; padding: 10px 0 20px; }
        .bubble { padding: 13px 16px; border-radius: 13px; max-width: 80%; font-size: 14px; line-height: 1.6; }
        .bubble.assistant { background: #20243a; align-self: flex-start; }
        .bubble.user { background: #6249c2; align-self: flex-end; }
        .chat-input { display: flex; gap: 10px; border-top: 1px solid #252c42; padding-top: 17px; }
        .chat-input input { flex: 1; min-width: 0; background: #0c1220; border: 1px solid #303750; border-radius: 10px; padding: 13px; color: white; outline: none; }
        .table-row { display: grid; grid-template-columns: 1.5fr 1fr 1fr; padding: 17px 0; border-bottom: 1px solid #252c42; font-size: 13px; gap: 10px; }
        .table-header { color: #929bb3; font-size: 12px; }
        .setting-row { display: flex; justify-content: space-between; align-items: center; padding: 18px 0; border-bottom: 1px solid #252c42; }
        .setting-row strong { font-size: 14px; }
        .setting-row p { color: #929bb3; font-size: 12px; margin: 5px 0 0; }
        .mobile-toggle { display: none; }
        @media(max-width:900px) { .stats { grid-template-columns: repeat(2,1fr); } .content-grid { grid-template-columns: 1fr; } .main { padding: 25px 20px; } }
        @media(max-width:600px) { .sidebar { position: fixed; z-index: 10; top: 0; bottom: 0; left: ${mobileMenu ? "0" : "-270px"}; transition: left .25s; } .mobile-toggle { display: inline-flex; } .main { padding: 20px 15px; width: 100%; } .welcome h1 { font-size: 24px; } .stats { gap: 10px; } .card { padding: 15px; } .stat-number { font-size: 23px; } .topbar { margin-bottom: 25px; } }
      `}</style>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Sparkles size={22} /></div>
          <div className="brand-name">BizPilot <span>AI</span></div>
        </div>

        <div className="nav-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="nav">
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={section === item.name ? "active" : ""}
                onClick={() => {
                  setSection(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Sparkles size={19} color="#a68bff" />
          <strong>BizPilot AI</strong>
          <p>Ваш интеллектуальный помощник для развития бизнеса.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="icon-button mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X size={19} /> : <Menu size={19} />}
            </button>
            <h2>Рабочее пространство / {section}</h2>
          </div>
          <div className="top-actions">
            <button className="icon-button"><Bell size={18} /></button>
            <div className="avatar">B</div>
          </div>
        </header>

        {section === "Главная" && (
          <>
            <div className="welcome">
              <h1>Добро пожаловать в <span className="accent">BizPilot AI</span></h1>
              <p>Управляйте клиентами и обращениями в одном месте.</p>
            </div>

            <div className="stats">
              {[
                { label: "Всего клиентов", value: "128", change: "+12% за месяц", icon: Users },
                { label: "Новые обращения", value: "24", change: "+8% за неделю", icon: MessageSquare },
                { label: "Записи", value: "56", change: "+15% за месяц", icon: CalendarDays },
                { label: "Активность", value: "86%", change: "+5% за неделю", icon: TrendingUp }
              ].map(stat => {
                const Icon = stat.icon;
                return (
                  <div className="card" key={stat.label}>
                    <div className="stat-top"><span>{stat.label}</span><Icon size={18} /></div>
                    <div className="stat-number">{stat.value}</div>
                    <div className="stat-change">{stat.change}</div>
                  </div>
                );
              })}
            </div>

            <div className="content-grid">
              <div className="card">
                <div className="card-title">
                  <h3>Последние обращения</h3>
                  <span className="muted">Демо-данные</span>
                </div>
                {[
                  ["Анна Смирнова", "Запись на маникюр", "Новое"],
                  ["Мария Иванова", "Вопрос о стоимости", "В работе"],
                  ["Елена Петрова", "Запись на окрашивание", "Новое"]
                ].map((item, index) => (
                  <div className="activity" key={index}>
                    <div className="activity-icon"><MessageSquare size={18} /></div>
                    <div className="activity-info">
                      <strong>{item[0]}</strong>
                      <span>{item[1]}</span>
                    </div>
                    <span className="status">{item[2]}</span>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="card-title"><h3>Быстрые действия</h3></div>
                <button className="primary-button" onClick={() => setSection("AI-помощник")}><Bot size={17} /> Открыть AI-чат</button>
                <div style={{ height: 15 }} />
                <button className="primary-button" onClick={() => setSection("Клиенты")}><Plus size={17} /> Перейти к клиентам</button>
                <div style={{ height: 20 }} />
                <p className="muted">Здесь вы сможете управлять обращениями и клиентами вашей компании.</p>
              </div>
            </div>
          </>
        )}

        {section === "AI-помощник" && (
          <>
            <h1 className="page-heading">AI-помощник</h1>
            <p className="page-description">Демонстрационный чат BizPilot AI</p>
            <div className="card chat">
              <div className="chat-messages">
                {messages.map((item, index) => (
                  <div key={index} className={`bubble ${item.role}`}>
                    {item.text}
                  </div>
                ))}
              </div>
              <div className="chat-input">
                <input
                  value={message}
                  onChange={event => setMessage(event.target.value)}
                  onKeyDown={event => event.key === "Enter" && sendMessage()}
                  placeholder="Напишите сообщение..."
                />
                <button className="primary-button" onClick={sendMessage}><Send size={17} /></button>
              </div>
            </div>
          </>
        )}

        {section === "Клиенты" && (
          <>
            <h1 className="page-heading">Клиенты</h1>
            <p className="page-description">Управление клиентской базой компании.</p>
            <div className="card">
              <div className="card-title">
                <h3>Все клиенты</h3>
                <button className="primary-button"><Plus size={17} /> Добавить</button>
              </div>
              <div className="table-row table-header"><span>Имя</span><span>Статус</span><span>Канал</span></div>
              {[
                ["Анна Смирнова", "Активный", "Telegram"],
                ["Мария Иванова", "Активный", "Сайт"],
                ["Елена Петрова", "Новый", "WhatsApp"],
                ["Ольга Соколова", "Активный", "Сайт"]
              ].map((client, index) => (
                <div className="table-row" key={index}>
                  <strong>{client[0]}</strong><span>{client[1]}</span><span>{client[2]}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {section === "Обращения" && (
          <>
            <h1 className="page-heading">Обращения</h1>
            <p className="page-description">История обращений клиентов.</p>
            <div className="card">
              {[
                ["Анна Смирнова", "Хочу записаться на маникюр", "Новое"],
                ["Мария Иванова", "Сколько стоит окрашивание?", "В работе"],
                ["Елена Петрова", "Есть свободное время завтра?", "Новое"]
              ].map((request, index) => (
                <div className="activity" key={index}>
                  <div className="activity-icon"><MessageSquare size={18} /></div>
                  <div className="activity-info"><strong>{request[0]}</strong><span>{request[1]}</span></div>
                  <span className="status">{request[2]}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {section === "Настройки" && (
          <>
            <h1 className="page-heading">Настройки</h1>
            <p className="page-description">Настройте BizPilot AI под вашу компанию.</p>
            <div className="card">
              {[
                ["Название компании", "Название вашего салона красоты"],
                ["Описание бизнеса", "Информация о ваших услугах"],
                ["График работы", "Рабочие дни и часы"],
                ["База знаний AI", "Информация, на основе которой отвечает помощник"]
              ].map(setting => (
                <div className="setting-row" key={setting[0]}>
                  <div><strong>{setting[0]}</strong><p>{setting[1]}</p></div>
                  <button className="icon-button"><Settings size={17} /></button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;

