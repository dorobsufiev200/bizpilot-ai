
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
  design_theme?: string;
  design_settings?: Record<string, unknown>;
};

type Member = {
  id: string;
  name: string;
  role: string | null;
  specialization: string | null;
  phone: string | null;
  is_active: boolean;
};

type Service = {
  id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number | null;
};

type Schedule = {
  id: string;
  staff_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_day_off: boolean;
};

type Lead = {
  id: string;
  name: string;
  phone: string | null;
  message: string | null;
  status: string | null;
  created_at: string;
};

type Theme = {
  id: string;
  name: string;
  description: string;
  colors: [string, string, string];
  style: string;
};

const emptyProfile = {
  owner_name: "",
  business_name: "",
  business_type: "",
  country: "",
  city: "",
  district: "",
  phone: "",
  currency: "EUR",
};

const days = [
  "Воскресенье",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

const currencies = [
  { code: "RUB", symbol: "₽" },
  { code: "TJS", symbol: "сом." },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "KZT", symbol: "₸" },
  { code: "UZS", symbol: "so'm" },
];

const themeGroups: Record<string, Theme[]> = {
  dental: [
    { id: "dental-1", name: "White Luxury", description: "Белый мрамор, золото и мягкое свечение", colors: ["#f8f6f1", "#c5a66c", "#253449"], style: "luxury" },
    { id: "dental-2", name: "Medical Premium", description: "Чистый медицинский стиль и плавные переходы", colors: ["#edf7f8", "#4b9ba2", "#193d50"], style: "medical" },
    { id: "dental-3", name: "Nordic Clinic", description: "Скандинавский минимализм", colors: ["#f1f3f0", "#9aa99b", "#38463e"], style: "nordic" },
    { id: "dental-4", name: "Diamond Smile", description: "Световые эффекты и сияющие детали", colors: ["#f4f7ff", "#83a8e8", "#263c66"], style: "diamond" },
    { id: "dental-5", name: "Modern Dental", description: "Технологичный современный дизайн", colors: ["#101e31", "#4c9bd4", "#e7f2ff"], style: "modern" },
  ],
  barber: [
    { id: "barber-1", name: "Gentleman", description: "Чёрный цвет и бронзовые детали", colors: ["#171717", "#b28a54", "#f0e5d2"], style: "gentleman" },
    { id: "barber-2", name: "Old Money", description: "Винтажная роскошь и благородные оттенки", colors: ["#25241f", "#9c865e", "#eee6d6"], style: "oldmoney" },
    { id: "barber-3", name: "Industrial", description: "Бетон, металл и контраст", colors: ["#292d31", "#a9a9a9", "#f2eee8"], style: "industrial" },
    { id: "barber-4", name: "Modern Barber", description: "Графитовый минимализм", colors: ["#171c24", "#527ca5", "#e8edf2"], style: "modern" },
    { id: "barber-5", name: "Royal Barber", description: "Тёмный бархат и золотые акценты", colors: ["#17121a", "#c5a05c", "#f3e8d2"], style: "royal" },
  ],
  beauty: [
    { id: "beauty-1", name: "Beige Luxury", description: "Бежевый, шампань и элегантная типографика", colors: ["#f4eee6", "#b69a79", "#463a32"], style: "beige" },
    { id: "beauty-2", name: "Rose Atelier", description: "Пудровые оттенки и мягкая анимация", colors: ["#f8e9eb", "#c78e9c", "#573c47"], style: "rose" },
    { id: "beauty-3", name: "Minimal Beauty", description: "Воздушный минимализм", colors: ["#f8f8f5", "#aaa99c", "#30332f"], style: "minimal" },
    { id: "beauty-4", name: "Glamour", description: "Глянцевый премиальный стиль", colors: ["#211a20", "#d0a6ae", "#f5e9ec"], style: "glamour" },
    { id: "beauty-5", name: "Botanical", description: "Природные оттенки и спокойная атмосфера", colors: ["#e9eee5", "#879c7b", "#354437"], style: "botanical" },
  ],
  spa: [
    { id: "spa-1", name: "Zen Luxury", description: "Тёмный зелёный и золото", colors: ["#17251e", "#b59a68", "#eee7d9"], style: "zen" },
    { id: "spa-2", name: "Oriental Spa", description: "Восточная эстетика и тёплые оттенки", colors: ["#30201d", "#c28b57", "#f0dfc7"], style: "oriental" },
    { id: "spa-3", name: "Nature Wellness", description: "Природная палитра и органические формы", colors: ["#e9eee5", "#839b7d", "#34483b"], style: "nature" },
    { id: "spa-4", name: "Pure Relax", description: "Светлый спокойный минимализм", colors: ["#f5f2ec", "#b7a99a", "#4c4943"], style: "relax" },
    { id: "spa-5", name: "Premium Retreat", description: "Атмосфера дорогого курорта", colors: ["#202a2b", "#b89a72", "#eee8dd"], style: "retreat" },
  ],
  auto: [
    { id: "auto-1", name: "Performance", description: "Графит и спортивные акценты", colors: ["#171c23", "#df5c42", "#f0f2f4"], style: "performance" },
    { id: "auto-2", name: "Racing", description: "Динамика и контраст", colors: ["#151515", "#e43b36", "#eeeeee"], style: "racing" },
    { id: "auto-3", name: "Black Garage", description: "Тёмный индустриальный стиль", colors: ["#17191b", "#a3a9ae", "#f1f1ef"], style: "garage" },
    { id: "auto-4", name: "Precision Auto", description: "Технологичный сине-графитовый стиль", colors: ["#172536", "#4d91c4", "#e8f0f7"], style: "precision" },
    { id: "auto-5", name: "Elite Motors", description: "Премиальный автомобильный дизайн", colors: ["#171a20", "#b49a6a", "#eee9df"], style: "elite" },
  ],
  medical: [
    { id: "medical-1", name: "Clinical White", description: "Чистый и строгий медицинский дизайн", colors: ["#f7fafb", "#4a9ca5", "#244452"], style: "clinical" },
    { id: "medical-2", name: "Health Premium", description: "Премиальная клиника", colors: ["#eaf2f4", "#779ca5", "#263b49"], style: "health" },
    { id: "medical-3", name: "Nordic Health", description: "Спокойный скандинавский стиль", colors: ["#f1f4ef", "#8ba18d", "#35443a"], style: "nordic" },
    { id: "medical-4", name: "Modern Care", description: "Современная цифровая медицина", colors: ["#172c40", "#55a4bd", "#edf5fa"], style: "care" },
    { id: "medical-5", name: "Soft Clinic", description: "Мягкие оттенки и лёгкие переходы", colors: ["#f4f0ed", "#b99b91", "#51413d"], style: "soft" },
  ],
  fitness: [
    { id: "fitness-1", name: "Athletic", description: "Спортивный контрастный дизайн", colors: ["#171b20", "#c8f05a", "#f2f3ed"], style: "athletic" },
    { id: "fitness-2", name: "Power", description: "Мощная типографика и энергия", colors: ["#202020", "#f06439", "#f5eee7"], style: "power" },
    { id: "fitness-3", name: "Urban Gym", description: "Городской индустриальный стиль", colors: ["#282b30", "#8ca2b5", "#f0f1f2"], style: "urban" },
    { id: "fitness-4", name: "Wellness Fit", description: "Здоровье, баланс и движение", colors: ["#eaf0e8", "#78977d", "#34443a"], style: "wellness" },
    { id: "fitness-5", name: "Elite Club", description: "Премиальный фитнес-клуб", colors: ["#171923", "#b9a16d", "#f0e9d9"], style: "elite" },
  ],
  education: [
    { id: "education-1", name: "Academy", description: "Строгий академический стиль", colors: ["#17263d", "#c5a66c", "#f3eee4"], style: "academy" },
    { id: "education-2", name: "Creative School", description: "Яркий современный дизайн", colors: ["#f5eee6", "#e28d62", "#39333d"], style: "creative" },
    { id: "education-3", name: "Knowledge", description: "Минимализм и ясная структура", colors: ["#f4f6fa", "#6687bd", "#273750"], style: "knowledge" },
    { id: "education-4", name: "Future Lab", description: "Технологичный стиль", colors: ["#111c31", "#6a82df", "#e9efff"], style: "future" },
    { id: "education-5", name: "Classic School", description: "Классический элегантный дизайн", colors: ["#eee9df", "#8c8069", "#39352f"], style: "classic" },
  ],
  general: [
    { id: "general-1", name: "Modern Premium", description: "Современный премиальный дизайн", colors: ["#171c28", "#b69a69", "#f1eee8"], style: "premium" },
    { id: "general-2", name: "Nordic Minimal", description: "Светлый скандинавский стиль", colors: ["#f2f4f1", "#9aa89b", "#38443c"], style: "nordic" },
    { id: "general-3", name: "Urban", description: "Современный городской дизайн", colors: ["#20252c", "#7293b4", "#edf1f5"], style: "urban" },
    { id: "general-4", name: "Elegant", description: "Элегантная типографика и мягкие цвета", colors: ["#f3ece7", "#b38c79", "#493b35"], style: "elegant" },
    { id: "general-5", name: "Bold", description: "Выразительный контрастный дизайн", colors: ["#171717", "#d1a34b", "#f5f0e6"], style: "bold" },
  ],
};

