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
  slug: string | null;
  theme_id?: string | null;
  design_theme?: string | null;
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
  archived_at?: string | null;
};

type BusinessPhoto = {
  id: string;
  business_id: string;
  url: string;
  category: string;
  is_cover: boolean;
  is_public: boolean;
  sort_order: number;
  created_at: string;
};

type ThemeSeed = {
  name: string;
  description: string;
  colors: [string, string, string];
  image: string;
};

type Theme = ThemeSeed & { id: string };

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
  "Воскресенье", "Понедельник", "Вторник", "Среда",
  "Четверг", "Пятница", "Суббота",
];

const currencies = [
  { code: "RUB", symbol: "₽" },
  { code: "TJS", symbol: "сом." },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "KZT", symbol: "₸" },
  { code: "UZS", symbol: "so'm" },
];

const photo = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85";

const themeSeeds: Record<string, ThemeSeed[]> = {
  dental: [
    { name: "White Luxury", description: "Белая клиника, мрамор и золотые детали", colors: ["#f8f6f1", "#c5a66c", "#253449"], image: photo("photo-1606811841689-23dfddce3e95") },
    { name: "Medical Premium", description: "Современная медицинская эстетика", colors: ["#edf7f8", "#4b9ba2", "#193d50"], image: photo("photo-1609840114035-3c981b782dfe") },
    { name: "Nordic Clinic", description: "Спокойный скандинавский минимализм", colors: ["#f1f3f0", "#9aa99b", "#38463e"], image: photo("photo-1629909613654-28e377c37b09") },
    { name: "Diamond Smile", description: "Светлый дизайн с сияющими акцентами", colors: ["#f4f7ff", "#83a8e8", "#263c66"], image: photo("photo-1606265752439-1f18756aa84") },
    { name: "Modern Dental", description: "Технологичная стоматология", colors: ["#101e31", "#4c9bd4", "#e7f2ff"], image: photo("photo-1629909615184-74f495363b67") },
  ],
  barber: [
    { name: "Gentleman", description: "Классический мужской стиль", colors: ["#171717", "#b28a54", "#f0e5d2"], image: photo("photo-1503951914875-452162b0f3f1") },
    { name: "Old Money", description: "Винтажная роскошь", colors: ["#25241f", "#9c865e", "#eee6d6"], image: photo("photo-1621605815971-fbc98d665033") },
    { name: "Industrial", description: "Бетон, металл и контраст", colors: ["#292d31", "#a9a9a9", "#f2eee8"], image: photo("photo-1599351431202-1e0f0137899a") },
    { name: "Modern Barber", description: "Графитовый минимализм", colors: ["#171c24", "#527ca5", "#e8edf2"], image: photo("photo-1512690459411-b9245aed614b") },
    { name: "Royal Barber", description: "Тёмный бархат и золото", colors: ["#17121a", "#c5a05c", "#f3e8d2"], image: photo("photo-1585747860715-2ba37e788b70") },
  ],
  beauty: [
    { name: "Beige Luxury", description: "Бежевый, шампань и элегантность", colors: ["#f4eee6", "#b69a79", "#463a32"], image: photo("photo-1522337360788-8b13dee7a37e") },
    { name: "Rose Atelier", description: "Пудровые оттенки", colors: ["#f8e9eb", "#c78e9c", "#573c47"], image: photo("photo-1560066984-138dadb4c035") },
    { name: "Minimal Beauty", description: "Воздушный минимализм", colors: ["#f8f8f5", "#aaa99c", "#30332f"], image: photo("photo-1487412720507-e7ab37603c6f") },
    { name: "Glamour", description: "Глянцевый премиальный стиль", colors: ["#211a20", "#d0a6ae", "#f5e9ec"], image: photo("photo-1524250502761-1ac6f2e30d43") },
    { name: "Botanical", description: "Природные оттенки", colors: ["#e9eee5", "#879c7b", "#354437"], image: photo("photo-1516975080664-ed2fc6a32937") },
  ],
  spa: [
    { name: "Zen Luxury", description: "Тёмно-зелёный и золото", colors: ["#17251e", "#b59a68", "#eee7d9"], image: photo("photo-1540555700478-4be289fbecef") },
    { name: "Oriental Spa", description: "Восточная эстетика", colors: ["#30201d", "#c28b57", "#f0dfc7"], image: photo("photo-1544161515-4ab6ce6db874") },
    { name: "Nature Wellness", description: "Природная атмосфера", colors: ["#e9eee5", "#839b7d", "#34483b"], image: photo("photo-1519823551278-64ac92734fb1") },
    { name: "Pure Relax", description: "Светлый спокойный минимализм", colors: ["#f5f2ec", "#b7a99a", "#4c4943"], image: photo("photo-1600334129128-685c5582fd35") },
    { name: "Premium Retreat", description: "Эстетика дорогого курорта", colors: ["#202a2b", "#b89a72", "#eee8dd"], image: photo("photo-1519823551278-64ac92734fb1") },
  ],
  auto: [
    { name: "Performance", description: "Спортивный автомобильный стиль", colors: ["#171c23", "#df5c42", "#f0f2f4"], image: photo("photo-1486262715619-67b85e0b08d3") },
    { name: "Racing", description: "Динамика и контраст", colors: ["#151515", "#e43b36", "#eeeeee"], image: photo("photo-1487754180451-c456f719a1fc") },
    { name: "Black Garage", description: "Тёмный индустриальный дизайн", colors: ["#17191b", "#a3a9ae", "#f1f1ef"], image: photo("photo-1632823471565-1ecdf5c6e4a4") },
    { name: "Precision Auto", description: "Технологичный сине-графитовый стиль", colors: ["#172536", "#4d91c4", "#e8f0f7"], image: photo("photo-1492144534655-ae79c964c9d7") },
    { name: "Elite Motors", description: "Премиальный автомобильный дизайн", colors: ["#171a20", "#b49a6a", "#eee9df"], image: photo("photo-1503376780353-7e6692767b70") },
  ],
  medical: [
    { name: "Clinical White", description: "Чистый медицинский дизайн", colors: ["#f7fafb", "#4a9ca5", "#244452"], image: photo("photo-1519494026892-80bbd2d6fd0d") },
    { name: "Health Premium", description: "Премиальная клиника", colors: ["#eaf2f4", "#779ca5", "#263b49"], image: photo("photo-1516549655169-df83a0774514") },
    { name: "Nordic Health", description: "Скандинавское спокойствие", colors: ["#f1f4ef", "#8ba18d", "#35443a"], image: photo("photo-1538108149393-fbbd81895907") },
    { name: "Modern Care", description: "Современная цифровая медицина", colors: ["#172c40", "#55a4bd", "#edf5fa"], image: photo("photo-1551076805-e1869033e561") },
    { name: "Soft Clinic", description: "Мягкие оттенки и плавность", colors: ["#f4f0ed", "#b99b91", "#51413d"], image: photo("photo-1576091160399-112ba8d25d1d") },
  ],
  fitness: [
    { name: "Athletic", description: "Спортивный контраст", colors: ["#171b20", "#c8f05a", "#f2f3ed"], image: photo("photo-1534438327276-14e5300c3a48") },
    { name: "Power", description: "Энергия и мощная типографика", colors: ["#202020", "#f06439", "#f5eee7"], image: photo("photo-1517836357463-d25dfeac3438") },
    { name: "Urban Gym", description: "Городской индустриальный стиль", colors: ["#282b30", "#8ca2b5", "#f0f1f2"], image: photo("photo-1534258936925-c58bed479fcb") },
    { name: "Wellness Fit", description: "Здоровье и баланс", colors: ["#eaf0e8", "#78977d", "#34443a"], image: photo("photo-1571019613454-1cb2f99b2d8b") },
    { name: "Elite Club", description: "Премиальный фитнес-клуб", colors: ["#171923", "#b9a16d", "#f0e9d9"], image: photo("photo-1540497077202-7c8a3999166f") },
  ],
  education: [
    { name: "Academy", description: "Академический стиль", colors: ["#17263d", "#c5a66c", "#f3eee4"], image: photo("photo-1509062522246-3755977927d7") },
    { name: "Creative School", description: "Яркий современный дизайн", colors: ["#f5eee6", "#e28d62", "#39333d"], image: photo("photo-1503676260728-1c00da094a0b") },
    { name: "Knowledge", description: "Ясная минималистичная структура", colors: ["#f4f6fa", "#6687bd", "#273750"], image: photo("photo-1523050854058-8df90110c9f1") },
    { name: "Future Lab", description: "Технологичное образование", colors: ["#111c31", "#6a82df", "#e9efff"], image: photo("photo-1427504494785-3a9ca7044f45") },
    { name: "Classic School", description: "Классический элегантный дизайн", colors: ["#eee9df", "#8c8069", "#39352f"], image: photo("photo-1509062522246-3755977927d7") },
  ],
  general: [
    { name: "Modern Premium", description: "Современный премиальный дизайн", colors: ["#171c28", "#b69a69", "#f1eee8"], image: photo("photo-1497366754035-f200968a6e72") },
    { name: "Nordic Minimal", description: "Скандинавский минимализм", colors: ["#f2f4f1", "#9aa89b", "#38443c"], image: photo("photo-1497366811353-6870744d04b2") },
    { name: "Urban", description: "Современный городской дизайн", colors: ["#20252c", "#7293b4", "#edf1f5"], image: photo("photo-1497366216548-37526070297c") },
    { name: "Elegant", description: "Элегантная типографика", colors: ["#f3ece7", "#b38c79", "#493b35"], image: photo("photo-1497366858526-0766cadbe8fa") },
    { name: "Bold", description: "Выразительный контраст", colors: ["#171717", "#d1a34b", "#f5f0e6"], image: photo("photo-1497366754035-f200968a6e72") },
  ],
};

