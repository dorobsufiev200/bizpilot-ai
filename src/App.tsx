import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

type Profile = {
  id: string;
  owner_name: string;
  business_name: string;
  business_type: string;
  country: string;
  city: string;
  district: string;
  phone: string;
  currency?: string | null;
  slug: string;
};
type Member = { id: string; name: string; role: string | null; specialization: string | null; phone: string | null; is_active: boolean };
type Service = { id: string; name: string; description: string | null; duration_minutes: number; price: number | null };
type Schedule = { id: string; staff_id: string; day_of_week: number; start_time: string; end_time: string; is_day_off: boolean };
type Lead = { id: string; name: string; phone: string | null; message: string | null; status: string | null; created_at: string };

const emptyProfile = {
  owner_name: "",
  business_name: "",
  business_type: "",
  country: "",
  city: "",
  district: "",
  phone: "",
  currency: "RUB",
};
const days = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
const currencies = [
  { code: "RUB", symbol: "₽" },
  { code: "TJS", symbol: "сом." },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "KZT", symbol: "₸" },
  { code: "UZS", symbol: "so'm" },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box} body{margin:0;background:#f5f7fb;color:#19243a;font-family:'DM Sans',sans-serif} button,input,select,textarea{font:inherit} button{cursor:pointer}
.auth-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,#f7f9ff,#eaf1ff)}.auth-card{width:100%;max-width:510px;background:white;padding:35px;border-radius:25px;box-shadow:0 20px 70px #253c6415}
.brand{font-family:Manrope,sans-serif;font-size:25px;font-weight:800;letter-spacing:-1px;color:#1c3769}.brand span{color:#6488d9}h1,h2,h3{font-family:Manrope,sans-serif;letter-spacing:-.6px}.muted{color:#8993a5}
.field{display:flex;flex-direction:column;gap:7px;margin:13px 0}.field label{font-size:13px;font-weight:600;color:#596579}.field input,.field select,.field textarea{width:100%;border:1px solid #e3e8f0;background:#fbfcfe;border-radius:11px;padding:12px 13px;outline:none;color:#19243a}.field input:focus,.field select:focus,.field textarea:focus{border-color:#7797e5}
.primary{border:0;background:#315eb8;color:white;border-radius:11px;padding:12px 18px;font-weight:700}.primary:hover{background:#244c9d}.primary:disabled{opacity:.6;cursor:not-allowed}.secondary{border:1px solid #dfe6f2;background:#fff;color:#315eb8;border-radius:11px;padding:11px 15px;font-weight:600}.danger{border:1px solid #f1d8dc;background:#fff7f8;color:#bd4352;border-radius:10px;padding:8px 11px}.full{width:100%;margin-top:12px}.link{border:0;background:none;color:#315eb8;font-weight:700;padding:10px}.error{color:#c43d50;background:#fff0f1;padding:12px;border-radius:10px;font-size:13px;margin:12px 0}.success{color:#24794c;background:#eaf8f0;padding:12px;border-radius:10px;font-size:13px;margin:12px 0}
.app{min-height:100vh;display:flex}.sidebar{width:245px;background:#fff;border-right:1px solid #edf0f5;padding:27px 17px;display:flex;flex-direction:column;flex-shrink:0}.sidebar .brand{padding:0 12px 32px}.nav-label{font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#a1aabc;padding:0 12px;margin:12px 0}.nav-btn{width:100%;border:0;background:transparent;color:#657187;text-align:left;padding:13px;border-radius:11px;margin:3px 0;font-weight:600}.nav-btn.active{background:#edf3ff;color:#315eb8}.sidebar-bottom{margin-top:auto}.main{flex:1;min-width:0;padding:29px 36px;max-width:1500px}.topbar{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:26px}.topbar small{color:#929bad}.avatar{width:42px;height:42px;border-radius:50%;background:#e8efff;color:#315eb8;display:grid;place-items:center;font-weight:800}
.welcome{border-radius:23px;padding:32px;color:white;background:linear-gradient(115deg,#203e78,#527bc1);position:relative;overflow:hidden;margin-bottom:22px}.welcome h1{font-size:29px;margin:10px 0}.welcome p{color:#e0e9fb;margin:6px 0}.welcome .date{font-size:13px;color:#d0def5}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin:18px 0}.stat,.panel,.item-card{background:#fff;border:1px solid #edf0f5;border-radius:17px;padding:20px}.stat-label{color:#8993a5;font-size:13px}.stat-number{font:800 29px Manrope;margin-top:10px}.panel{margin-top:17px}.panel h2{font-size:19px;margin:0 0 15px}.empty{padding:32px 12px;text-align:center;color:#8b95a7}.item-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.item-card h3{margin:0 0 7px;font-size:16px}.item-card p{color:#7d899d;font-size:13px;margin:6px 0}.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.lead{padding:15px 0;border-bottom:1px solid #edf0f5}.lead:last-child{border:0}.lead strong{display:block;margin-bottom:5px}.lead small{color:#8b95a7}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}.form-grid .field{min-width:0}.chat-placeholder{background:linear-gradient(135deg,#f1f5ff,#fff);border:1px solid #e7edf8;border-radius:17px;padding:26px}.badge{display:inline-block;background:#edf3ff;color:#315eb8;border-radius:20px;padding:5px 10px;font-size:11px;font-weight:700}.mobile-nav{display:none}
.splash{min-height:100vh;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:28px;background:linear-gradient(125deg,#dce9ff 0%,#edf4ff 45%,#f8f5ef 100%);isolation:isolate}.splash:before,.splash:after{content:'';position:absolute;border-radius:50%;filter:blur(2px);z-index:-1;animation:floatGlow 12s ease-in-out infinite alternate}.splash:before{width:58vw;height:58vw;min-width:360px;min-height:360px;right:-12%;top:-22%;background:radial-gradient(circle,#9ebcf2a8 0%,#c9daf355 48%,transparent 72%)}.splash:after{width:50vw;height:50vw;min-width:320px;min-height:320px;left:-15%;bottom:-25%;background:radial-gradient(circle,#f1d9b7a0 0%,#f5e9d455 50%,transparent 72%);animation-delay:-5s}.splash-card{width:min(900px,100%);text-align:center;padding:clamp(28px,6vw,68px);border:1px solid #ffffffb8;border-radius:34px;background:#ffffffa8;box-shadow:0 30px 100px #36517b18;backdrop-filter:blur(18px);animation:splashIn 1s cubic-bezier(.2,.8,.2,1) both}.splash-brand{font:800 21px Manrope;color:#1c3769;letter-spacing:-.8px}.splash-brand span{color:#6488d9}.splash-kicker{margin:38px 0 12px;color:#6380ad;text-transform:uppercase;letter-spacing:3px;font-size:11px;font-weight:700}.splash h1{font-size:clamp(34px,6vw,62px);line-height:1.08;letter-spacing:-2px;margin:0;color:#1c2d4c}.splash h1 em{font-style:normal;color:#4772b8}.splash-business{font:600 clamp(17px,2.4vw,23px) Manrope;color:#52637d;margin:19px 0 8px}.splash-location{color:#7d8ba1;font-size:14px}.splash-date{margin-top:32px;color:#78869b;font-size:13px;text-transform:capitalize}.splash-button{margin-top:32px;border:0;border-radius:14px;padding:15px 27px;background:#315eb8;color:#fff;font-weight:700;box-shadow:0 10px 25px #315eb83a;transition:transform .2s,box-shadow .2s}.splash-button:hover{transform:translateY(-2px);box-shadow:0 14px 30px #315eb84a}.splash-note{font-size:12px;color:#9aa5b5;margin-top:18px}@keyframes splashIn{from{opacity:0;transform:translateY(22px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes floatGlow{from{transform:translate3d(-2%,0,0) scale(.96)}to{transform:translate3d(3%,4%,0) scale(1.08)}}
@media(max-width:850px){.sidebar{display:none}.main{padding:20px 15px 90px}.grid{grid-template-columns:1fr 1fr}.item-grid{grid-template-columns:1fr}.welcome{padding:24px}.welcome h1{font-size:24px}.auth-card{padding:24px}.mobile-nav{display:flex;position:fixed;bottom:0;left:0;right:0;background:white;border-top:1px solid #edf0f5;padding:6px;justify-content:space-around;z-index:5;overflow-x:auto}.mobile-nav button{font-size:10px;padding:9px 5px;text-align:center;white-space:nowrap;width:auto}.splash-card{border-radius:25px;padding:35px 22px}.splash-kicker{margin-top:28px}}
@media(max-width:450px){.grid{grid-template-columns:1fr}.form-grid{grid-template-columns:1fr}}
`;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [section, setSection] = useState("home");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formProfile, setFormProfile] = useState(emptyProfile);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(new Date());
  const [showWelcome, setShowWelcome] = useState(true);

  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberSpecialization, setMemberSpecialization] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [memberServiceIds, setMemberServiceIds] = useState<string[]>([]);
  const [serviceName, setServiceName] = useState("");
  const [serviceDescription, setServiceDescription] = useState("");
  const [servicePrice, setServicePrice] = useState("");
  const [serviceDuration, setServiceDuration] = useState("60");
  const [scheduleStaff, setScheduleStaff] = useState("");
  const [scheduleDay, setScheduleDay] = useState("1");
  const [scheduleStart, setScheduleStart] = useState("09:00");
  const [scheduleEnd, setScheduleEnd] = useState("18:00");
  const [scheduleDayOff, setScheduleDayOff] = useState(false);

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    const timer = window.setInterval(() => setNow(new Date()), 60000);

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        setUser(data.session.user);
        loadAccount(data.session.user);
      } else setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setUser(session.user);
        setShowWelcome(true);
        window.setTimeout(() => {
          if (active) loadAccount(session.user);
        }, 0);
      } else {
        setUser(null);
        setProfile(null);
        setMembers([]);
        setServices([]);
        setSchedules([]);
        setLeads([]);
        setShowWelcome(true);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      window.clearInterval(timer);
      listener.subscription.unsubscribe();
      style.remove();
    };
  }, []);

  async function loadAccount(currentUser: User) {
    setLoading(true);
    setError("");
    setNotice("");

    const { data, error: profileError } = await supabase
      .from("business_profiles")
      .select("*")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (profileError) {
      setError("Ошибка профиля: " + profileError.message);
      setLoading(false);
      return;
    }

    let currentProfile = data;

    if (!currentProfile) {
      const metadata = currentUser.user_metadata || {};
      const restored = {
        ...emptyProfile,
        owner_name: metadata.owner_name || "",
        business_name: metadata.business_name || "",
        business_type: metadata.business_type || "",
        country: metadata.country || "",
        city: metadata.city || "",
        district: metadata.district || "",
        phone: metadata.phone || "",
        currency: metadata.currency || "RUB",
      };

      if (restored.owner_name && restored.business_name) {
        const { data: saved, error: saveError } = await supabase
          .from("business_profiles")
          .upsert({ ...restored, user_id: currentUser.id }, { onConflict: "user_id" })
          .select()
          .single();

        if (saveError) {
          setError("Не удалось создать профиль: " + saveError.message);
          setLoading(false);
          return;
        }
        currentProfile = saved;
      }
    }

    if (!currentProfile) {
      setError("Профиль бизнеса не найден. Обратись к поддержке.");
      setLoading(false);
      return;
    }

    setProfile(currentProfile);

    const teamResult = await supabase
      .from("team_members")
      .select("*")
      .eq("business_id", currentProfile.id)
      .order("created_at");

    if (teamResult.error) {
      setError("Ошибка загрузки команды: " + teamResult.error.message);
    }
    const loadedMembers: Member[] = teamResult.data || [];
    setMembers(loadedMembers);

    const memberIds = loadedMembers.map((m) => m.id);

    const [serviceResult, scheduleResult, leadResult] = await Promise.all([
      supabase.from("services").select("*").eq("business_id", currentProfile.id).order("created_at"),
      memberIds.length
        ? supabase.from("staff_schedule").select("*").in("staff_id", memberIds)
        : Promise.resolve({ data: [] as Schedule[], error: null }),
      supabase.from("leads").select("*").eq("user_id", currentUser.id).order("created_at", { ascending: false }),
    ]);

    if (serviceResult.error) setError("Ошибка загрузки услуг: " + serviceResult.error.message);
    else setServices(serviceResult.data || []);

    if (scheduleResult.error) setError("Ошибка загрузки расписания: " + scheduleResult.error.message);
    else setSchedules(scheduleResult.data || []);

    if (leadResult.error) setError("Ошибка загрузки обращений: " + leadResult.error.message);
    else setLeads(leadResult.data || []);

    setLoading(false);
  }

  async function handleAuth(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    if (isRegister) {
      if (
        !formProfile.owner_name ||
        !formProfile.business_name ||
        !formProfile.country ||
        !formProfile.city ||
        !formProfile.phone
      ) {
        setError("Заполни имя, бизнес, страну, город и телефон.");
        setBusy(false);
        return;
      }

      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { ...formProfile } },
      });

      if (authError) {
        setError(authError.message);
      } else if (data.session?.user) {
        const { error: saveError } = await supabase
          .from("business_profiles")
          .upsert({ ...formProfile, user_id: data.session.user.id }, { onConflict: "user_id" });

        if (saveError) setError("Аккаунт создан, ошибка профиля: " + saveError.message);
        else setNotice("Регистрация завершена!");
      } else {
        setNotice("Проверь почту и подтверди регистрацию. Затем войди в аккаунт.");
        setIsRegister(false);
      }
    } else {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) setError(authError.message);
    }

    setBusy(false);
  }

  async function addMember(event: FormEvent) {
    event.preventDefault();
    if (!profile || !memberName.trim()) return;
    setBusy(true);
    setError("");

    const { data, error: insertError } = await supabase
      .from("team_members")
      .insert({
        business_id: profile.id,
        name: memberName.trim(),
        role: memberRole,
        specialization: memberSpecialization,
        phone: memberPhone,
      })
      .select()
      .single();

    if (insertError) {
      setError("Не удалось добавить сотрудника: " + insertError.message);
    } else {
      if (memberServiceIds.length) {
        const rows = memberServiceIds.map((serviceId) => ({ staff_id: data.id, service_id: serviceId }));
        const { error: relationError } = await supabase.from("staff_services").insert(rows);
        if (relationError) setError("Сотрудник добавлен, но услуги не назначены: " + relationError.message);
      }
      setMembers([...members, data]);
      setMemberName("");
      setMemberRole("");
      setMemberSpecialization("");
      setMemberPhone("");
      setMemberServiceIds([]);
    }

    setBusy(false);
  }

  async function deleteMember(member: Member) {
    if (!window.confirm(`Удалить сотрудника ${member.name}?`)) return;
    const { error: deleteError } = await supabase.from("team_members").delete().eq("id", member.id);
    if (deleteError) setError(deleteError.message);
    else {
      setMembers(members.filter((item) => item.id !== member.id));
      setSchedules(schedules.filter((item) => item.staff_id !== member.id));
    }
  }

  async function addService(event: FormEvent) {
    event.preventDefault();
    if (!profile || !serviceName.trim()) return;
    setBusy(true);
    setError("");

    const { data, error: insertError } = await supabase
      .from("services")
      .insert({
        business_id: profile.id,
        name: serviceName.trim(),
        description: serviceDescription,
        price: servicePrice ? Number(servicePrice) : null,
        duration_minutes: Number(serviceDuration) || 60,
      })
      .select()
      .single();

    if (insertError) {
      setError("Не удалось добавить услугу: " + insertError.message);
    } else {
      setServices([...services, data]);
      setServiceName("");
      setServiceDescription("");
      setServicePrice("");
      setServiceDuration("60");
    }

    setBusy(false);
  }

  async function deleteService(service: Service) {
    if (!window.confirm(`Удалить услугу «${service.name}»?`)) return;
    const { error: deleteError } = await supabase.from("services").delete().eq("id", service.id);
    if (deleteError) setError(deleteError.message);
    else setServices(services.filter((item) => item.id !== service.id));
  }

  async function addSchedule(event: FormEvent) {
    event.preventDefault();
    if (!scheduleStaff) {
      setError("Сначала выбери сотрудника.");
      return;
    }
    setBusy(true);
    setError("");

    const { data, error: insertError } = await supabase
      .from("staff_schedule")
      .insert({
        staff_id: scheduleStaff,
        day_of_week: Number(scheduleDay),
        start_time: scheduleStart,
        end_time: scheduleEnd,
        is_day_off: scheduleDayOff,
      })
      .select()
      .single();

    if (insertError) setError("Не удалось сохранить график: " + insertError.message);
    else setSchedules([...schedules, data]);

    setBusy(false);
  }

  async function deleteSchedule(item: Schedule) {
    const { error: deleteError } = await supabase.from("staff_schedule").delete().eq("id", item.id);
    if (deleteError) setError(deleteError.message);
    else setSchedules(schedules.filter((row) => row.id !== item.id));
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  const greeting = now.getHours() < 12 ? "Доброе утро" : now.getHours() < 18 ? "Добрый день" : "Добрый вечер";
  const dateText = now.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const currencySymbol =
    currencies.find((c) => c.code === (profile?.currency || "RUB"))?.symbol || "₽";

  const nav = [
    { id: "home", label: "Обзор", icon: "⌂" },
    { id: "team", label: "Команда", icon: "♙" },
    { id: "services", label: "Услуги", icon: "◇" },
    { id: "schedule", label: "Расписание", icon: "▦" },
    { id: "leads", label: "Обращения", icon: "▤" },
    { id: "assistant", label: "AI-администратор", icon: "✧" },
  ];

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: "#315eb8" }}>
        Загружаем BizPilot AI…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={handleAuth}>
          <div className="brand">
            BizPilot<span> AI</span>
          </div>
          <h1>{isRegister ? "Создайте аккаунт" : "С возвращением"}</h1>
          <p className="muted">
            {isRegister
              ? "Настройте AI-администратора для своего бизнеса."
              : "Войдите в рабочее пространство бизнеса."}
          </p>

          {isRegister && (
            <>
              <div className="field">
                <label>Ваше имя *</label>
                <input
                  required
                  value={formProfile.owner_name}
                  onChange={(e) => setFormProfile({ ...formProfile, owner_name: e.target.value })}
                  placeholder="Ваше имя"
                />
              </div>
              <div className="field">
                <label>Название бизнеса *</label>
                <input
                  required
                  value={formProfile.business_name}
                  onChange={(e) => setFormProfile({ ...formProfile, business_name: e.target.value })}
                  placeholder="Название компании"
                />
              </div>
              <div className="field">
                <label>Сфера деятельности</label>
                <select
                  value={formProfile.business_type}
                  onChange={(e) => setFormProfile({ ...formProfile, business_type: e.target.value })}
                >
                  <option value="">Выберите сферу</option>
                  <option>Салон красоты</option>
                  <option>Стоматология</option>
                  <option>Медицинский центр</option>
                  <option>Автосервис</option>
                  <option>Фитнес-клуб</option>
                  <option>Магазин</option>
                  <option>Другое</option>
                </select>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Страна *</label>
                  <input
                    required
                    value={formProfile.country}
                    onChange={(e) => setFormProfile({ ...formProfile, country: e.target.value })}
                    placeholder="Страна"
                  />
                </div>
                <div className="field">
                  <label>Город *</label>
                  <input
                    required
                    value={formProfile.city}
                    onChange={(e) => setFormProfile({ ...formProfile, city: e.target.value })}
                    placeholder="Город"
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Район</label>
                  <input
                    value={formProfile.district}
                    onChange={(e) => setFormProfile({ ...formProfile, district: e.target.value })}
                    placeholder="Район, необязательно"
                  />
                </div>
                <div className="field">
                  <label>Валюта</label>
                  <select
                    value={formProfile.currency}
                    onChange={(e) => setFormProfile({ ...formProfile, currency: e.target.value })}
                  >
                    {currencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Телефон *</label>
                <input
                  required
                  value={formProfile.phone}
                  onChange={(e) => setFormProfile({ ...formProfile, phone: e.target.value })}
                  placeholder="+992..."
                />
              </div>
            </>
          )}

          <div className="field">
            <label>Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>
          <div className="field">
            <label>Пароль</label>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Не менее 6 символов"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {notice && <div className="success">{notice}</div>}

          <button className="primary full" disabled={busy}>
            {busy ? "Подождите…" : isRegister ? "Создать аккаунт" : "Войти"}
          </button>

          <div style={{ textAlign: "center", marginTop: 15 }}>
            <span className="muted">{isRegister ? "Уже есть аккаунт?" : "Впервые в BizPilot AI?"} </span>
            <button
              type="button"
              className="link"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setNotice("");
              }}
            >
              {isRegister ? "Войти" : "Регистрация"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand">
            BizPilot<span> AI</span>
          </div>
          <h2>Профиль бизнеса не найден</h2>
          <p className="muted">
            Выйди из аккаунта и войди снова. Если проблема останется, сообщи нам.
          </p>
          {error && <div className="error">{error}</div>}
          <button className="primary" onClick={logout}>
            Выйти
          </button>
        </div>
      </div>
    );
  }

  if (showWelcome) {
    return (
      <div className="splash">
        <div className="splash-card">
          <div className="splash-brand">
            BizPilot<span> AI</span>
          </div>
          <div className="splash-kicker">Ваше пространство для роста</div>
          <h1>
            {greeting},<br />
            <em>{profile.owner_name}</em>!
          </h1>
          <div className="splash-business">{profile.business_name}</div>
          <div className="splash-location">
            {[profile.city, profile.country].filter(Boolean).join(", ")}
          </div>
          <div className="splash-date">{dateText}</div>
          <button className="splash-button" onClick={() => setShowWelcome(false)}>
            Перейти в кабинет <span aria-hidden="true">→</span>
          </button>
          <div className="splash-note">BizPilot AI · Ваш бизнес под контролем</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          BizPilot<span> AI</span>
        </div>
        <div className="nav-label">Рабочее пространство</div>
        {nav.map((item) => (
          <button
            key={item.id}
            className={`nav-btn ${section === item.id ? "active" : ""}`}
            onClick={() => setSection(item.id)}
          >
            {item.icon}　{item.label}
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="nav-label">Аккаунт</div>
          <button className="nav-btn" onClick={logout}>
            ↪　Выйти
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <small>Рабочее пространство</small>
            <div style={{ fontWeight: 700, marginTop: 4 }}>{profile.business_name}</div>
          </div>
          <div className="avatar">{profile.owner_name.charAt(0).toUpperCase()}</div>
        </div>

        {error && <div className="error">{error}</div>}
        {notice && <div className="success">{notice}</div>}

        {section === "home" && (
          <>
            <section className="welcome">
              <div className="date">{dateText}</div>
              <h1>
                {greeting}, {profile.owner_name}!
              </h1>
              <p>
                {profile.business_name} {profile.city ? `· ${profile.city}` : ""}
              </p>
              <p>Ваше рабочее пространство BizPilot AI готово.</p>
            </section>

            <div className="grid">
              <div className="stat">
                <div className="stat-label">Сотрудники</div>
                <div className="stat-number">{members.length}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Услуги</div>
                <div className="stat-number">{services.length}</div>
              </div>
              <div className="stat">
                <div className="stat-label">Обращения</div>
                <div className="stat-number">{leads.length}</div>
              </div>
            </div>

            <section className="panel">
              <h2>Последние обращения</h2>
              {leads.length === 0 ? (
                <div className="empty">
                  Пока нет обращений. Здесь будут отображаться запросы клиентов.
                </div>
              ) : (
                leads.slice(0, 5).map((lead) => (
                  <div className="lead" key={lead.id}>
                    <strong>{lead.name}</strong>
                    <small>
                      {lead.phone || "Телефон не указан"} · {lead.status || "Без статуса"}
                    </small>
                    {lead.message && <p>{lead.message}</p>}
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {section === "team" && (
          <>
            <section className="panel">
              <h2>Добавить сотрудника</h2>
              <p className="muted">
                Добавляй врачей, мастеров, специалистов и других сотрудников.
              </p>
              <form onSubmit={addMember}>
                <div className="form-grid">
                  <div className="field">
                    <label>Имя сотрудника *</label>
                    <input
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="Имя и фамилия"
                    />
                  </div>
                  <div className="field">
                    <label>Должность</label>
                    <input
                      value={memberRole}
                      onChange={(e) => setMemberRole(e.target.value)}
                      placeholder="Врач, мастер, тренер…"
                    />
                  </div>
                  <div className="field">
                    <label>Специализация</label>
                    <input
                      value={memberSpecialization}
                      onChange={(e) => setMemberSpecialization(e.target.value)}
                      placeholder="Направление работы"
                    />
                  </div>
                  <div className="field">
                    <label>Телефон</label>
                    <input
                      value={memberPhone}
                      onChange={(e) => setMemberPhone(e.target.value)}
                      placeholder="Контактный номер"
                    />
                  </div>
                </div>

                {services.length > 0 && (
                  <>
                    <div style={{ fontSize: 13, fontWeight: 700, margin: "15px 0 8px" }}>
                      Услуги сотрудника
                    </div>
                    {services.map((service) => (
                      <label
                        key={service.id}
                        style={{ display: "flex", gap: 9, padding: "7px 0", fontSize: 13 }}
                      >
                        <input
                          type="checkbox"
                          checked={memberServiceIds.includes(service.id)}
                          onChange={(e) =>
                            setMemberServiceIds((old) =>
                              e.target.checked
                                ? [...old, service.id]
                                : old.filter((id) => id !== service.id)
                            )
                          }
                        />
                        {service.name}
                      </label>
                    ))}
                  </>
                )}

                <button className="primary" disabled={busy}>
                  {busy ? "Сохраняем…" : "Добавить сотрудника"}
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Моя команда · {members.length}</h2>
              {members.length === 0 ? (
                <div className="empty">Пока нет сотрудников. Добавь первого специалиста выше.</div>
              ) : (
                <div className="item-grid">
                  {members.map((member) => (
                    <div className="item-card" key={member.id}>
                      <h3>{member.name}</h3>
                      <span className="badge">{member.role || "Сотрудник"}</span>
                      <p>{member.specialization || "Специализация не указана"}</p>
                      <p>{member.phone || "Телефон не указан"}</p>
                      <div className="actions">
                        <button className="danger" onClick={() => deleteMember(member)}>
                          Удалить
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {section === "services" && (
          <>
            <section className="panel">
              <h2>Добавить услугу</h2>
              <form onSubmit={addService}>
                <div className="form-grid">
                  <div className="field">
                    <label>Название услуги *</label>
                    <input
                      required
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="Например, консультация"
                    />
                  </div>
                  <div className="field">
                    <label>Стоимость</label>
                    <input
                      type="number"
                      min="0"
                      value={servicePrice}
                      onChange={(e) => setServicePrice(e.target.value)}
                      placeholder="Цена"
                    />
                  </div>
                  <div className="field">
                    <label>Длительность в минутах</label>
                    <input
                      type="number"
                      min="1"
                      value={serviceDuration}
                      onChange={(e) => setServiceDuration(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Описание</label>
                    <input
                      value={serviceDescription}
                      onChange={(e) => setServiceDescription(e.target.value)}
                      placeholder="Краткое описание"
                    />
                  </div>
                </div>
                <button className="primary" disabled={busy}>
                  {busy ? "Сохраняем…" : "Добавить услугу"}
                </button>
              </form>
            </section>

            <section className="panel">
              <h2>Услуги бизнеса · {services.length}</h2>
              {services.length === 0 ? (
                <div className="empty">Пока нет услуг. Добавь первую услугу выше.</div>
              ) : (
                <div className="item-grid">
                  {services.map((service) => (
                    <div className="item-card" key={service.id}>
                      <h3>{service.name}</h3>
                      <p>{service.description || "Описание не добавлено"}</p>
                      <p>Длительность: {service.duration_minutes} мин.</p>
                      <strong>
                        {service.price === null
                          ? "Цена не указана"
                          : `${service.price} ${currencySymbol}`}
                      </strong>
                      <div className="actions">
                        <button className="danger" onClick={() => deleteService(service)}>
                          Удалить
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {section === "schedule" && (
          <>
            <section className="panel">
              <h2>Рабочее расписание</h2>
              <p className="muted">
                Добавляй рабочие часы или выходные для каждого специалиста.
              </p>
              {members.length === 0 ? (
                <div className="empty">Сначала добавь сотрудников в разделе «Команда».</div>
              ) : (
                <form onSubmit={addSchedule}>
                  <div className="field">
                    <label>Сотрудник</label>
                    <select
                      required
                      value={scheduleStaff}
                      onChange={(e) => setScheduleStaff(e.target.value)}
                    >
                      <option value="">Выбери сотрудника</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>День недели</label>
                    <select value={scheduleDay} onChange={(e) => setScheduleDay(e.target.value)}>
                      {days.map((day, index) => (
                        <option key={index} value={index}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label style={{ display: "flex", gap: 9, margin: "14px 0", fontSize: 14 }}>
                    <input
                      type="checkbox"
                      checked={scheduleDayOff}
                      onChange={(e) => setScheduleDayOff(e.target.checked)}
                    />
                    Выходной день
                  </label>
                  {!scheduleDayOff && (
                    <div className="form-grid">
                      <div className="field">
                        <label>Начало работы</label>
                        <input
                          type="time"
                          value={scheduleStart}
                          onChange={(e) => setScheduleStart(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Конец работы</label>
                        <input
                          type="time"
                          value={scheduleEnd}
                          onChange={(e) => setScheduleEnd(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  )}
                  <button className="primary" disabled={busy}>
                    {busy ? "Сохраняем…" : "Сохранить график"}
                  </button>
                </form>
              )}
            </section>

            <section className="panel">
              <h2>Расписание сотрудников</h2>
              {schedules.length === 0 ? (
                <div className="empty">Расписание пока не настроено.</div>
              ) : (
                members.map((member) => {
                  const rows = schedules
                    .filter((item) => item.staff_id === member.id)
                    .sort((a, b) => a.day_of_week - b.day_of_week);
                  if (!rows.length) return null;
                  return (
                    <div key={member.id} className="lead">
                      <strong>{member.name}</strong>
                      {rows.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            padding: "7px 0",
                          }}
                        >
                          <span style={{ fontSize: 13 }}>
                            {days[item.day_of_week]} ·{" "}
                            {item.is_day_off
                              ? "Выходной"
                              : `${item.start_time.slice(0, 5)}–${item.end_time.slice(0, 5)}`}
                          </span>
                          <button className="danger" onClick={() => deleteSchedule(item)}>
                            Удалить
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })
              )}
            </section>
          </>
        )}

        {section === "leads" && (
          <section className="panel">
            <h2>Обращения клиентов</h2>
            <p className="muted">
              Здесь будут собираться обращения, поступившие вашему AI-администратору.
            </p>
            {leads.length === 0 ? (
              <div className="empty">Обращений пока нет.</div>
            ) : (
              leads.map((lead) => (
                <div className="lead" key={lead.id}>
                  <strong>{lead.name}</strong>
                  <small>
                    {lead.phone || "Телефон не указан"} · {lead.status || "Без статуса"}
                  </small>
                  {lead.message && <p>{lead.message}</p>}
                  <small>{new Date(lead.created_at).toLocaleString("ru-RU")}</small>
                </div>
              ))
            )}
          </section>
        )}

        {section === "assistant" && (
          <section className="panel">
            <h2>AI-администратор</h2>
            <div className="chat-placeholder">
              <div style={{ fontSize: 34, color: "#527bc1" }}>✧</div>
              <h2 style={{ marginTop: 12 }}>Ваш цифровой администратор</h2>
              <p className="muted">
                Здесь будет настраиваться AI-администратор, который сможет отвечать на вопросы
                клиентов, рассказывать об услугах и принимать заявки.
              </p>
              <p className="muted">
                Подключение настоящего AI, проверку свободного времени и автоматическую запись
                сделаем следующим этапом.
              </p>
            </div>
          </section>
        )}
      </main>

      <nav className="mobile-nav">
        {nav.map((item) => (
          <button
            key={item.id}
            className="nav-btn"
            style={{ color: section === item.id ? "#315eb8" : "#657187" }}
            onClick={() => setSection(item.id)}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