function getThemeGroup(type: string): string {
  const value = (type || "").toLowerCase();

  if (value.includes("стомат") || value.includes("dental")) return "dental";
  if (value.includes("барбер") || value.includes("barber")) return "barber";
  if (value.includes("салон") || value.includes("красот") || value.includes("beauty")) return "beauty";
  if (value.includes("spa") || value.includes("спа") || value.includes("массаж")) return "spa";
  if (value.includes("авто") || value.includes("сервис") || value.includes("auto")) return "auto";
  if (value.includes("медицин") || value.includes("клиник") || value.includes("medical")) return "medical";
  if (value.includes("фитнес") || value.includes("спорт") || value.includes("fitness")) return "fitness";
  if (value.includes("образован") || value.includes("школ") || value.includes("обучен")) return "education";

  return "general";
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box}
body{margin:0;background:#f5f7fb;color:#19243a;font-family:'DM Sans',sans-serif}
button,input,select,textarea{font:inherit}
button{cursor:pointer}
.auth-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,#f7f9ff,#eaf1ff)}
.auth-card{width:100%;max-width:510px;background:white;padding:35px;border-radius:25px;box-shadow:0 20px 70px #253c6415}
.brand{font-family:Manrope,sans-serif;font-size:25px;font-weight:800;letter-spacing:-1px;color:#1c3769}
.brand span{color:#6488d9}
h1,h2,h3{font-family:Manrope,sans-serif;letter-spacing:-.6px}
.muted{color:#8993a5}
.field{display:flex;flex-direction:column;gap:7px;margin:13px 0}
.field label{font-size:13px;font-weight:600;color:#596579}
.field input,.field select,.field textarea{width:100%;border:1px solid #e3e8f0;background:#fbfcfe;border-radius:11px;padding:12px 13px;outline:none;color:#19243a}
.field input:focus,.field select:focus,.field textarea:focus{border-color:#7797e5}
.primary{border:0;background:#315eb8;color:white;border-radius:11px;padding:12px 18px;font-weight:700}
.primary:hover{background:#244c9d}
.primary:disabled{opacity:.6;cursor:not-allowed}
.secondary{border:1px solid #dfe6f2;background:#fff;color:#315eb8;border-radius:11px;padding:11px 15px;font-weight:600}
.danger{border:1px solid #f1d8dc;background:#fff7f8;color:#bd4352;border-radius:10px;padding:8px 11px}
.full{width:100%;margin-top:12px}
.link{border:0;background:none;color:#315eb8;font-weight:700;padding:10px}
.error{color:#c43d50;background:#fff0f1;padding:12px;border-radius:10px;font-size:13px;margin:12px 0}
.success{color:#24794c;background:#eaf8f0;padding:12px;border-radius:10px;font-size:13px;margin:12px 0}
.app{min-height:100vh;display:flex}
.sidebar{width:245px;background:#fff;border-right:1px solid #edf0f5;padding:27px 17px;display:flex;flex-direction:column;flex-shrink:0}
.sidebar .brand{padding:0 12px 32px}
.nav-label{font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#a1aabc;padding:0 12px;margin:12px 0}
.nav-btn{width:100%;border:0;background:transparent;color:#657187;text-align:left;padding:13px;border-radius:11px;margin:3px 0;font-weight:600;transition:background .2s,color .2s}
.nav-btn:hover{background:#f4f6fb}
.nav-btn.active{background:#edf3ff;color:#315eb8}
.sidebar-bottom{margin-top:auto}
.main{flex:1;min-width:0;padding:29px 36px;max-width:1500px}
.topbar{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:26px}
.topbar small{color:#929bad}
.avatar{width:42px;height:42px;border-radius:50%;background:#e8efff;color:#315eb8;display:grid;place-items:center;font-weight:800}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin:18px 0}
.stat,.panel,.item-card{background:#fff;border:1px solid #edf0f5;border-radius:17px;padding:20px}
.stat-label{color:#8993a5;font-size:13px}
.stat-number{font:800 29px Manrope;margin-top:10px}
.panel{margin-top:17px}
.panel h2{font-size:19px;margin:0 0 15px}
.empty{padding:32px 12px;text-align:center;color:#8b95a7}
.item-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.item-card h3{margin:0 0 7px;font-size:16px}
.item-card p{color:#7d899d;font-size:13px;margin:6px 0}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.lead{padding:15px 0;border-bottom:1px solid #edf0f5}
.lead:last-child{border:0}
.lead strong{display:block;margin-bottom:5px}
.lead small{color:#8b95a7}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}
.form-grid .field{min-width:0}
.chat-placeholder{background:linear-gradient(135deg,#f1f5ff,#fff);border:1px solid #e7edf8;border-radius:17px;padding:26px}
.badge{display:inline-block;background:#edf3ff;color:#315eb8;border-radius:20px;padding:5px 10px;font-size:11px;font-weight:700}
.mobile-nav{display:none}
.theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px;margin-top:20px}
.theme-card{border:1px solid #e7ebf2;background:white;border-radius:18px;padding:12px;text-align:left;transition:transform .25s,box-shadow .25s,border .25s;min-width:0}
.theme-card:hover{transform:translateY(-4px);box-shadow:0 15px 35px #243b6418}
.theme-card.selected{border:2px solid #4774c5;box-shadow:0 0 0 4px #4774c51a}
.theme-preview{height:175px;border-radius:12px;overflow:hidden;position:relative;padding:15px;display:flex;flex-direction:column;justify-content:space-between;isolation:isolate}
.theme-preview:before{content:'';position:absolute;inset:-40%;z-index:-1;background:radial-gradient(circle at 20% 30%,#ffffff66,transparent 30%),radial-gradient(circle at 80% 70%,#ffffff44,transparent 30%);animation:themeGlow 7s ease-in-out infinite alternate}
.theme-preview:after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(120deg,transparent 25%,#ffffff25 48%,transparent 70%);transform:translateX(-100%);animation:themeShine 5s ease-in-out infinite}
.theme-preview-brand{font:800 13px Manrope;letter-spacing:1px}
.theme-preview-title{font:800 clamp(18px,2.4vw,25px) Manrope;max-width:90%;line-height:1.08;animation:themeText 1s both}
.theme-preview-bottom{display:flex;justify-content:space-between;align-items:center;font-size:10px;opacity:.8}
.theme-preview-line{height:3px;width:42%;border-radius:5px;background:currentColor;opacity:.7}
.theme-name{font:800 15px Manrope;margin:12px 2px 4px;color:#25344b}
.theme-description{font-size:12px;color:#8993a5;margin:0 2px 8px;line-height:1.5}
.theme-select-label{font-size:11px;font-weight:800;color:#315eb8;margin:0 2px 2px}
.theme-category{display:inline-block;background:#edf3ff;color:#315eb8;padding:6px 10px;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:12px}
@keyframes themeGlow{from{transform:translate(-3%,-2%) rotate(0)}to{transform:translate(3%,3%) rotate(10deg)}}
@keyframes themeShine{0%,55%{transform:translateX(-100%)}85%,100%{transform:translateX(100%)}}
@keyframes themeText{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:850px){
.sidebar{display:none}
.main{padding:20px 15px 105px}
.grid{grid-template-columns:1fr 1fr}
.item-grid{grid-template-columns:1fr}
.mobile-nav{display:flex;position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid #e9edf4;padding:7px 5px calc(7px + env(safe-area-inset-bottom));justify-content:space-around;z-index:20;gap:2px;box-shadow:0 -8px 25px #172b4d0c}
.mobile-nav button{flex:1;min-width:0;border:0;background:transparent;color:#788398;border-radius:12px;padding:7px 2px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:10px;font-weight:700;white-space:normal;line-height:1.15}
.mobile-nav button .nav-icon{font-size:20px;line-height:1.1}
.mobile-nav button.active{background:#edf3ff;color:#315eb8}
.theme-grid{grid-template-columns:1fr 1fr;gap:10px}
.theme-preview{height:145px;padding:11px}
.theme-name{font-size:13px}
.theme-description{font-size:11px}
}
@media(max-width:520px){
.grid{grid-template-columns:1fr 1fr;gap:9px}
.stat{padding:15px}
.stat-number{font-size:25px}
.form-grid{grid-template-columns:1fr}
.auth-card{padding:24px}
.theme-grid{grid-template-columns:1fr}
.theme-preview{height:170px}
.topbar{margin-bottom:16px}
}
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
  const [isRegister, setIsRegister] = useState(window.location.pathname === "/register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formProfile, setFormProfile] = useState(emptyProfile);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("general-1");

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

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        setUser(data.session.user);
        loadAccount(data.session.user);
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        setUser(session.user);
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
        setLoading(false);
      }
    });

    return () => {
      active = false;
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
        currency: metadata.currency || "EUR",
      };

      if (restored.owner_name && restored.business_name) {
        const { data: saved, error: saveError } = await supabase
          .from("business_profiles")
          .upsert(
            { ...restored, user_id: currentUser.id },
            { onConflict: "user_id" }
          )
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
      setError("Профиль бизнеса не найден.");
      setLoading(false);
      return;
    }

    setProfile(currentProfile as Profile);
    setSelectedTheme(currentProfile.design_theme || "general-1");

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
      supabase
        .from("services")
        .select("*")
        .eq("business_id", currentProfile.id)
        .order("created_at"),
      memberIds.length
        ? supabase.from("staff_schedule").select("*").in("staff_id", memberIds)
        : Promise.resolve({ data: [] as Schedule[], error: null }),
      supabase
        .from("leads")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false }),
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
          .upsert(
            { ...formProfile, user_id: data.session.user.id },
            { onConflict: "user_id" }
          );

        if (saveError) setError("Аккаунт создан, ошибка профиля: " + saveError.message);
        else setNotice("Регистрация завершена!");
      } else {
        setNotice("Проверь почту и подтверди регистрацию. Затем войди в аккаунт.");
        setIsRegister(false);
      }
    } else {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) setError(authError.message);
    }

    setBusy(false);
  }

  async function saveTheme(themeId: string) {
    if (!profile) return;
    setBusy(true);
    setError("");
    setNotice("");

    const { error: updateError } = await supabase
      .from("business_profiles")
      .update({ design_theme: themeId })
      .eq("id", profile.id);

    if (updateError) {
      setError("Не удалось сохранить тему: " + updateError.message);
    } else {
      setSelectedTheme(themeId);
      setProfile({ ...profile, design_theme: themeId });
      setNotice("Дизайн сохранён. Теперь выбранная тема закреплена за бизнесом.");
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
        const rows = memberServiceIds.map((serviceId) => ({
          staff_id: data.id,
          service_id: serviceId,
        }));
        const { error: relationError } = await supabase.from("staff_services").insert(rows);
        if (relationError) {
          setError("Сотрудник добавлен, но услуги не назначены: " + relationError.message);
        }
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
    const { error: deleteError } = await supabase
      .from("team_members")
      .delete()
      .eq("id", member.id);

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
    const { error: deleteError } = await supabase
      .from("services")
      .delete()
      .eq("id", service.id);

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
    const { error: deleteError } = await supabase
      .from("staff_schedule")
      .delete()
      .eq("id", item.id);

    if (deleteError) setError(deleteError.message);
    else setSchedules(schedules.filter((row) => row.id !== item.id));
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  async function copyPublicLink() {
    if (!profile?.slug) return;
    const link = `${window.location.origin}/b/${profile.slug}`;

    try {
      await navigator.clipboard.writeText(link);
      setNotice("Публичная ссылка скопирована!");
      setError("");
    } catch {
      setError("Не удалось скопировать ссылку. Скопируй её вручную.");
    }
  }

  const currencySymbol =
    currencies.find((c) => c.code === (profile?.currency || "EUR"))?.symbol || "€";

  const themes = themeGroups[getThemeGroup(profile?.business_type || "")];
  const currentTheme = themes.find((theme) => theme.id === selectedTheme) || themes[0];

  const nav = [
    { id: "home", label: "Обзор", icon: "⌂" },
    { id: "team", label: "Команда", icon: "♙" },
    { id: "services", label: "Услуги", icon: "◇" },
    { id: "schedule", label: "График", icon: "▦" },
    { id: "leads", label: "Заявки", icon: "▤" },
    { id: "design", label: "Дизайн", icon: "✧" },
    { id: "assistant", label: "AI", icon: "✳" },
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
          <div className="brand">BizPilot<span> AI</span></div>
          <h1>{isRegister ? "Создайте аккаунт" : "Вход в аккаунт"}</h1>
          <p className="muted">
            {isRegister
              ? "Создайте рабочее пространство для своего бизнеса."
              : "Войдите в рабочее пространство бизнеса."}
          </p>

          {isRegister && (
            <>
              <div className="field">
                <label>Имя владельца *</label>
                <input required value={formProfile.owner_name}
                  onChange={(e) => setFormProfile({ ...formProfile, owner_name: e.target.value })}
                  placeholder="Имя и фамилия" />
              </div>

              <div className="field">
                <label>Название бизнеса *</label>
                <input required value={formProfile.business_name}
                  onChange={(e) => setFormProfile({ ...formProfile, business_name: e.target.value })}
                  placeholder="Название компании" />
              </div>

              <div className="field">
                <label>Сфера деятельности</label>
                <select value={formProfile.business_type}
                  onChange={(e) => setFormProfile({ ...formProfile, business_type: e.target.value })}>
                  <option value="">Выберите сферу</option>
                  <option>Барбершоп</option>
                  <option>Салон красоты</option>
                  <option>Стоматология</option>
                  <option>Медицинский центр</option>
                  <option>Массаж и SPA</option>
                  <option>Автосервис</option>
                  <option>Фитнес-клуб</option>
                  <option>Образование</option>
                  <option>Магазин</option>
                  <option>Другое</option>
                </select>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Страна *</label>
                  <input required value={formProfile.country}
                    onChange={(e) => setFormProfile({ ...formProfile, country: e.target.value })}
                    placeholder="Страна" />
                </div>
                <div className="field">
                  <label>Город *</label>
                  <input required value={formProfile.city}
                    onChange={(e) => setFormProfile({ ...formProfile, city: e.target.value })}
                    placeholder="Город" />
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label>Район</label>
                  <input value={formProfile.district}
                    onChange={(e) => setFormProfile({ ...formProfile, district: e.target.value })}
                    placeholder="Район, необязательно" />
                </div>
                <div className="field">
                  <label>Валюта</label>
                  <select value={formProfile.currency}
                    onChange={(e) => setFormProfile({ ...formProfile, currency: e.target.value })}>
                    {currencies.map((c) => (
                      <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Телефон *</label>
                <input required value={formProfile.phone}
                  onChange={(e) => setFormProfile({ ...formProfile, phone: e.target.value })}
                  placeholder="+..." />
              </div>
            </>
          )}

          <div className="field">
            <label>Email</label>
            <input required type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com" />
          </div>

          <div className="field">
            <label>Пароль</label>
            <input required type="password" minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Не менее 6 символов" />
          </div>

          {error && <div className="error">{error}</div>}
          {notice && <div className="success">{notice}</div>}

          <button className="primary full" disabled={busy}>
            {busy ? "Подождите…" : isRegister ? "Создать аккаунт" : "Войти"}
          </button>

          <div style={{ textAlign: "center", marginTop: 15 }}>
            <span className="muted">
              {isRegister ? "Уже есть аккаунт?" : "Нет аккаунта?"}
            </span>{" "}
            <button type="button" className="link"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setNotice("");
              }}>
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
          <div className="brand">BizPilot<span> AI</span></div>
          <h2>Профиль бизнеса не найден</h2>
          <p className="muted">Выйдите из аккаунта и войдите снова.</p>
          {error && <div className="error">{error}</div>}
          <button className="primary" onClick={logout}>Выйти</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">BizPilot<span> AI</span></div>
        <div className="nav-label">Рабочее пространство</div>
        {nav.map((item) => (
          <button key={item.id}
            className={`nav-btn ${section === item.id ? "active" : ""}`}
            onClick={() => { setSection(item.id); setError(""); setNotice(""); }}>
            {item.icon}　{item.label}
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="nav-label">Аккаунт</div>
          <button className="nav-btn" onClick={logout}>↪　Выйти</button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <small>Панель управления</small>
            <div style={{ fontWeight: 800, marginTop: 4 }}>{profile.business_name}</div>
          </div>
          <div className="avatar">{profile.business_name.charAt(0).toUpperCase()}</div>
        </div>

        {error && <div className="error">{error}</div>}
        {notice && <div className="success">{notice}</div>}

        {section === "home" && (
          <>
            <div style={{ marginBottom: 22 }}>
              <h1 style={{ margin: "0 0 7px", fontSize: 27 }}>Обзор бизнеса</h1>
              <p className="muted" style={{ margin: 0 }}>
                Основные показатели и инструменты управления.
              </p>
            </div>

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
                <div className="stat-label">Заявки</div>
                <div className="stat-number">{leads.length}</div>
              </div>
            </div>

            <section className="panel">
              <h2>Публичная страница бизнеса</h2>
              <p className="muted">
                Страница для клиентов с информацией о компании, услугах и команде.
              </p>

              {profile.slug ? (
                <>
                  <div style={{
                    padding: 14,
                    background: "#f1f5ff",
                    borderRadius: 12,
                    wordBreak: "break-all",
                    color: "#315eb8",
                    fontWeight: 700,
                    marginTop: 15
                  }}>
                    {window.location.origin}/b/{profile.slug}
                  </div>
                  <div className="actions">
                    <a className="primary"
                      href={`/b/${profile.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: "none", display: "inline-block" }}>
                      Открыть страницу
                    </a>
                    <button className="secondary" onClick={copyPublicLink}>
                      Копировать ссылку
                    </button>
                  </div>
                </>
              ) : (
                <p className="muted">Публичная ссылка ещё не создана.</p>
              )}
            </section>

            <section className="panel">
              <h2>Последние заявки</h2>
              {leads.length === 0 ? (
                <div className="empty">Новых заявок пока нет.</div>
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

        {section === "design" && (
          <>
            <section className="panel">
              <h2>Дизайн публичного сайта</h2>
              <p className="muted">
                Выберите оформление для страницы вашей компании. Доступны пять вариантов, подобранных для вашей сферы деятельности.
              </p>
              <div className="theme-category">
                {profile.business_type || "Общий бизнес"} · 5 дизайнов
              </div>

              <div className="theme-grid">
                {themes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    className={`theme-card ${selectedTheme === theme.id ? "selected" : ""}`}
                    onClick={() => setSelectedTheme(theme.id)}
                  >
                    <div
                      className="theme-preview"
                      style={{
                        background: `linear-gradient(135deg, ${theme.colors[0]}, ${theme.colors[2]})`,
                        color: theme.colors[2] === "#f0f2f4" || theme.colors[2].startsWith("#e") || theme.colors[2].startsWith("#f") ? "#202b39" : "#ffffff"
                      }}
                    >
                      <div className="theme-preview-brand">{profile.business_name.toUpperCase()}</div>
                      <div className="theme-preview-title">
                        {theme.name === "Gentleman" || theme.name === "Old Money" ? "YOUR STYLE" :
                         theme.name === "White Luxury" || theme.name === "Diamond Smile" ? "YOUR SMILE" :
                         theme.name === "Beige Luxury" || theme.name === "Rose Atelier" ? "YOUR BEAUTY" :
                         theme.name === "Zen Luxury" || theme.name === "Nature Wellness" ? "YOUR RELAX" :
                         theme.name === "Performance" || theme.name === "Racing" ? "YOUR CAR" :
                         profile.business_name}
                      </div>
                      <div className="theme-preview-bottom">
                        <span>DISCOVER · BOOK · ENJOY</span>
                        <span className="theme-preview-line" style={{ background: theme.colors[1] }} />
                      </div>
                    </div>
                    <div className="theme-name">{theme.name}</div>
                    <p className="theme-description">{theme.description}</p>
                    <div className="theme-select-label">
                      {selectedTheme === theme.id ? "✓ ВЫБРАНА" : "ВЫБРАТЬ ЭТУ ТЕМУ"}
                    </div>
                  </button>
                ))}
              </div>

              <div style={{
                marginTop: 22,
                padding: 17,
                borderRadius: 14,
                background: "#f5f7fb",
                border: "1px solid #e8edf5"
              }}>
                <div style={{ fontWeight: 800, marginBottom: 7 }}>Выбранный дизайн: {currentTheme.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>{currentTheme.description}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 13 }}>
                  {currentTheme.colors.map((color, index) => (
                    <div key={index} style={{
                      width: 30,
                      height: 30,
                      borderRadius: 50,
                      background: color,
                      border: "1px solid #00000012"
                    }} />
                  ))}
                </div>
                <button
                  className="primary"
                  style={{ marginTop: 17, width: "100%" }}
                  disabled={busy}
                  onClick={() => saveTheme(selectedTheme)}
                >
                  {busy ? "Сохраняем…" : "Сохранить выбранный дизайн"}
                </button>
              </div>
            </section>
          </>
        )}

        {section === "team" && (
          <>
            <section className="panel">
              <h2>Добавить сотрудника</h2>
              <p className="muted">Добавляйте специалистов своей компании.</p>
              <form onSubmit={addMember}>
                <div className="form-grid">
                  <div className="field">
                    <label>Имя сотрудника *</label>
                    <input required value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="Имя и фамилия" />
                  </div>
                  <div className="field">
                    <label>Должность</label>
                    <input value={memberRole}
                      onChange={(e) => setMemberRole(e.target.value)}
                      placeholder="Врач, мастер, тренер…" />
                  </div>
                  <div className="field">
                    <label>Специализация</label>
                    <input value={memberSpecialization}
                      onChange={(e) => setMemberSpecialization(e.target.value)}
                      placeholder="Направление работы" />
                  </div>
                  <div className="field">
                    <label>Телефон</label>
                    <input value={memberPhone}
                      onChange={(e) => setMemberPhone(e.target.value)}
                      placeholder="Контактный номер" />
                  </div>
                </div>

                {services.length > 0 && (
                  <>
                    <div style={{ fontSize: 13, fontWeight: 700, margin: "15px 0 8px" }}>
                      Услуги сотрудника
                    </div>
                    {services.map((service) => (
                      <label key={service.id}
                        style={{ display: "flex", gap: 9, padding: "7px 0", fontSize: 13 }}>
                        <input type="checkbox"
                          checked={memberServiceIds.includes(service.id)}
                          onChange={(e) => setMemberServiceIds((old) =>
                            e.target.checked
                              ? [...old, service.id]
                              : old.filter((id) => id !== service.id)
                          )} />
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
              <h2>Команда · {members.length}</h2>
              {members.length === 0 ? (
                <div className="empty">Сотрудников пока нет.</div>
              ) : (
                <div className="item-grid">
                  {members.map((member) => (
                    <div className="item-card" key={member.id}>
                      <h3>{member.name}</h3>
                      <span className="badge">{member.role || "Сотрудник"}</span>
                      <p>{member.specialization || "Специализация не указана"}</p>
                      <p>{member.phone || "Телефон не указан"}</p>
                      <div className="actions">
                        <button className="danger" onClick={() => deleteMember(member)}>Удалить</button>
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
                    <input required value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="Например, консультация" />
                  </div>
                  <div className="field">
                    <label>Стоимость</label>
                    <input type="number" min="0" value={servicePrice}
                      onChange={(e) => setServicePrice(e.target.value)}
                      placeholder="Цена" />
                  </div>
                  <div className="field">
                    <label>Длительность в минутах</label>
                    <input type="number" min="1" value={serviceDuration}
                      onChange={(e) => setServiceDuration(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Описание</label>
                    <input value={serviceDescription}
                      onChange={(e) => setServiceDescription(e.target.value)}
                      placeholder="Краткое описание" />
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
                <div className="empty">Услуг пока нет.</div>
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
                        <button className="danger" onClick={() => deleteService(service)}>Удалить</button>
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
              <p className="muted">Настройте рабочие часы и выходные для специалистов.</p>
              {members.length === 0 ? (
                <div className="empty">Сначала добавьте сотрудников в разделе «Команда».</div>
              ) : (
                <form onSubmit={addSchedule}>
                  <div className="field">
                    <label>Сотрудник</label>
                    <select required value={scheduleStaff}
                      onChange={(e) => setScheduleStaff(e.target.value)}>
                      <option value="">Выберите сотрудника</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.id}>{member.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>День недели</label>
                    <select value={scheduleDay}
                      onChange={(e) => setScheduleDay(e.target.value)}>
                      {days.map((day, index) => (
                        <option key={index} value={index}>{day}</option>
                      ))}
                    </select>
                  </div>

                  <label style={{ display: "flex", gap: 9, margin: "14px 0", fontSize: 14 }}>
                    <input type="checkbox" checked={scheduleDayOff}
                      onChange={(e) => setScheduleDayOff(e.target.checked)} />
                    Выходной день
                  </label>

                  {!scheduleDayOff && (
                    <div className="form-grid">
                      <div className="field">
                        <label>Начало работы</label>
                        <input type="time" value={scheduleStart}
                          onChange={(e) => setScheduleStart(e.target.value)} required />
                      </div>
                      <div className="field">
                        <label>Конец работы</label>
                        <input type="time" value={scheduleEnd}
                          onChange={(e) => setScheduleEnd(e.target.value)} required />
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
                        <div key={item.id}
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "7px 0" }}>
                          <span style={{ fontSize: 13 }}>
                            {days[item.day_of_week]} ·{" "}
                            {item.is_day_off
                              ? "Выходной"
                              : `${item.start_time.slice(0, 5)}–${item.end_time.slice(0, 5)}`}
                          </span>
                          <button className="danger" onClick={() => deleteSchedule(item)}>Удалить</button>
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
            <h2>Заявки клиентов</h2>
            <p className="muted">Здесь отображаются заявки, поступившие в вашу компанию.</p>
            {leads.length === 0 ? (
              <div className="empty">Заявок пока нет.</div>
            ) : (
              leads.map((lead) => (
                <div className="lead" key={lead.id}>
                  <strong>{lead.name}</strong>
                  <small>{lead.phone || "Телефон не указан"} · {lead.status || "Без статуса"}</small>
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
              <h2 style={{ marginTop: 12 }}>Цифровой администратор</h2>
              <p className="muted">
                Здесь будут настраиваться ответы AI-администратора, консультации клиентов и приём заявок.
              </p>
              <p className="muted">
                Подключение настоящего AI и автоматическую запись необходимо реализовать отдельно.
              </p>
            </div>
          </section>
        )}
      </main>

      <nav className="mobile-nav">
        {nav.map((item) => (
          <button
            key={item.id}
            className={section === item.id ? "active" : ""}
            onClick={() => { setSection(item.id); setError(""); setNotice(""); }}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