const FALLBACK_THEME: Theme = {
  id: "fallback",
  name: "—",
  description: "",
  colors: ["#cfd6e4", "#9aa6bc", "#3a4659"],
  image: FALLBACK_IMAGE,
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

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXT = ["jpg", "jpeg", "png", "webp", "gif", "heic", "heif"];
const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
*{box-sizing:border-box}
body{margin:0;background:#f5f7fb;color:#19243a;font-family:'DM Sans',sans-serif}
button,input,select,textarea{font:inherit}button{cursor:pointer}
.auth-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(135deg,#f7f9ff,#eaf1ff)}
.auth-card{width:100%;max-width:510px;background:white;padding:35px;border-radius:25px;box-shadow:0 20px 70px #253c6415}
.brand{font-family:Manrope,sans-serif;font-size:25px;font-weight:800;letter-spacing:-1px;color:#1c3769}
.brand span{color:#6488d9}
h1,h2,h3{font-family:Manrope,sans-serif;letter-spacing:-.6px}
.muted{color:#8993a5}
.field{display:flex;flex-direction:column;gap:7px;margin:13px 0}
.field label{font-size:13px;font-weight:600;color:#596579}
.field input,.field select,.field textarea{width:100%;border:1px solid #e3e8f0;background:#fbfcfe;border-radius:11px;padding:12px 13px;outline:none;color:#19243a}
.field input:focus,.field select:focus{border-color:#7797e5}
.primary{border:0;background:#315eb8;color:white;border-radius:11px;padding:12px 18px;font-weight:700;text-decoration:none}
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
.nav-btn{width:100%;border:0;background:transparent;color:#657187;text-align:left;padding:13px;border-radius:11px;margin:3px 0;font-weight:600;transition:.2s}
.nav-btn:hover{background:#f4f6fb}
.nav-btn.active{background:#edf3ff;color:#315eb8}
.sidebar-bottom{margin-top:auto}
.main{flex:1;min-width:0;padding:29px 36px;max-width:1500px}
.topbar{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:26px}
.topbar small{color:#929bad}
.avatar{width:42px;height:42px;border-radius:50%;background:#e8efff;color:#315eb8;display:grid;place-items:center;font-weight:800}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px;margin:18px 0}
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
.lead-row{display:flex;gap:11px;align-items:flex-start}
.lead-row input[type="checkbox"]{margin-top:4px;flex-shrink:0;width:16px;height:16px}
.lead-body{flex:1;min-width:0}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}
.form-grid .field{min-width:0}
.chat-placeholder{background:linear-gradient(135deg,#f1f5ff,#fff);border:1px solid #e7edf8;border-radius:17px;padding:26px}
.badge{display:inline-block;background:#edf3ff;color:#315eb8;border-radius:20px;padding:5px 10px;font-size:11px;font-weight:700}
.mobile-nav{display:none}
.theme-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px;margin-top:20px}
.theme-card{border:1px solid #e7ebf2;background:white;border-radius:18px;padding:11px;text-align:left;transition:transform .25s,box-shadow .25s,border .25s;min-width:0}
.theme-card:hover{transform:translateY(-4px);box-shadow:0 15px 35px #243b6418}
.theme-card.selected{border:2px solid #4774c5;box-shadow:0 0 0 4px #4774c51a}
.theme-preview{height:190px;border-radius:12px;overflow:hidden;position:relative;padding:15px;display:flex;flex-direction:column;justify-content:space-between;background-size:cover;background-position:center;isolation:isolate;color:white}
.theme-preview:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(120deg,#101827bb,#10182725 70%,#10182799)}
.theme-preview:after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(120deg,transparent 25%,#ffffff35 48%,transparent 70%);transform:translateX(-100%);animation:shine 5s ease-in-out infinite}
.theme-preview-brand{font:800 12px Manrope;letter-spacing:1px}
.theme-preview-title{font:800 clamp(18px,2.4vw,25px) Manrope;line-height:1.08;animation:rise .7s both}
.theme-preview-bottom{display:flex;justify-content:space-between;align-items:center;font-size:10px}
.theme-name{font:800 15px Manrope;margin:12px 2px 4px;color:#25344b}
.theme-description{font-size:12px;color:#8993a5;margin:0 2px 8px;line-height:1.5}
.theme-select-label{font-size:11px;font-weight:800;color:#315eb8;margin:0 2px 2px}
.archive-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0;padding:12px;background:#f8fafd;border:1px solid #e8edf5;border-radius:12px}
.archive-toolbar .label{font-size:12px;color:#8993a5;font-weight:600}
.photo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-top:15px}
.photo-card{background:#fff;border:1px solid #edf0f5;border-radius:14px;padding:11px;display:flex;flex-direction:column}
.photo-preview{aspect-ratio:4/3;border-radius:10px;background-size:cover;background-position:center;position:relative;background-color:#eef1f6}
.photo-badge{position:absolute;top:8px;left:8px;background:#315eb8;color:#fff;font-size:10px;font-weight:800;padding:4px 8px;border-radius:20px;letter-spacing:.5px}
.photo-badge-hidden{background:#8993a5;left:auto;right:8px}
.photo-meta{margin-top:9px;display:flex;justify-content:space-between;align-items:center}
.photo-card .actions{margin-top:10px}
@keyframes shine{0%,55%{transform:translateX(-100%)}85%,100%{transform:translateX(100%)}}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:850px){
.sidebar{display:none}.main{padding:20px 15px 105px}
.item-grid{grid-template-columns:1fr}
.photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.mobile-nav{display:flex;position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid #e9edf4;padding:7px 5px calc(7px + env(safe-area-inset-bottom));justify-content:space-around;z-index:20;gap:2px;box-shadow:0 -8px 25px #172b4d0c}
.mobile-nav button{flex:1;min-width:0;border:0;background:transparent;color:#788398;border-radius:12px;padding:7px 2px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:700}
.mobile-nav button.active{background:#edf3ff;color:#315eb8}
}
@media(max-width:520px){
.form-grid{grid-template-columns:1fr}.auth-card{padding:24px}
.theme-grid{grid-template-columns:1fr}.theme-preview{height:190px}
.photo-grid{grid-template-columns:1fr}
.topbar{margin-bottom:16px}.stat{padding:15px}.stat-number{font-size:25px}
}
`;

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [archivedLeads, setArchivedLeads] = useState<Lead[]>([]);
  const [photos, setPhotos] = useState<BusinessPhoto[]>([]);
  const [section, setSection] = useState("home");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoCategory, setPhotoCategory] = useState("general");
  const [isRegister, setIsRegister] = useState(window.location.pathname === "/register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formProfile, setFormProfile] = useState(emptyProfile);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedTheme, setSelectedTheme] = useState("general-1");
  const [showArchive, setShowArchive] = useState(false);
  const [archiveLoaded, setArchiveLoaded] = useState(false);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);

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
        setArchivedLeads([]);
        setPhotos([]);
        setShowArchive(false);
        setArchiveLoaded(false);
        setSelectedLeadIds([]);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
      style.remove();
    };
  }, []);

  useEffect(() => {
    if (!showArchive || archiveLoaded || !user) return;
    let active = true;
    supabase
      .from("leads")
      .select("*")
      .eq("user_id", user.id)
      .not("archived_at", "is", null)
      .order("archived_at", { ascending: false })
      .then(({ data, error: archiveError }) => {
        if (!active) return;
        if (archiveError) {
          setError("Ошибка загрузки архива: " + archiveError.message);
        } else {
          setArchivedLeads(data || []);
          setArchiveLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [showArchive, archiveLoaded, user]);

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
      setError("Профиль бизнеса не найден.");
      setLoading(false);
      return;
    }

    setProfile(currentProfile as Profile);
    setSelectedTheme(
      currentProfile.theme_id ||
        currentProfile.design_theme ||
        `${getThemeGroup(currentProfile.business_type)}-1`
    );

    const teamResult = await supabase
      .from("team_members")
      .select("*")
      .eq("business_id", currentProfile.id)
      .order("created_at");

    if (teamResult.error) setError("Ошибка загрузки команды: " + teamResult.error.message);
    const loadedMembers: Member[] = teamResult.data || [];
    setMembers(loadedMembers);
    const memberIds = loadedMembers.map((m) => m.id);

    const [serviceResult, scheduleResult, leadResult, photoResult] = await Promise.all([
      supabase.from("services").select("*").eq("business_id", currentProfile.id).order("created_at"),
      memberIds.length
        ? supabase.from("staff_schedule").select("*").in("staff_id", memberIds)
        : Promise.resolve({ data: [] as Schedule[], error: null }),
      supabase
        .from("leads")
        .select("*")
        .eq("user_id", currentUser.id)
        .is("archived_at", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("business_photos")
        .select("*")
        .eq("business_id", currentProfile.id)
        .order("is_cover", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

    if (serviceResult.error) setError("Ошибка загрузки услуг: " + serviceResult.error.message);
    else setServices(serviceResult.data || []);

    if (scheduleResult.error) setError("Ошибка загрузки расписания: " + scheduleResult.error.message);
    else setSchedules(scheduleResult.data || []);

    if (leadResult.error) setError("Ошибка загрузки заявок: " + leadResult.error.message);
    else setLeads(leadResult.data || []);

    if (photoResult.error) {
      console.warn("Ошибка загрузки фото:", photoResult.error.message);
      setPhotos([]);
    } else {
      setPhotos(photoResult.data || []);
    }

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

  async function logout() {
    setBusy(true);
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) setError("Не удалось выйти: " + logoutError.message);
    setBusy(false);
  }

  async function saveTheme(themeId: string) {
    if (!profile) return;
    setBusy(true);
    setError("");
    setNotice("");

    const { data: updated, error: updateError } = await supabase
      .from("business_profiles")
      .update({ theme_id: themeId, design_theme: themeId })
      .eq("id", profile.id)
      .select()
      .single();

    if (updateError) {
      setError("Не удалось сохранить тему: " + updateError.message);
    } else if (!updated) {
      setError("Тема не сохранена: нет прав на обновление профиля. Проверь RLS в Supabase.");
    } else {
      setSelectedTheme(themeId);
      setProfile({ ...profile, theme_id: themeId, design_theme: themeId });
      setNotice("Оформление сохранено! Обнови публичную страницу, чтобы увидеть изменения.");
    }
    setBusy(false);
  }

  async function uploadPhotos(files: FileList) {
    if (!profile || !user) return;
    const fileArray = Array.from(files);
    if (!fileArray.length) return;

    setUploading(true);
    setError("");
    setNotice("");

    let successCount = 0;
    let skippedCount = 0;
    const newPhotos: BusinessPhoto[] = [];
    let localPhotos = [...photos];

    for (const file of fileArray) {
      if (!ALLOWED_MIME.includes(file.type)) {
        skippedCount++;
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        skippedCount++;
        continue;
      }

      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeExt = ALLOWED_EXT.includes(ext) ? ext : "jpg";
      const path = `${user.id}/${profile.id}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${safeExt}`;

      const { error: uploadError } = await supabase.storage
        .from("business-photos")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        console.warn("Ошибка загрузки файла:", uploadError.message);
        skippedCount++;
        continue;
      }

      const { data: urlData } = supabase.storage
        .from("business-photos")
        .getPublicUrl(path);

      const { data: inserted, error: insertError } = await supabase
        .from("business_photos")
        .insert({
          business_id: profile.id,
          url: urlData.publicUrl,
          category: photoCategory,
          is_cover: localPhotos.length === 0,
          is_public: true,
          sort_order: localPhotos.length,
        })
        .select()
        .single();

      if (insertError) {
        console.warn("Ошибка сохранения фото:", insertError.message);
        skippedCount++;
        continue;
      }

      newPhotos.push(inserted);
      localPhotos = [inserted, ...localPhotos];
      successCount++;
    }

    setPhotos(localPhotos);
    if (successCount > 0 && skippedCount > 0) {
      setNotice(`Загружено: ${successCount}. Пропущено: ${skippedCount} (тип или размер не подходят).`);
    } else if (successCount > 0) {
      setNotice(`Загружено фото: ${successCount}.`);
    } else if (skippedCount > 0) {
      setError("Файлы не загружены: неподходящий тип или размер больше 10 МБ.");
    }

    setUploading(false);
  }

  async function deletePhoto(photoItem: BusinessPhoto) {
    if (!window.confirm("Удалить это фото? Действие нельзя отменить.")) return;
    setBusy(true);

    const { error: deleteError } = await supabase
      .from("business_photos")
      .delete()
      .eq("id", photoItem.id);

    if (deleteError) {
      setError("Не удалось удалить фото: " + deleteError.message);
    } else {
      const pathMatch = photoItem.url.match(/\/business-photos\/(.+)$/);
      if (pathMatch) {
        await supabase.storage.from("business-photos").remove([pathMatch[1]]);
      }
      setPhotos(photos.filter((p) => p.id !== photoItem.id));
      setNotice("Фото удалено.");
    }
    setBusy(false);
  }

  async function setCoverPhoto(photoItem: BusinessPhoto) {
    if (!profile) return;
    setBusy(true);

    const { error: clearError } = await supabase
      .from("business_photos")
      .update({ is_cover: false })
      .eq("business_id", profile.id);

    if (clearError) {
      setError("Не удалось обновить обложку: " + clearError.message);
      setBusy(false);
      return;
    }

    const { error: setError2 } = await supabase
      .from("business_photos")
      .update({ is_cover: true })
      .eq("id", photoItem.id);

    if (setError2) {
      setError("Не удалось установить обложку: " + setError2.message);
    } else {
      setPhotos(photos.map((p) => ({ ...p, is_cover: p.id === photoItem.id })));
      setNotice("Обложка обновлена.");
    }
    setBusy(false);
  }

  async function togglePhotoVisibility(photoItem: BusinessPhoto) {
    setBusy(true);
    const { error: updateError } = await supabase
      .from("business_photos")
      .update({ is_public: !photoItem.is_public })
      .eq("id", photoItem.id);

    if (updateError) {
      setError("Не удалось обновить видимость: " + updateError.message);
    } else {
      setPhotos(
        photos.map((p) => (p.id === photoItem.id ? { ...p, is_public: !p.is_public } : p))
      );
      setNotice(photoItem.is_public ? "Фото скрыто с публичной страницы." : "Фото снова видно.");
    }
    setBusy(false);
  }

  async function archiveLead(lead: Lead) {
    if (!window.confirm(`Переместить заявку ${lead.name} в архив?`)) return;
    const archivedAt = new Date().toISOString();
    const { error: updateError } = await supabase
      .from("leads")
      .update({ archived_at: archivedAt })
      .eq("id", lead.id)
      .eq("user_id", user?.id);

    if (updateError) {
      setError("Не удалось архивировать заявку: " + updateError.message);
    } else {
      setLeads((old) => old.filter((item) => item.id !== lead.id));
      if (archiveLoaded) {
        setArchivedLeads((old) => [{ ...lead, archived_at: archivedAt }, ...old]);
      }
      setNotice("Заявка перемещена в архив.");
    }
  }

  async function restoreLead(lead: Lead) {
    if (!window.confirm(`Восстановить заявку ${lead.name}?`)) return;
    const { error: updateError } = await supabase
      .from("leads")
      .update({ archived_at: null })
      .eq("id", lead.id)
      .eq("user_id", user?.id);

    if (updateError) {
      setError("Не удалось восстановить заявку: " + updateError.message);
    } else {
      setArchivedLeads((old) => old.filter((item) => item.id !== lead.id));
      setLeads((old) => [{ ...lead, archived_at: null }, ...old]);
      setSelectedLeadIds((old) => old.filter((id) => id !== lead.id));
      setNotice("Заявка восстановлена.");
    }
  }

  async function deleteLeadForever(lead: Lead) {
    if (
      !window.confirm(
        `Удалить заявку ${lead.name} навсегда? Это действие нельзя отменить.`
      )
    )
      return;

    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .eq("id", lead.id)
      .eq("user_id", user?.id);

    if (deleteError) {
      setError("Не удалось удалить заявку: " + deleteError.message);
    } else {
      setLeads((old) => old.filter((item) => item.id !== lead.id));
      setArchivedLeads((old) => old.filter((item) => item.id !== lead.id));
      setSelectedLeadIds((old) => old.filter((id) => id !== lead.id));
      setNotice("Заявка удалена навсегда.");
    }
  }

  function toggleLeadSelection(leadId: string) {
    setSelectedLeadIds((old) =>
      old.includes(leadId) ? old.filter((id) => id !== leadId) : [...old, leadId]
    );
  }

  function toggleSelectAllArchived() {
    if (!archivedLeads.length) return;
    const allSelected = archivedLeads.every((lead) => selectedLeadIds.includes(lead.id));
    if (allSelected) {
      setSelectedLeadIds((old) => old.filter((id) => !archivedLeads.some((l) => l.id === id)));
    } else {
      setSelectedLeadIds((old) => [
        ...new Set([...old, ...archivedLeads.map((lead) => lead.id)]),
      ]);
    }
  }

  async function deleteSelectedLeads() {
    if (!selectedLeadIds.length) return;
    if (
      !window.confirm(
        `Удалить выбранные заявки (${selectedLeadIds.length}) навсегда? Это действие нельзя отменить.`
      )
    )
      return;

    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .in("id", selectedLeadIds)
      .eq("user_id", user?.id);

    if (deleteError) {
      setError("Не удалось удалить заявки: " + deleteError.message);
    } else {
      setLeads((old) => old.filter((item) => !selectedLeadIds.includes(item.id)));
      setArchivedLeads((old) => old.filter((item) => !selectedLeadIds.includes(item.id)));
      setNotice(`Удалено заявок: ${selectedLeadIds.length}`);
      setSelectedLeadIds([]);
    }
  }

  async function deleteLeadsOlderThan(daysCount: number, label: string) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysCount);
    const iso = cutoff.toISOString();

    if (!window.confirm(`Удалить все архивные заявки старше ${label}? Это действие нельзя отменить.`))
      return;

    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .eq("user_id", user?.id)
      .not("archived_at", "is", null)
      .lt("archived_at", iso);

    if (deleteError) {
      setError("Не удалось удалить заявки: " + deleteError.message);
    } else {
      setArchivedLeads((old) =>
        old.filter((lead) => !lead.archived_at || lead.archived_at >= iso)
      );
      setSelectedLeadIds((old) =>
        old.filter(
          (id) => !archivedLeads.some((l) => l.id === id && l.archived_at && l.archived_at < iso)
        )
      );
      setNotice(`Удалены архивные заявки старше ${label}.`);
    }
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
        if (relationError)
          setError("Сотрудник добавлен, но услуги не назначены: " + relationError.message);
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

    if (insertError) setError("Не удалось добавить услугу: " + insertError.message);
    else {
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

  async function copyPublicLink() {
    if (!profile?.slug) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/b/${profile.slug}`);
      setNotice("Публичная ссылка скопирована!");
      setError("");
    } catch {
      setError("Не удалось скопировать ссылку. Скопируй её вручную.");
    }
  }

  const currencySymbol =
    currencies.find((c) => c.code === (profile?.currency || "EUR"))?.symbol || "€";
  const group = getThemeGroup(profile?.business_type || "");
  const seeds = themeSeeds[group] || [];
  const themes: Theme[] = seeds.map((seed, index) => ({
    id: `${group}-${index + 1}`,
    ...seed,
  }));
  const currentTheme =
    themes.find((theme) => theme.id === selectedTheme) || themes[0] || FALLBACK_THEME;

  const nav = [
    { id: "home", label: "Обзор", icon: "⌂" },
    { id: "team", label: "Команда", icon: "♙" },
    { id: "services", label: "Услуги", icon: "◇" },
    { id: "schedule", label: "График", icon: "▦" },
    { id: "photos", label: "Фото", icon: "▣" },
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
          <div className="brand">
            BizPilot<span> AI</span>
          </div>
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
                <input
                  required
                  value={formProfile.owner_name}
                  onChange={(e) => setFormProfile({ ...formProfile, owner_name: e.target.value })}
                  placeholder="Имя и фамилия"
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
                  placeholder="+..."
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
            <span className="muted">{isRegister ? "Уже есть аккаунт?" : "Нет аккаунта?"}</span>{" "}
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
          <p className="muted">Выйдите из аккаунта и войдите снова.</p>
          {error && <div className="error">{error}</div>}
          <button className="primary" onClick={logout}>
            Выйти из аккаунта
          </button>
        </div>
      </div>
    );
  }

  const allArchivedSelected =
    archivedLeads.length > 0 && archivedLeads.every((lead) => selectedLeadIds.includes(lead.id));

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
            onClick={() => {
              setSection(item.id);
              setError("");
              setNotice("");
            }}
          >
            {item.icon}　{item.label}
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="nav-label">Аккаунт</div>
          <button className="nav-btn" onClick={logout}>
            ↪　Выйти из аккаунта
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <small>Панель управления</small>
            <div style={{ fontWeight: 800, marginTop: 4 }}>{profile.business_name}</div>
          </div>
          <button className="secondary" onClick={logout} disabled={busy}>
            ↪ Выйти
          </button>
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
                <div className="stat-label">Новые заявки</div>
                <div className="stat-number">{leads.length}</div>
              </div>
              <div className="stat">
                <div className="stat-label">В архиве</div>
                <div className="stat-number">{archivedLeads.length}</div>
              </div>
            </div>

            <section className="panel">
              <h2>Публичная страница бизнеса</h2>
              <p className="muted">
                Страница для клиентов с информацией о компании, услугах и команде.
              </p>
              {profile.slug ? (
                <>
                  <div
                    style={{
                      padding: 14,
                      background: "#f1f5ff",
                      borderRadius: 12,
                      wordBreak: "break-all",
                      color: "#315eb8",
                      fontWeight: 700,
                      marginTop: 15,
                    }}
                  >
                    {window.location.origin}/b/{profile.slug}
                  </div>
                  <div className="actions">
                    <a
                      className="primary"
                      href={`/b/${profile.slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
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
              <h2>Заявки клиентов · {leads.length}</h2>
              <p className="muted" style={{ fontSize: 13, marginTop: -6 }}>
                Активные заявки. Архивные заявки можно удалить вручную — по одной, выбранные или
                старше указанного срока.
              </p>
              {leads.length === 0 ? (
                <div className="empty">Новых заявок пока нет.</div>
              ) : (
                leads.map((lead) => (
                  <div className="lead" key={lead.id}>
                    <div className="lead-row">
                      <div className="lead-body">
                        <strong>{lead.name}</strong>
                        <small>
                          {lead.phone || "Телефон не указан"} · {lead.status || "Без статуса"} ·{" "}
                          {new Date(lead.created_at).toLocaleString("ru-RU")}
                        </small>
                        {lead.message && <p>{lead.message}</p>}
                        <div className="actions">
                          <button className="secondary" onClick={() => archiveLead(lead)}>
                            В архив
                          </button>
                          <button className="danger" onClick={() => deleteLeadForever(lead)}>
                            Удалить навсегда
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}

              <div style={{ marginTop: 15 }}>
                <button className="secondary" onClick={() => setShowArchive(!showArchive)}>
                  {showArchive ? "Скрыть архив" : `Открыть архив (${archivedLeads.length})`}
                </button>
              </div>

              {showArchive && (
                <div style={{ marginTop: 15 }}>
                  <h3>Архив заявок</h3>
                  <p className="muted" style={{ fontSize: 12 }}>
                    Заявки хранятся, пока вы их не удалите вручную. Можно удалить одну, несколько
                    выбранных или все старше указанного срока.
                  </p>

                  {!archiveLoaded ? (
                    <div className="empty">Загружаем архив…</div>
                  ) : archivedLeads.length === 0 ? (
                    <div className="empty">Архив пуст.</div>
                  ) : (
                    <>
                      <div className="archive-toolbar">
                        <label
                          style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}
                        >
                          <input
                            type="checkbox"
                            checked={allArchivedSelected}
                            onChange={toggleSelectAllArchived}
                          />
                          <span>Выбрать все</span>
                        </label>
                        <span className="label">
                          Выбрано:{" "}
                          {
                            selectedLeadIds.filter((id) =>
                              archivedLeads.some((l) => l.id === id)
                            ).length
                          }
                        </span>
                        <button
                          className="danger"
                          onClick={deleteSelectedLeads}
                          disabled={
                            selectedLeadIds.filter((id) =>
                              archivedLeads.some((l) => l.id === id)
                            ).length === 0
                          }
                        >
                          Удалить выбранные
                        </button>
                        <span className="label">Быстрое удаление:</span>
                        <button
                          className="danger"
                          onClick={() => deleteLeadsOlderThan(1, "вчерашнего дня")}
                        >
                          Старше 1 дня
                        </button>
                        <button
                          className="danger"
                          onClick={() => deleteLeadsOlderThan(30, "месяца")}
                        >
                          Старше месяца
                        </button>
                        <button
                          className="danger"
                          onClick={() => deleteLeadsOlderThan(90, "90 дней")}
                        >
                          Старше 90 дней
                        </button>
                      </div>

                      {archivedLeads.map((lead) => (
                        <div className="lead" key={lead.id}>
                          <div className="lead-row">
                            <input
                              type="checkbox"
                              checked={selectedLeadIds.includes(lead.id)}
                              onChange={() => toggleLeadSelection(lead.id)}
                            />
                            <div className="lead-body">
                              <strong>{lead.name}</strong>
                              <small>
                                {lead.phone || "Телефон не указан"} · В архиве с{" "}
                                {lead.archived_at
                                  ? new Date(lead.archived_at).toLocaleString("ru-RU")
                                  : "—"}
                              </small>
                              {lead.message && <p>{lead.message}</p>}
                              <div className="actions">
                                <button className="secondary" onClick={() => restoreLead(lead)}>
                                  Восстановить
                                </button>
                                <button
                                  className="danger"
                                  onClick={() => deleteLeadForever(lead)}
                                >
                                  Удалить навсегда
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {section === "photos" && (
          <>
            <section className="panel">
              <h2>Загрузить фото</h2>
              <p className="muted">
                Добавьте фотографии интерьера, работ или команды. Первое фото автоматически
                станет обложкой. Максимальный размер файла — 10 МБ.
              </p>

              <div className="field">
                <label>Категория</label>
                <select
                  value={photoCategory}
                  onChange={(e) => setPhotoCategory(e.target.value)}
                >
                  <option value="general">Общее</option>
                  <option value="interior">Интерьер</option>
                  <option value="works">Работы</option>
                  <option value="team">Команда</option>
                  <option value="exterior">Экстерьер</option>
                </select>
              </div>

              <div className="field">
                <label>Файлы изображений (можно несколько)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={uploading || busy}
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files.length) {
                      uploadPhotos(files);
                      e.target.value = "";
                    }
                  }}
                />
              </div>

              {uploading && <div className="success">Загружаем фото…</div>}
            </section>

            <section className="panel">
              <h2>Фотографии · {photos.length}</h2>

              {photos.length === 0 ? (
                <div className="empty">Фотографий пока нет. Загрузите первое фото выше.</div>
              ) : (
                <div className="photo-grid">
                  {photos.map((photoItem) => (
                    <div key={photoItem.id} className="photo-card">
                      <div
                        className="photo-preview"
                        style={{ backgroundImage: `url("${photoItem.url}")` }}
                      >
                        {photoItem.is_cover && (
                          <span className="photo-badge">Обложка</span>
                        )}
                        {!photoItem.is_public && (
                          <span className="photo-badge photo-badge-hidden">Скрыто</span>
                        )}
                      </div>

                      <div className="photo-meta">
                        <span className="badge">{photoItem.category}</span>
                      </div>

                      <div className="actions">
                        {!photoItem.is_cover && (
                          <button
                            className="secondary"
                            onClick={() => setCoverPhoto(photoItem)}
                            disabled={busy}
                          >
                            Сделать обложкой
                          </button>
                        )}
                        <button
                          className="secondary"
                          onClick={() => togglePhotoVisibility(photoItem)}
                          disabled={busy}
                        >
                          {photoItem.is_public ? "Скрыть" : "Показать"}
                        </button>
                        <button
                          className="danger"
                          onClick={() => deletePhoto(photoItem)}
                          disabled={busy}
                        >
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

        {section === "design" && (
          <section className="panel">
            <h2>Оформление бизнеса</h2>
            <p className="muted">
              Пять визуальных вариантов, подобранных именно для вашей отрасли. Выберите
              понравившуюся фотографию и стиль.
            </p>
            <div style={{ fontSize: 12, color: "#8993a5", marginTop: 10 }}>
              {profile.business_type || "Общий бизнес"} · {themes.length} вариантов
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
                    style={{ backgroundImage: `url("${theme.image}")` }}
                  >
                    <div className="theme-preview-brand">
                      {profile.business_name.toUpperCase()}
                    </div>
                    <div className="theme-preview-title">{theme.name}</div>
                    <div className="theme-preview-bottom">
                      <span>DISCOVER · BOOK · ENJOY</span>
                      <span>✦</span>
                    </div>
                  </div>
                  <div className="theme-name">{theme.name}</div>
                  <p className="theme-description">{theme.description}</p>
                  <div style={{ display: "flex", gap: 6, margin: "8px 2px" }}>
                    {theme.colors.map((color, i) => (
                      <span
                        key={i}
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 50,
                          background: color,
                          border: "1px solid #00000018",
                        }}
                      />
                    ))}
                  </div>
                  <div className="theme-select-label">
                    {selectedTheme === theme.id ? "✓ ВЫБРАНА" : "ВЫБРАТЬ ЭТУ ТЕМУ"}
                  </div>
                </button>
              ))}
            </div>
            <div
              style={{
                marginTop: 22,
                padding: 17,
                borderRadius: 14,
                background: "#f5f7fb",
                border: "1px solid #e8edf5",
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: 7 }}>
                Выбранный дизайн: {currentTheme.name}
              </div>
              <div className="muted" style={{ fontSize: 13 }}>
                {currentTheme.description}
              </div>
              <button
                className="primary"
                style={{ marginTop: 17, width: "100%" }}
                disabled={busy}
                onClick={() => saveTheme(selectedTheme)}
              >
                {busy ? "Сохраняем…" : "Сохранить оформление"}
              </button>
            </div>
          </section>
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
              <p className="muted">Настройте рабочие часы и выходные для специалистов.</p>
              {members.length === 0 ? (
                <div className="empty">Сначала добавьте сотрудников в разделе «Команда».</div>
              ) : (
                <form onSubmit={addSchedule}>
                  <div className="field">
                    <label>Сотрудник</label>
                    <select
                      required
                      value={scheduleStaff}
                      onChange={(e) => setScheduleStaff(e.target.value)}
                    >
                      <option value="">Выберите сотрудника</option>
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

        {section === "assistant" && (
          <section className="panel">
            <h2>AI-администратор</h2>
            <div className="chat-placeholder">
              <div style={{ fontSize: 34, color: "#527bc1" }}>✧</div>
              <h2 style={{ marginTop: 12 }}>Цифровой администратор</h2>
              <p className="muted">
                Здесь будут настраиваться ответы AI-администратора, консультации клиентов и
                приём заявок.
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
            onClick={() => {
              setSection(item.id);
              setError("");
              setNotice("");
            }}
          >
            <span style={{ fontSize: 20, lineHeight: 1.1 }}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
        <button onClick={logout}>
          <span style={{ fontSize: 20 }}>↪</span>
          <span>Выход</span>
        </button>
      </nav>
    </div>
  );
}
