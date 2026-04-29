import { useState } from "react";

// ─── константы ────────────────────────────────────────────────────────────────

const POWER_OPTS   = ["до 15 кВт", "15–150 кВт", "свыше 150 кВт"];
const APPLIC_OPTS  = ["Физлицо", "Юрлицо", "ИП"];

// Шаблоны (из библиотеки)
const TEMPLATES = [
  { id:1, name:"ТУ физлицо до 15 кВт",       type:"ТУ",      power:"до 15 кВт",   applicant:"Физлицо", льготная:false, version:"v2", fileName:"ТУ_физ_v2.docx",       primary:true  },
  { id:2, name:"ТУ льготные физлицо до 15",   type:"ТУ",      power:"до 15 кВт",   applicant:"Физлицо", льготная:true,  version:"v2", fileName:"ТУ_льгот_физ_v2.docx", primary:false },
  { id:3, name:"ТУ юрлицо 15–150 кВт",        type:"ТУ",      power:"15–150 кВт",  applicant:"Юрлицо",  льготная:false, version:"v1", fileName:"ТУ_юр_v1.docx",         primary:true  },
  { id:4, name:"ТУ ИП 15–150 кВт",            type:"ТУ",      power:"15–150 кВт",  applicant:"ИП",      льготная:false, version:"v1", fileName:"ТУ_ип_v1.docx",         primary:true  },
  { id:5, name:"ТУ юрлицо свыше 150 кВт",     type:"ТУ",      power:"свыше 150 кВт",applicant:"Юрлицо", льготная:false, version:"v1", fileName:"ТУ_юр_150_v1.docx",     primary:true  },
  { id:6, name:"Договор ТП физлицо до 15",    type:"Договор", power:"до 15 кВт",   applicant:"Физлицо", льготная:false, version:"v5", fileName:"Договор_физ_v5.docx",    primary:true  },
  { id:7, name:"Договор ТП юрлицо до 150",    type:"Договор", power:"15–150 кВт",  applicant:"Юрлицо",  льготная:false, version:"v2", fileName:"Договор_юр_v2.docx",     primary:true  },
  { id:8, name:"Договор ТП ИП до 150 кВт",    type:"Договор", power:"15–150 кВт",  applicant:"ИП",      льготная:false, version:"v1", fileName:"Договор_ип_v1.docx",     primary:true  },
  { id:9, name:"Договор ТП юрлицо 150+",      type:"Договор", power:"свыше 150 кВт",applicant:"Юрлицо", льготная:false, version:"v1", fileName:"Договор_юр_150_v1.docx", primary:true  },
];

// ─── справочник типов оплаты (p_PaymentTypeTP) ───────────────────────────────

const PAYMENT_TYPES = [
  { code:1,  name:"Единовременный платёж",                    shares:null    },
  { code:2,  name:"Оплата по этапам 10%-30%-20%-30%-10%",     shares:[10,30,20,30,10] },
  { code:3,  name:"Оплата по этапам 15%-30%-45%-10%",         shares:[15,30,45,10]    },
  { code:4,  name:"Беспроц. рассрочка 95% / 3 года",         shares:"manual" },
  { code:5,  name:"Предложение заявителя",                    shares:"manual" },
  { code:6,  name:"Рассрочка 90% / 3 года",                  shares:"manual" },
  { code:7,  name:"Оплата по этапам 15%-30%-35%-20%",         shares:[15,30,35,20]    },
  { code:8,  name:"Предложение по предоставлению рассрочки",  shares:"manual" },
  { code:9,  name:"Оплата по этапам 30%-60%-10%",             shares:[30,60,10]       },
  { code:10, name:"Оплата по этапам 10%-30%-60%",             shares:[10,30,60]       },
];

// ─── справочники мероприятий (из xlsx) ───────────────────────────────────────

const MEP_SO = [
  "Замену опоры №15 ВЛ-10 кВ Л-17-9 на ж/б опору с РЛНДЗ-10 кВ",
  "Строительство ЛЭП-0,4 кВ от опоры №5 ВЛ-0,4 кВ ф.- до границ земельного участка Заявителя; марку, сечение и способ прокладки линии определить при проектировании",
  "Строительство КЛ-0,4 кВ от опоры №5 ВЛ-0,4 кВ ф.-. Проектируемую КЛ-0,4 кВ выполнить методом ГНБ. Марку и сечение линии определить при проектировании",
  "Строительство ЛЭП-0,4 кВ от опоры № ВЛ-0,4 кВ ф.-; длину, марку, сечение и способ прокладки линии определить при проектировании",
  "Замену провода марки А-35 от РУ-0,4 кВ КТП- до опоры № ВЛ-0,4 кВ ф.-, на провод марки СИП-2",
  "Прокладку ВЛИ-0,4 кВ от РУ-0,4 кВ КТП- отдельным фидером по существующим опорам ВЛ-0,4 кВ ф.- до опоры № проводом марки СИП-2а 3*50+1*50мм2",
  "Подвес провода марки СИП-2а (без опор) от РУ-0,4 кВ КТП- по существующим опорам до опоры № ВЛ-0,4 кВ ф.-",
  "В РУ-0,4 кВ КТП- установку трёхфазного автоматического выключателя на 100 А",
  "Установку КТП-10/0,4 кВ, тип и мощность которой определить при проектировании",
  "Расчёт пропускной способности кабеля с учётом увеличения мощности объекта от РУ-0,4 кВ ТП-404 до ВРУ-0,4 кВ объекта, при необходимости заменить на кабель большим сечением",
  "Строительство ЛЭП-10 кВ от опоры № ВЛ-10 кВ Л- до РУ-10 кВ проектируемой КТП-10/0,4 кВ; марку, сечение и способ прокладки линии определить при проектировании",
  "Установить на границе балансовой принадлежности сторон прибор учета (в соответствии с требованиями постановления Правительства РФ от 04.05.2012 № 442)",
  "Установить на границе балансовой принадлежности сторон сертифицированный щит учета c прибором учета с вводным трехфазным трехполюсным автоматическим выключателем на Iн=40 А и отходящим на Iн=32 А",
  "Демонтировать однофазный прибор учета электроэнергии",
  "Реконструкция ВЛ-0,4 кВ ф.- от ТП-",
  "Замену трансформатора ТМ- кВА в ТП- на трансформатор ТМ-400 кВА",
  "Установить на опоре № ВЛ-0,4 кВ ф.- бокс с отходящим автоматическим выключателем на А.",
  "В боксе на опоре № ВЛ-0,4 кВ ф.- замену автоматического выключателя А на А.",
];

const MEP_ZAY = [
  "Прокладку КЛ-0,22 кВ от ВРУ-0,4 кВ жилого дома по пер. Мартьянова, 45 до ВРУ-0,22 кВ объекта; марку, сечение и способ прокладки кабеля определить при проектировании",
  "Замену КЛ-0,22 кВ от кабельных наконечников от ВРУ-0,4 кВ жилого дома до ВРУ-0,4 кВ объекта на КЛ-0,4 кВ; марку, сечение и способ прокладки линии определить при проектировании",
  "Установить в ВРУ-0,22 кВ объекта прибор учета с вводным однофазным двухполюсным автоматическим выключателем на Iн= А с возможностью опломбирования",
  "Установить в ВРУ-0,4 кВ объекта прибор учета с вводным трехфазным трехполюсным автоматическим выключателем на Iн= А с возможностью опломбирования",
  "Установить на границе балансовой принадлежности сторон сертифицированный щит учета c прибором учета и вводным однофазным двухполюсным автоматическим выключателем",
  "Установить на границе балансовой принадлежности сторон сертифицированный щит учета c прибором учета и вводным трехфазным трехполюсным автоматическим выключателем",
  "Расчёт пропускной способности кабеля с учётом увеличения мощности объекта, при необходимости заменить на кабель большим сечением",
  "На вводе в ВРУ-0,4 кВ объекта установить реверсивный рубильник для осуществления перехода между первичной и альтернативной системами подачи питания",
  "Разработать проектную документацию в границах земельного участка Заявителя согласно обязательствам, предусмотренным техническими условиями",
  "Согласовать проект с АО «СК Алтайкрайэнерго» (656002, г. Барнаул, ул. Воровского, 163) до начала строительства объекта",
  "Согласование проекта с АО «СК Алтайкрайэнерго» (656002, г. Барнаул, ул. Воровского, 163) осуществляется в инициативном порядке",
  "Обеспечить наличие электрически связанного кабеля или СИП с энергопринимающим устройством для осуществления подключения к опоре ВЛ-0,4 кВ",
  "Демонтировать однофазный прибор учета электроэнергии",
  "Выполнить комплекс технических и организационных мероприятий, обеспечивающих самостоятельное осуществление фактического присоединения объекта к электрическим сетям",
  "Обеспечить возможность опломбирования электрооборудования от границы балансовой принадлежности до прибора учёта электроэнергии",
  "В проекте предусмотреть расчёт tgФи; при превышении tgФи=0,35 предусмотреть установку компенсирующих устройств",
  "В проекте предусмотреть расчёт tgФи; при превышении tgФи=0,4 предусмотреть установку компенсирующих устройств",
];

const MEP_STD = [
  "Электромонтажные работы и допуск в эксплуатацию выполнить в соответствии с ПУЭ, ПТЭЭП",
  "Подключение дополнительной нагрузки, сверх указанной в настоящих ТУ, а также увеличение номинальных значений токов плавких вставок — запрещается",
  "Потребителю, перед и в процессе эксплуатации, необходимо проводить измерения и испытания электроустановок в соответствии с требованиями «Норм испытания электрооборудования»",
  "Питание стационарных электроприёмников следует выполнять трёхпроводной линией, сечение и марку которой определить при проектировании",
  "На вводе в здание установить ограничитель импульсных перенапряжений",
  "Запрещается подключать субабонентов без разрешения АО «СК Алтайкрайэнерго»",
  "Указанная точка присоединения является условной и окончательно фиксируется в документах о технологическом присоединении",
  "Настоящие технические условия могут быть приняты к исполнению в случае заключения договора об осуществлении технологического присоединения сторонами",
  "Оснастить объекты электросетевого хозяйства необходимыми устройствами защиты и автоматики в соответствии с действующей НТД РФ",
  "Все электрооборудование должно соответствовать ГОСТам и быть промышленного изготовления",
];

const MEP_ADD = [
  "Одним из возможных к установке является прибор учета марки РиМ 129.03.ВКЗ",
  "Одним из возможных к установке является прибор учета марки РиМ 489.19.ВКЗ",
  "ТУ № ___ от ___ аннулировать",
  "ТУ — приложение №2 к договору об осуществлении технологического присоединения аннулировать",
  "Объекты электросетевого хозяйства АО «СК Алтайкрайэнерго» на уровне напряжения 0,4 кВ и ниже находятся на расстоянии менее 300 метров от границ участка заявителя",
  "Объекты электросетевого хозяйства АО «СК Алтайкрайэнерго» на уровне напряжения 0,4 кВ и ниже находятся на расстоянии менее 500 метров от границ участка заявителя",
];

// ─── компонент мультиселекта ──────────────────────────────────────────────────

function MultiSelect({ options, selected, onChange, placeholder, error }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useState(() => ({ current: null }))[0];

  const filtered = options.filter(o =>
    o.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (item) => {
    if (selected.includes(item)) onChange(selected.filter(i => i !== item));
    else onChange([...selected, item]);
  };

  // Закрытие по клику снаружи
  const containerRef = { current: null };

  return (
    <div style={{ position:"relative" }} ref={r => containerRef.current = r}>
      {/* Триггер */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          minHeight:34, padding:"5px 10px", border:`1px solid ${error?"#ff4d4f":open?"#1677ff":"#d9d9d9"}`,
          borderRadius:6, background:"#fff", cursor:"pointer", display:"flex", alignItems:"flex-start",
          justifyContent:"space-between", gap:6, boxSizing:"border-box",
          boxShadow: open ? "0 0 0 2px rgba(22,119,255,0.1)" : "none",
        }}
      >
        <div style={{ flex:1, display:"flex", flexWrap:"wrap", gap:4 }}>
          {selected.length === 0 ? (
            <span style={{ fontSize:13, color:"#bfbfbf", lineHeight:"22px" }}>{placeholder}</span>
          ) : (
            selected.map(item => (
              <span key={item} style={{ display:"inline-flex", alignItems:"center", gap:3, fontSize:11, background:"#e6f4ff", color:"#1677ff", borderRadius:3, padding:"2px 6px", lineHeight:1.4 }}>
                <span style={{ maxWidth:240, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.length > 50 ? item.slice(0, 50) + "…" : item}</span>
                <span
                  style={{ cursor:"pointer", fontWeight:700, fontSize:12, lineHeight:1 }}
                  onClick={e => { e.stopPropagation(); toggle(item); }}
                >×</span>
              </span>
            ))
          )}
        </div>
        <span style={{ fontSize:10, color:"#8c8c8c", lineHeight:"22px", flexShrink:0 }}>{open ? "▲" : "▼"}</span>
      </div>

      {/* Дропдаун */}
      {open && (
        <div style={{
          position:"absolute", top:"calc(100% + 4px)", left:0, right:0, zIndex:500,
          background:"#fff", border:"1px solid #d9d9d9", borderRadius:6,
          boxShadow:"0 4px 16px rgba(0,0,0,0.12)", maxHeight:260, display:"flex", flexDirection:"column",
        }}>
          {/* Поиск */}
          <div style={{ padding:"8px 10px", borderBottom:"1px solid #f0f0f0" }}>
            <input
              autoFocus
              style={{ width:"100%", padding:"5px 8px", border:"1px solid #d9d9d9", borderRadius:4, fontSize:12, outline:"none", boxSizing:"border-box" }}
              placeholder="Поиск..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onClick={e => e.stopPropagation()}
            />
          </div>
          {/* Список */}
          <div style={{ overflowY:"auto", flex:1 }}>
            {filtered.length === 0 ? (
              <div style={{ padding:"10px 12px", fontSize:12, color:"#8c8c8c" }}>Ничего не найдено</div>
            ) : filtered.map(item => {
              const checked = selected.includes(item);
              return (
                <div
                  key={item}
                  onClick={e => { e.stopPropagation(); toggle(item); }}
                  style={{ padding:"7px 12px", fontSize:12, cursor:"pointer", display:"flex", alignItems:"flex-start", gap:8, background:checked?"#f0f7ff":"#fff", lineHeight:1.4 }}
                  onMouseEnter={e => { if (!checked) e.currentTarget.style.background = "#fafafa"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = checked?"#f0f7ff":"#fff"; }}
                >
                  <div style={{ width:14, height:14, borderRadius:3, border:`1.5px solid ${checked?"#1677ff":"#d9d9d9"}`, background:checked?"#1677ff":"#fff", flexShrink:0, marginTop:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {checked && <span style={{ color:"#fff", fontSize:9, fontWeight:700 }}>✓</span>}
                  </div>
                  <span style={{ color:"#262626" }}>{item}</span>
                </div>
              );
            })}
          </div>
          {/* Счётчик + закрыть */}
          <div style={{ padding:"6px 10px", borderTop:"1px solid #f0f0f0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:11, color:"#8c8c8c" }}>Выбрано: {selected.length}</span>
            <button style={{ fontSize:11, color:"#1677ff", background:"none", border:"none", cursor:"pointer", padding:0 }} onClick={() => { setOpen(false); setSearch(""); }}>Готово</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Данные заявки (фиктивные)
const ZAYAVKA = {
  number: "188433",
  applicantType: "Физлицо",
  fio: "Смирнов Алексей Петрович",
  passport: "0420 123456, выдан ОУФМС по Алтайскому краю 12.05.2010",
  epuName: "Жилой дом (ВРУ-0,22 кВ)",
  objName: "Жилой дом",
  prevPower: "0",
  isBeneficiary: false,
  paymentCode: 1,
  yearIntro: "2026",
  inn: "",
  address: "656015, г. Барнаул, ул. Ленина, д. 42, кв. 7",
  objectAddress: "Алтайский край, Барнаульский р-н, с. Власиха, ул. Садовая, д. 14",
  power: "до 15 кВт",
  voltage: "0,4 кВ",
  reliability: "III",
  epgu: "4653508383",
};

// ─── стили ────────────────────────────────────────────────────────────────────

const s = {
  page: { fontFamily:"'Segoe UI', system-ui, sans-serif", background:"#f5f5f5", minHeight:"100vh", fontSize:13, color:"#262626" },
  header: { background:"#fff", borderBottom:"1px solid #e8e8e8", padding:"0 24px", display:"flex", alignItems:"center", gap:16, height:48 },
  logo: { display:"flex", alignItems:"center", gap:8, fontWeight:700, fontSize:15, color:"#1677ff" },
  breadcrumb: { fontSize:13, color:"#8c8c8c", display:"flex", alignItems:"center", gap:6 },
  body: { display:"flex", gap:0, minHeight:"calc(100vh - 48px)" },
  sidebar: { width:220, background:"#fff", borderRight:"1px solid #e8e8e8", padding:"20px 16px", flexShrink:0 },
  sideField: { marginBottom:14 },
  sideLabel: { fontSize:11, color:"#8c8c8c", marginBottom:3, textTransform:"uppercase", letterSpacing:"0.5px" },
  sideValue: { fontSize:13, color:"#262626", background:"#f5f5f5", border:"1px solid #e8e8e8", borderRadius:4, padding:"5px 8px" },
  main: { flex:1, padding:"24px 28px", minWidth:0 },
  tabs: { display:"flex", gap:0, borderBottom:"1px solid #e8e8e8", marginBottom:24, background:"#fff", margin:"-24px -28px 24px", padding:"0 28px" },
  tab: (active) => ({ padding:"12px 16px", fontSize:13, fontWeight:active?600:400, color:active?"#1677ff":"#595959", borderBottom:active?"2px solid #1677ff":"2px solid transparent", cursor:"pointer", whiteSpace:"nowrap", background:"none", border:"none", borderBottom:active?"2px solid #1677ff":"2px solid transparent" }),
  stage: { background:"#fff", borderRadius:8, border:"1px solid #e8e8e8", marginBottom:16, overflow:"hidden" },
  stageHead: (active) => ({ padding:"14px 18px", display:"flex", alignItems:"center", gap:12, borderBottom:active?"1px solid #e8e8e8":"none", background:active?"#fff":"#fafafa" }),
  stageDot: (status) => ({ width:22, height:22, borderRadius:"50%", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700,
    background: status==="done"?"#52c41a": status==="active"?"#1677ff":"#d9d9d9",
    color: status==="done"||status==="active"?"#fff":"#8c8c8c" }),
  stageBody: { padding:"16px 18px 18px 52px" },
  docSlot: { marginBottom:12, padding:"12px 14px", borderRadius:6, border:"1px solid #e8e8e8", background:"#fafafa" },
  docSlotFilled: { marginBottom:12, padding:"12px 14px", borderRadius:6, border:"1px solid #b7eb8f", background:"#f6ffed" },
  docSlotTitle: { fontWeight:500, fontSize:13, marginBottom:3, color:"#262626" },
  docSlotSub: { fontSize:12, color:"#8c8c8c", marginBottom:8 },
  docSlotActions: { display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" },
  fileChip: { display:"inline-flex", alignItems:"center", gap:5, fontSize:12, color:"#1677ff", background:"#e6f4ff", borderRadius:4, padding:"2px 8px", cursor:"pointer" },
  btn: (v, extra={}) => ({
    display:"inline-flex", alignItems:"center", gap:5, padding:"5px 13px", borderRadius:6,
    fontSize:12, fontWeight:500, cursor:"pointer", border:"1px solid transparent",
    background: v==="p"?"#1677ff": v==="d"?"#fff": v==="g"?"#fff":"#ff4d4f",
    color:      v==="p"?"#fff":    v==="d"?"#262626": v==="g"?"#52c41a":"#fff",
    borderColor:v==="p"?"#1677ff": v==="d"?"#d9d9d9": v==="g"?"#b7eb8f":"#ff4d4f",
    ...extra,
  }),
  // Modal constructor
  cOverlay: { position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:1000, display:"flex", alignItems:"flex-start", justifyContent:"center", overflowY:"auto", padding:"32px 16px" },
  cModal: { background:"#fff", borderRadius:8, width:640, boxShadow:"0 8px 40px rgba(0,0,0,0.18)", display:"flex", flexDirection:"column", flexShrink:0, marginBottom:32 },
  cHead: { padding:"16px 20px", borderBottom:"1px solid #e8e8e8", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 },
  cBody: { padding:"20px", overflowY:"visible" },
  cFoot: { padding:"14px 20px", borderTop:"1px solid #e8e8e8", display:"flex", justifyContent:"flex-end", gap:8 },
  // read-only field
  inputRO: { width:"100%", padding:"6px 10px", border:"1px solid #e8e8e8", borderRadius:6, fontSize:13, color:"#595959", background:"#f5f5f5", boxSizing:"border-box" },
  // Form
  formSection: { marginBottom:20 },
  sectionTitle: { fontSize:12, fontWeight:600, color:"#8c8c8c", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:12, paddingBottom:8, borderBottom:"1px solid #f0f0f0" },
  formRow: { marginBottom:12 },
  label: { display:"block", fontSize:12, fontWeight:500, color:"#595959", marginBottom:5 },
  labelReq: { color:"#ff4d4f", marginLeft:2 },
  input: { width:"100%", padding:"6px 10px", border:"1px solid #d9d9d9", borderRadius:6, fontSize:13, color:"#262626", outline:"none", boxSizing:"border-box", background:"#fff" },
  inputErr: { borderColor:"#ff4d4f" },
  select: { width:"100%", padding:"6px 10px", border:"1px solid #d9d9d9", borderRadius:6, fontSize:13, color:"#262626", outline:"none", background:"#fff", cursor:"pointer", boxSizing:"border-box" },
  errMsg: { fontSize:11, color:"#ff4d4f", marginTop:3 },
  // Template picker
  tplBox: { border:"1px solid #e8e8e8", borderRadius:6, padding:"10px 12px", background:"#fafafa", marginBottom:12 },
  tplName: { fontSize:13, fontWeight:500, color:"#262626" },
  tplMeta: { fontSize:11, color:"#8c8c8c", marginTop:2 },
  tplLink: { fontSize:12, color:"#1677ff", cursor:"pointer", marginTop:4, display:"inline-block" },
  // Modal
  overlay: { position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", zIndex:2000, display:"flex", alignItems:"center", justifyContent:"center" },
  modal: { background:"#fff", borderRadius:8, width:420, boxShadow:"0 8px 32px rgba(0,0,0,0.18)", overflow:"hidden" },
  mHead: { padding:"14px 18px", borderBottom:"1px solid #e8e8e8", fontWeight:600, fontSize:14 },
  mBody: { padding:"16px 18px", fontSize:13, color:"#595959", lineHeight:1.6 },
  mFoot: { padding:"12px 18px", borderTop:"1px solid #e8e8e8", display:"flex", justifyContent:"flex-end", gap:8 },
  // template select modal
  tplRow: (selected) => ({ padding:"10px 12px", borderRadius:6, border:`1px solid ${selected?"#1677ff":"#e8e8e8"}`, background:selected?"#e6f4ff":"#fafafa", cursor:"pointer", marginBottom:8 }),
  badge: (color) => ({ display:"inline-block", fontSize:10, padding:"1px 6px", borderRadius:3, fontWeight:600, background:color==="blue"?"#e6f4ff":"#f6ffed", color:color==="blue"?"#1677ff":"#52c41a", marginLeft:6 }),
};

// ─── утилиты ──────────────────────────────────────────────────────────────────

function findPrimaryTemplate(type, power, applicant) {
  return TEMPLATES.find(t => t.type===type && t.power===power && t.applicant===applicant && t.primary)
    || TEMPLATES.find(t => t.type===type && t.power===power && t.applicant===applicant)
    || null;
}

function getAlternativeTemplates(type, power, applicant) {
  return TEMPLATES.filter(t => t.type===type && t.power===power && t.applicant===applicant);
}

// ─── компоненты ───────────────────────────────────────────────────────────────

function XBtn({ onClick }) {
  return <button onClick={onClick} style={{ background:"none", border:"none", cursor:"pointer", color:"#8c8c8c", fontSize:20, lineHeight:1, padding:"2px 4px" }}>×</button>;
}

function FormField({ label, required, error, children }) {
  return (
    <div style={s.formRow}>
      <label style={s.label}>{label}{required && <span style={s.labelReq}>*</span>}</label>
      {children}
      {error && <div style={s.errMsg}>{error}</div>}
    </div>
  );
}

// ─── Модалка выбора шаблона ───────────────────────────────────────────────────

function TemplatePicker({ docType, power, applicant, current, onSelect, onClose }) {
  const alts = getAlternativeTemplates(docType, power, applicant);
  const [sel, setSel] = useState(current?.id ?? null);

  if (alts.length === 0) return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.mHead}>Выбор шаблона</div>
        <div style={s.mBody}>Шаблоны для выбранных параметров не найдены.</div>
        <div style={s.mFoot}><button style={s.btn("d")} onClick={onClose}>Закрыть</button></div>
      </div>
    </div>
  );

  return (
    <div style={s.overlay}>
      <div style={{ ...s.modal, width:480 }}>
        <div style={s.mHead}>Выбор шаблона — {docType}</div>
        <div style={{ padding:"16px 18px" }}>
          <div style={{ fontSize:12, color:"#8c8c8c", marginBottom:12 }}>{power} · {applicant}</div>
          {alts.map(t => (
            <div key={t.id} style={s.tplRow(sel===t.id)} onClick={() => setSel(t.id)}>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <span style={s.tplName}>{t.name}</span>
                {t.primary && <span style={s.badge("blue")}>Основной</span>}
                {t.льготная && <span style={s.badge("green")}>Льготный</span>}
              </div>
              <div style={s.tplMeta}>{t.fileName} · {t.version}</div>
            </div>
          ))}
        </div>
        <div style={s.mFoot}>
          <button style={s.btn("d")} onClick={onClose}>Отмена</button>
          <button style={s.btn("p")} onClick={() => { const t = alts.find(t=>t.id===sel); if(t) onSelect(t); onClose(); }}>Выбрать</button>
        </div>
      </div>
    </div>
  );
}

// ─── Модалка подтверждения замены ─────────────────────────────────────────────

function ConfirmReplace({ docType, onConfirm, onCancel }) {
  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <div style={s.mHead}>Заменить документ?</div>
        <div style={s.mBody}>
          Документ «{docType}» уже сформирован. Если продолжить, текущий файл будет заменён новым. Это действие нельзя отменить.
        </div>
        <div style={s.mFoot}>
          <button style={s.btn("d")} onClick={onCancel}>Отмена</button>
          <button style={s.btn("r")} onClick={onConfirm}>Заменить</button>
        </div>
      </div>
    </div>
  );
}

// ─── Конструктор ТУ ───────────────────────────────────────────────────────────

function ConstructorTU({ onClose, onSave }) {
  // Параметры из заявки — read-only
  const power      = ZAYAVKA.power;
  const applicant  = ZAYAVKA.applicantType;
  const fio        = ZAYAVKA.fio;
  const objAddr    = ZAYAVKA.objectAddress;
  const maxPower   = ZAYAVKA.power === "до 15 кВт" ? "15" : ZAYAVKA.power === "15–150 кВт" ? "150" : "670";
  const reliability= ZAYAVKA.reliability;
  const voltage    = ZAYAVKA.voltage;

  const template   = findPrimaryTemplate("ТУ", power, applicant);

  const [showPicker, setShowPicker] = useState(false);
  const [selectedTpl, setSelectedTpl] = useState(template);
  const [errors, setErrors] = useState({});

  const [numero,     setNumero]     = useState("");
  const [dateDoc,    setDateDoc]    = useState("");
  const [soName,     setSoName]     = useState("");
  const [point,      setPoint]      = useState("");
  const [pointPower, setPointPower] = useState("");
  const [srcMain,    setSrcMain]    = useState("");
  const [srcReserve, setSrcReserve] = useState("");
  const [termYears,  setTermYears]  = useState("2");
  const [mepSO,      setMepSO]      = useState([]);
  const [mepZay,     setMepZay]     = useState([]);
  const [mepStd,     setMepStd]     = useState([]);
  const [mepAdd,     setMepAdd]     = useState([]);
  const [signPos,    setSignPos]    = useState("");
  const [signFio,    setSignFio]    = useState("");
  const [signBasis,  setSignBasis]  = useState("");

  const validate = () => {
    const e = {};
    if (!numero.trim())      e.numero     = "Обязательное поле";
    if (!dateDoc)            e.dateDoc    = "Обязательное поле";
    if (!point.trim())       e.point      = "Обязательное поле";
    if (!pointPower.trim())  e.pointPower = "Обязательное поле";
    if (!srcMain.trim())     e.srcMain    = "Обязательное поле";
    if (mepSO.length === 0)  e.mepSO      = "Выберите хотя бы одно мероприятие";
    if (mepZay.length === 0) e.mepZay     = "Выберите хотя бы одно мероприятие";
    if (!signPos.trim())     e.signPos    = "Обязательное поле";
    if (!signFio.trim())     e.signFio    = "Обязательное поле";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({ docType:"ТУ", fileName:`ТУ_${numero}_${dateDoc}.docx`, template:selectedTpl });
  };

  const inp = (field) => ({ ...s.input, ...(errors[field] ? s.inputErr : {}) });

  return (
    <div style={s.cOverlay}>
      <div style={s.cModal}>
        <div style={s.cHead}>
          <div>
            <div style={{ fontWeight:600, fontSize:15 }}>Конструктор технических условий</div>
            <div style={{ fontSize:11, color:"#8c8c8c", marginTop:2 }}>Заявка №{ZAYAVKA.number}</div>
          </div>
          <XBtn onClick={onClose} />
        </div>

        <div style={s.cBody}>

          {/* Шаблон */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Шаблон</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
              <FormField label="Мощность">
                <input style={s.inputRO} value={power} readOnly />
              </FormField>
              <FormField label="Категория заявителя">
                <input style={s.inputRO} value={applicant} readOnly />
              </FormField>
            </div>
            {selectedTpl ? (
              <div style={s.tplBox}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={s.tplName}>📄 {selectedTpl.name}</span>
                      {selectedTpl.primary && <span style={s.badge("blue")}>Основной</span>}
                      {selectedTpl.льготная && <span style={s.badge("green")}>Льготный</span>}
                    </div>
                    <div style={s.tplMeta}>{selectedTpl.fileName} · {selectedTpl.version}</div>
                  </div>
                  <span style={s.tplLink} onClick={() => setShowPicker(true)}>Сменить</span>
                </div>
              </div>
            ) : (
              <div style={{ ...s.tplBox, background:"#fff2f0", borderColor:"#ffccc7" }}>
                <div style={{ fontSize:13, color:"#ff4d4f" }}>Шаблон не найден — добавьте шаблон в библиотеку</div>
              </div>
            )}
          </div>

          {/* Реквизиты */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Реквизиты документа</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Номер ТУ" required error={errors.numero}>
                <input style={inp("numero")} value={numero} onChange={e=>setNumero(e.target.value)} placeholder="" />
              </FormField>
              <FormField label="Дата выдачи" required error={errors.dateDoc}>
                <input type="date" style={inp("dateDoc")} value={dateDoc} onChange={e=>setDateDoc(e.target.value)} />
              </FormField>
            </div>
            <FormField label="Наименование СО">
              <input style={s.inputRO} value={soName} readOnly />
            </FormField>
          </div>

          {/* Данные заявителя */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Данные заявителя</div>
            <FormField label="ФИО / Наименование">
              <input style={s.inputRO} value={fio} readOnly />
            </FormField>
            <FormField label="Наименование энергопринимающих устройств">
              <input style={s.inputRO} value={ZAYAVKA.epuName || ""} readOnly placeholder="Не указано в заявке" />
            </FormField>
            <FormField label="Наименование и адрес объекта электроснабжения">
              <input style={s.inputRO} value={objAddr} readOnly />
            </FormField>
          </div>

          {/* Техпараметры */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Технические параметры</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Максимальная мощность, кВт">
                <input style={s.inputRO} value={maxPower} readOnly />
              </FormField>
              <FormField label="Категория надёжности">
                <input style={s.inputRO} value={reliability} readOnly />
              </FormField>
              <FormField label="Класс напряжения">
                <input style={s.inputRO} value={voltage} readOnly />
              </FormField>
              <FormField label="Год ввода в эксплуатацию">
                <input style={s.inputRO} value={ZAYAVKA.yearIntro || ""} readOnly placeholder="Не указано в заявке" />
              </FormField>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:10 }}>
              <FormField label="Точка присоединения" required error={errors.point}>
                <input style={inp("point")} value={point} onChange={e=>setPoint(e.target.value)} placeholder="" />
              </FormField>
              <FormField label="Мощность по точке, кВт" required error={errors.pointPower}>
                <input style={inp("pointPower")} value={pointPower} onChange={e=>setPointPower(e.target.value)} placeholder="" />
              </FormField>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Основной источник питания" required error={errors.srcMain}>
                <input style={inp("srcMain")} value={srcMain} onChange={e=>setSrcMain(e.target.value)} placeholder="" />
              </FormField>
              <FormField label="Резервный источник питания">
                <input style={s.input} value={srcReserve} onChange={e=>setSrcReserve(e.target.value)} />
              </FormField>
            </div>
            <FormField label="Срок действия ТУ, лет">
              <select style={{ ...s.select, width:"auto", minWidth:80 }} value={termYears} onChange={e=>setTermYears(e.target.value)}>
                <option value="">—</option><option>2</option><option>3</option><option>4</option><option>5</option>
              </select>
            </FormField>
          </div>

          {/* Мероприятия СО */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Мероприятия сетевой организации</div>
            <FormField label="Выберите мероприятия СО" required error={errors.mepSO}>
              <MultiSelect
                options={MEP_SO}
                selected={mepSO}
                onChange={setMepSO}
                placeholder="Выберите из справочника..."
                error={errors.mepSO}
              />
            </FormField>
          </div>

          {/* Мероприятия заявителя */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Мероприятия заявителя</div>
            <FormField label="Выберите мероприятия заявителя" required error={errors.mepZay}>
              <MultiSelect
                options={MEP_ZAY}
                selected={mepZay}
                onChange={setMepZay}
                placeholder="Выберите из справочника..."
                error={errors.mepZay}
              />
            </FormField>
          </div>

          {/* Стандартные пункты ТУ */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Стандартные пункты ТУ</div>
            <FormField label="Выберите стандартные пункты">
              <MultiSelect
                options={MEP_STD}
                selected={mepStd}
                onChange={setMepStd}
                placeholder="Выберите из справочника..."
              />
            </FormField>
          </div>

          {/* Дополнительные пункты ТУ */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Дополнительные пункты ТУ</div>
            <FormField label="Выберите дополнительные пункты">
              <MultiSelect
                options={MEP_ADD}
                selected={mepAdd}
                onChange={setMepAdd}
                placeholder="Выберите из справочника..."
              />
            </FormField>
          </div>

          {/* Подписант */}
          <div style={{ ...s.formSection, marginBottom:0 }}>
            <div style={s.sectionTitle}>Подписант СО</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Должность" required error={errors.signPos}>
                <input style={inp("signPos")} value={signPos} onChange={e=>setSignPos(e.target.value)} placeholder="" />
              </FormField>
              <FormField label="ФИО подписанта" required error={errors.signFio}>
                <input style={inp("signFio")} value={signFio} onChange={e=>setSignFio(e.target.value)} placeholder="" />
              </FormField>
            </div>
            <FormField label="Действует на основании">
              <input style={s.input} value={signBasis} onChange={e=>setSignBasis(e.target.value)} placeholder="" />
            </FormField>
          </div>
        </div>

        <div style={s.cFoot}>
          <button style={s.btn("d")} onClick={onClose}>Отмена</button>
          <button style={s.btn("p")} onClick={() => { alert("Файл ТУ сформирован и скачивается: ТУ_" + (numero||"XXXX") + ".docx"); onClose(); }} disabled={!selectedTpl}>Сформировать ТУ</button>
        </div>
      </div>

      {showPicker && (
        <TemplatePicker
          docType="ТУ" power={power} applicant={applicant} current={selectedTpl}
          onSelect={t => setSelectedTpl(t)}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}

// ─── Конструктор Договора ─────────────────────────────────────────────────────

function ConstructorDogovor({ onClose, onSave, paymentCode }) {
  // Параметры из заявки — read-only
  const power      = ZAYAVKA.power;
  const applicant  = ZAYAVKA.applicantType;
  const fio        = ZAYAVKA.fio;
  const objAddr    = ZAYAVKA.objectAddress;
  const maxPower   = ZAYAVKA.power === "до 15 кВт" ? "15" : ZAYAVKA.power === "15–150 кВт" ? "150" : "670";
  const reliability= ZAYAVKA.reliability;
  const voltage    = ZAYAVKA.voltage;

  const paymentDef = PAYMENT_TYPES.find(p => p.code === paymentCode) || PAYMENT_TYPES[0];
  const template   = findPrimaryTemplate("Договор", power, applicant);

  const [showPicker, setShowPicker]   = useState(false);
  const [selectedTpl, setSelectedTpl] = useState(template);
  const [errors, setErrors]           = useState({});

  const [placeConclusion, setPlaceConclusion] = useState("");
  const [dateDoc,    setDateDoc]    = useState("");
  const [soName,     setSoName]     = useState("АО «Алтайэнерго»");
  const [soAddress,  setSoAddress]  = useState("");
  const [soInn,      setSoInn]      = useState("");
  const [soRs,       setSoRs]       = useState("");
  const [soKs,       setSoKs]       = useState("");
  const [soBik,      setSoBik]      = useState("");
  const [soBank,     setSoBank]     = useState("");
  const [distMeters, setDistMeters] = useState("");
  const [termTU,     setTermTU]     = useState("2");
  const [termTP,     setTermTP]     = useState("");
  const [tariffOrg,  setTariffOrg]  = useState("");
  const [tariffDoc,  setTariffDoc]  = useState("");
  const [amount,     setAmount]     = useState("");
  const [daysCheck,  setDaysCheck]  = useState("");
  const [daysConnect,setDaysConnect]= useState("");
  const [daysSign,   setDaysSign]   = useState("");
  const [signPos,    setSignPos]    = useState("");
  const [signFio,    setSignFio]    = useState("");
  const [signBasis,  setSignBasis]  = useState("");

  // Оплата
  const [totalAmount, setTotalAmount] = useState("");
  const initDays = (shares) => Array.isArray(shares) ? shares.map(() => "15") : [];
  const [stageDays, setStageDays] = useState(() => initDays(paymentDef.shares));

  const setStageDay = (i, val) => setStageDays(d => d.map((v, idx) => idx === i ? val : v));

  const totalNum = parseFloat(totalAmount.replace(/\s/g, "").replace(",", ".")) || 0;

  const validate = () => {
    const e = {};
    if (!dateDoc)           e.dateDoc     = "Обязательное поле";
    if (!distMeters.trim()) e.distMeters  = "Обязательное поле";
    if (!totalAmount.trim()) e.amount     = "Обязательное поле";
    if (!signPos.trim())    e.signPos     = "Обязательное поле";
    if (!signFio.trim())    e.signFio     = "Обязательное поле";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({ docType:"Договор", fileName:`Договор_ТП_${fio.split(" ")[0]}_${dateDoc}.docx`, template:selectedTpl });
  };

  const inp = (field) => ({ ...s.input, ...(errors[field] ? s.inputErr : {}) });

  return (
    <div style={s.cOverlay}>
      <div style={s.cModal}>
        <div style={s.cHead}>
          <div>
            <div style={{ fontWeight:600, fontSize:15 }}>Конструктор договора ТП</div>
            <div style={{ fontSize:11, color:"#8c8c8c", marginTop:2 }}>Заявка №{ZAYAVKA.number}</div>
          </div>
          <XBtn onClick={onClose} />
        </div>

        <div style={s.cBody}>

          {/* Шаблон */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Шаблон</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:12 }}>
              <FormField label="Мощность">
                <input style={s.inputRO} value={power} readOnly />
              </FormField>
              <FormField label="Категория заявителя">
                <input style={s.inputRO} value={applicant} readOnly />
              </FormField>
              <FormField label="Льготная категория">
                <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 10px", border:"1px solid #e8e8e8", borderRadius:6, background:"#f5f5f5", height:32, boxSizing:"border-box" }}>
                  <input type="checkbox" checked={ZAYAVKA.isBeneficiary || false} disabled style={{ width:14, height:14, cursor:"not-allowed" }} />
                  <span style={{ fontSize:13, color:"#595959" }}>{ZAYAVKA.isBeneficiary ? "Да" : "Нет"}</span>
                </div>
              </FormField>
            </div>
            {selectedTpl ? (
              <div style={s.tplBox}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <span style={s.tplName}>📄 {selectedTpl.name}</span>
                      {selectedTpl.primary && <span style={s.badge("blue")}>Основной</span>}
                      {selectedTpl.льготная && <span style={s.badge("green")}>Льготный</span>}
                    </div>
                    <div style={s.tplMeta}>{selectedTpl.fileName} · {selectedTpl.version}</div>
                  </div>
                  <span style={s.tplLink} onClick={() => setShowPicker(true)}>Сменить</span>
                </div>
              </div>
            ) : (
              <div style={{ ...s.tplBox, background:"#fff2f0", borderColor:"#ffccc7" }}>
                <div style={{ fontSize:13, color:"#ff4d4f" }}>Шаблон не найден — добавьте шаблон в библиотеку</div>
              </div>
            )}
          </div>

          {/* Реквизиты */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Реквизиты договора</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Место заключения">
                <input style={s.input} value={placeConclusion} onChange={e=>setPlaceConclusion(e.target.value)} />
              </FormField>
              <FormField label="Дата заключения" required error={errors.dateDoc}>
                <input type="date" style={inp("dateDoc")} value={dateDoc} onChange={e=>setDateDoc(e.target.value)} />
              </FormField>
            </div>
            <FormField label="Наименование СО">
              <input style={s.inputRO} value="АО «Алтайэнерго»" readOnly />
            </FormField>
            <FormField label="Место нахождения СО">
              <input style={s.inputRO} value="656002, г. Барнаул, ул. Воровского, 163" readOnly />
            </FormField>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="ИНН / КПП">
                <input style={s.inputRO} value="2222222222 / 222201001" readOnly />
              </FormField>
              <FormField label="Расчётный счёт">
                <input style={s.inputRO} value="40702810000000000001" readOnly />
              </FormField>
              <FormField label="Корр. счёт">
                <input style={s.inputRO} value="30101810200000000601" readOnly />
              </FormField>
              <FormField label="БИК">
                <input style={s.inputRO} value="040173601" readOnly />
              </FormField>
            </div>
            <FormField label="Банк">
              <input style={s.inputRO} value="Сибирский банк ПАО Сбербанк" readOnly />
            </FormField>
          </div>

          {/* Данные заявителя */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Данные заявителя</div>
            <FormField label="ФИО / Наименование организации">
              <input style={s.inputRO} value={fio} readOnly />
            </FormField>
            {applicant === "Физлицо" && (
              <>
                <FormField label="Паспортные данные">
                  <input style={s.inputRO} value={ZAYAVKA.passport || ""} readOnly placeholder="Не указано в заявке" />
                </FormField>
                <FormField label="Место жительства">
                  <input style={s.inputRO} value={ZAYAVKA.address} readOnly />
                </FormField>
              </>
            )}
            {(applicant === "Юрлицо" || applicant === "ИП") && (
              <FormField label="ИНН">
                <input style={s.inputRO} value={ZAYAVKA.inn || ""} readOnly placeholder="Не указано в заявке" />
              </FormField>
            )}
            <FormField label="Наименование энергопринимающих устройств">
              <input style={s.inputRO} value={ZAYAVKA.epuName || ""} readOnly placeholder="Не указано в заявке" />
            </FormField>
            <FormField label="Наименование объекта электроснабжения">
              <input style={s.inputRO} value={ZAYAVKA.objName || ""} readOnly placeholder="Не указано в заявке" />
            </FormField>
            <FormField label="Адрес объекта присоединения">
              <input style={s.inputRO} value={objAddr} readOnly />
            </FormField>
          </div>

          {/* Технические характеристики */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Технические характеристики</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Максимальная мощность, кВт">
                <input style={s.inputRO} value={maxPower} readOnly />
              </FormField>
              <FormField label="Ранее присоединённая мощность, кВт">
                <input style={s.inputRO} value={ZAYAVKA.prevPower || "0"} readOnly />
              </FormField>
              <FormField label="Категория надёжности">
                <input style={s.inputRO} value={reliability} readOnly />
              </FormField>
              <FormField label="Класс напряжения">
                <input style={s.inputRO} value={voltage} readOnly />
              </FormField>
            </div>
            <FormField label="Расстояние от точки присоединения до границы участка, м" required error={errors.distMeters}>
              <input style={inp("distMeters")} value={distMeters} onChange={e=>setDistMeters(e.target.value)} placeholder="" />
            </FormField>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Срок действия ТУ, лет">
                <select style={s.select} value={termTU} onChange={e=>setTermTU(e.target.value)}>
                  <option value="">—</option><option>2</option><option>3</option><option>4</option><option>5</option>
                </select>
              </FormField>
              <FormField label="Срок выполнения мероприятий по ТП">
                <input style={s.input} value={termTP} onChange={e=>setTermTP(e.target.value)} />
              </FormField>
            </div>
          </div>

          {/* Оплата */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Оплата</div>
            <FormField label="Порядок оплаты">
              <input style={s.inputRO} value={paymentDef.name} readOnly />
            </FormField>
            <FormField label="Тарифный орган">
              <input style={s.input} value={tariffOrg} onChange={e=>setTariffOrg(e.target.value)} />
            </FormField>
            <FormField label="Реквизиты решения тарифного органа">
              <input style={s.input} value={tariffDoc} onChange={e=>setTariffDoc(e.target.value)} placeholder="" />
            </FormField>

            {/* Единовременный */}
            {paymentDef.shares === null && (
              <FormField label="Размер платы, руб." required error={errors.amount}>
                <input style={inp("amount")} value={totalAmount} onChange={e=>setTotalAmount(e.target.value)} placeholder="" />
              </FormField>
            )}

            {/* Поэтапный */}
            {Array.isArray(paymentDef.shares) && (
              <>
                <FormField label="Общая сумма платы, руб. (с НДС)" required error={errors.amount}>
                  <input style={inp("amount")} value={totalAmount} onChange={e=>setTotalAmount(e.target.value)} placeholder="" />
                </FormField>
                <div style={{ marginTop:8, marginBottom:4 }}>
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                    <thead>
                      <tr style={{ background:"#fafafa" }}>
                        <th style={{ padding:"7px 10px", textAlign:"left", border:"1px solid #e8e8e8", color:"#8c8c8c", fontWeight:500 }}>Этап</th>
                        <th style={{ padding:"7px 10px", textAlign:"center", border:"1px solid #e8e8e8", color:"#8c8c8c", fontWeight:500 }}>Доля</th>
                        <th style={{ padding:"7px 10px", textAlign:"right", border:"1px solid #e8e8e8", color:"#8c8c8c", fontWeight:500 }}>Сумма, руб. (с НДС)</th>
                        <th style={{ padding:"7px 10px", textAlign:"center", border:"1px solid #e8e8e8", color:"#8c8c8c", fontWeight:500 }}>Срок, дней</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymentDef.shares.map((pct, i) => (
                        <tr key={i}>
                          <td style={{ padding:"7px 10px", border:"1px solid #e8e8e8", color:"#595959" }}>{i + 1}</td>
                          <td style={{ padding:"7px 10px", border:"1px solid #e8e8e8", textAlign:"center", color:"#595959" }}>{pct}%</td>
                          <td style={{ padding:"7px 10px", border:"1px solid #e8e8e8", textAlign:"right", color:"#262626", fontVariantNumeric:"tabular-nums" }}>
                            {totalNum > 0 ? (totalNum * pct / 100).toLocaleString("ru-RU", { minimumFractionDigits:2, maximumFractionDigits:2 }) : "—"}
                          </td>
                          <td style={{ padding:"4px 8px", border:"1px solid #e8e8e8", textAlign:"center" }}>
                            <input
                              type="number" min="1"
                              style={{ ...s.input, width:70, padding:"4px 8px", textAlign:"center" }}
                              value={stageDays[i] || ""}
                              onChange={e => setStageDay(i, e.target.value)}
                            />
                          </td>
                        </tr>
                      ))}
                      <tr style={{ background:"#fafafa", fontWeight:600 }}>
                        <td colSpan={2} style={{ padding:"7px 10px", border:"1px solid #e8e8e8", color:"#262626" }}>Итого</td>
                        <td style={{ padding:"7px 10px", border:"1px solid #e8e8e8", textAlign:"right", color:"#262626" }}>
                          {totalNum > 0 ? totalNum.toLocaleString("ru-RU", { minimumFractionDigits:2, maximumFractionDigits:2 }) : "—"}
                        </td>
                        <td style={{ border:"1px solid #e8e8e8" }}></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Ручной ввод (рассрочка / произвольный) */}
            {paymentDef.shares === "manual" && (
              <div style={{ padding:"10px 12px", borderRadius:6, border:"1px dashed #d9d9d9", background:"#fafafa", fontSize:12, color:"#8c8c8c", marginTop:4 }}>
                Для данного типа оплаты условия вносятся вручную в текст договора.
              </div>
            )}
          </div>

          {/* Сроки обязательств СО */}
          <div style={s.formSection}>
            <div style={s.sectionTitle}>Сроки обязательств СО (рабочих дней)</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
              <FormField label="Проверка ТУ">
                <input style={s.input} value={daysCheck} onChange={e=>setDaysCheck(e.target.value)} />
              </FormField>
              <FormField label="Фактическое присоединение">
                <input style={s.input} value={daysConnect} onChange={e=>setDaysConnect(e.target.value)} />
              </FormField>
              <FormField label="Подписание акта заявителем">
                <input style={s.input} value={daysSign} onChange={e=>setDaysSign(e.target.value)} />
              </FormField>
            </div>
          </div>

          {/* Подписант */}
          <div style={{ ...s.formSection, marginBottom:0 }}>
            <div style={s.sectionTitle}>Подписант СО</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <FormField label="Должность" required error={errors.signPos}>
                <input style={inp("signPos")} value={signPos} onChange={e=>setSignPos(e.target.value)} placeholder="" />
              </FormField>
              <FormField label="ФИО подписанта" required error={errors.signFio}>
                <input style={inp("signFio")} value={signFio} onChange={e=>setSignFio(e.target.value)} placeholder="" />
              </FormField>
            </div>
            <FormField label="Действует на основании">
              <input style={s.input} value={signBasis} onChange={e=>setSignBasis(e.target.value)} />
            </FormField>
          </div>
        </div>

        <div style={s.cFoot}>
          <button style={s.btn("d")} onClick={onClose}>Отмена</button>
          <button style={s.btn("p")} onClick={() => { if(!validate()) return; alert("Файл договора сформирован и скачивается: Договор_ТП.docx"); onClose(); }} disabled={!selectedTpl}>Сформировать договор</button>
        </div>
      </div>

      {showPicker && (
        <TemplatePicker
          docType="Договор" power={power} applicant={applicant} current={selectedTpl}
          onSelect={t => setSelectedTpl(t)}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}

// ─── Вкладка «Обработка заявки» ───────────────────────────────────────────────

function ProcessingTab({ paymentCode }) {
  const [openConstructor, setOpenConstructor] = useState(null); // null | "ТУ" | "Договор"

  const handleSave = () => {
    setOpenConstructor(null);
  };

  return (
    <div>
      {/* Этап 1 — Новая */}
      <div style={s.stage}>
        <div style={s.stageHead(false)}>
          <div style={s.stageDot("done")}>✓</div>
          <div>
            <div style={{ fontWeight:600, fontSize:13 }}>Новая</div>
            <div style={{ fontSize:11, color:"#8c8c8c" }}>Заявка получена из ЕПГУ. Документы от заявителя получены автоматически.</div>
          </div>
        </div>
      </div>

      {/* Этап 2 — В работе */}
      <div style={s.stage}>
        <div style={s.stageHead(true)}>
          <div style={s.stageDot("active")}>●</div>
          <div>
            <div style={{ fontWeight:600, fontSize:13 }}>В работе</div>
            <div style={{ fontSize:11, color:"#8c8c8c" }}>СО готовит технические условия и договор ТП.</div>
          </div>
        </div>
        <div style={s.stageBody}>

          {/* ТУ */}
          <div style={s.docSlot}>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>
              <div style={{ flex:1 }}>
                <div style={s.docSlotTitle}>Технические условия</div>
                <div style={s.docSlotSub}>Сформируйте ТУ через конструктор, затем загрузите итоговый файл</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
                <button style={s.btn("p", { fontSize:12 })} onClick={() => setOpenConstructor("ТУ")}>
                  ✦ Сформировать ТУ
                </button>
                <button style={s.btn("d", { fontSize:12 })}>Загрузить файл</button>
              </div>
            </div>
          </div>

          {/* Договор */}
          <div style={s.docSlot}>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>
              <div style={{ flex:1 }}>
                <div style={s.docSlotTitle}>Договор (условия типового договора) на подключение к электросетям</div>
                <div style={s.docSlotSub}>Сформируйте договор через конструктор, затем загрузите итоговый файл</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
                <button style={s.btn("p", { fontSize:12 })} onClick={() => setOpenConstructor("Договор")}>
                  ✦ Сформировать договор
                </button>
                <button style={s.btn("d", { fontSize:12 })}>Загрузить файл</button>
              </div>
            </div>
          </div>

          {/* Дополнительные документы */}
          <div style={{ marginTop:18, paddingTop:16, borderTop:"1px dashed #e8e8e8" }}>
            <div style={{ fontSize:11, fontWeight:600, color:"#8c8c8c", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:10 }}>Дополнительные документы</div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <select style={{ ...s.select, flex:1 }}>
                <option value="">Выберите тип документа</option>
                <option>Письмо об уведомлении о некомплектности заявки</option>
                <option>Скан-копия счёта на оплату</option>
                <option>Иное</option>
              </select>
              <button style={s.btn("d")}>Выбрать файл</button>
              <button style={s.btn("p")}>Прикрепить</button>
            </div>
          </div>
        </div>
      </div>

      {/* Этап 3 — Документы отправлены */}
      <div style={s.stage}>
        <div style={s.stageHead(false)}>
          <div style={s.stageDot("pending")}>3</div>
          <div>
            <div style={{ fontWeight:600, fontSize:13, color:"#8c8c8c" }}>Документы отправлены</div>
            <div style={{ fontSize:11, color:"#bfbfbf" }}>Пакет документов направлен заявителю. Ожидаем подписания договора.</div>
          </div>
        </div>
      </div>

      {/* Кнопки */}
      <div style={{ display:"flex", gap:8, marginTop:16 }}>
        <button style={s.btn("p", { padding:"8px 20px", fontSize:13 })}>Отправить документы</button>
        <button style={s.btn("d", { padding:"8px 20px", fontSize:13 })}>Вернуть на уточнение</button>
      </div>

      {/* Конструкторы */}
      {openConstructor === "ТУ" && (
        <ConstructorTU onClose={() => setOpenConstructor(null)} onSave={handleSave} />
      )}
      {openConstructor === "Договор" && (
        <ConstructorDogovor onClose={() => setOpenConstructor(null)} onSave={handleSave} paymentCode={paymentCode} />
      )}

    </div>
  );
}

// ─── Главная страница ─────────────────────────────────────────────────────────

const TABS = ["Данные о заявителе", "Данные об объекте", "Подключение и оплата", "Документы", "Обработка заявки", "История"];

export default function App() {
  const [activeTab, setActiveTab] = useState("Обработка заявки");
  const [paymentCode, setPaymentCode] = useState(ZAYAVKA.paymentCode);
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.logo}>
          <span style={{ background:"#1677ff", color:"#fff", borderRadius:6, width:26, height:26, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>⚡</span>
          ЛК ТСО
        </div>
        <div style={s.breadcrumb}>
          <span style={{ color:"#1677ff", cursor:"pointer" }}>Заявки</span>
          <span>/</span>
          <span>Заявка №{ZAYAVKA.number}</span>
        </div>
      </div>

      <div style={s.body}>
        {/* Sidebar */}
        <div style={s.sidebar}>
          <div style={{ fontSize:12, fontWeight:700, color:"#262626", marginBottom:14, textTransform:"uppercase", letterSpacing:"0.5px" }}>
            Заявка №{ZAYAVKA.number}
          </div>
          {[
            ["Дата создания", "03.02.2026"],
            ["Вид лица", ZAYAVKA.applicantType],
            ["Портал Россети", ZAYAVKA.epgu],
            ["ЕПГУ", "4653508383"],
            ["Ответственный", "—"],
            ["Подразделение", "Управление"],
          ].map(([l, v]) => (
            <div key={l} style={s.sideField}>
              <div style={s.sideLabel}>{l}</div>
              <div style={s.sideValue}>{v}</div>
            </div>
          ))}
          <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:8 }}>
            <button style={s.btn("p", { justifyContent:"center", padding:"8px" })}>Отправить документы</button>
            <button style={s.btn("d", { justifyContent:"center", padding:"8px" })}>Вернуть на уточнение</button>
          </div>
        </div>

        {/* Main */}
        <div style={s.main}>
          <div style={s.tabs}>
            {TABS.map(t => (
              <button key={t} style={s.tab(activeTab===t)} onClick={() => setActiveTab(t)}>{t}</button>
            ))}
          </div>

          {activeTab === "Обработка заявки" ? (
            <ProcessingTab paymentCode={paymentCode} />
          ) : (
            <div style={{ color:"#8c8c8c", fontSize:13, padding:"40px 0", textAlign:"center" }}>
              Вкладка «{activeTab}» — вне области данного прототипа
            </div>
          )}
        </div>
      </div>

      {/* Демо-панель */}
      <div style={{ position:"fixed", bottom:24, right:24, zIndex:3000, fontFamily:"'Segoe UI', system-ui, sans-serif" }}>
        {demoOpen && (
          <div style={{
            marginBottom:8, background:"#fff", border:"1px solid #e8e8e8",
            borderRadius:8, boxShadow:"0 4px 20px rgba(0,0,0,0.14)",
            minWidth:260, overflow:"hidden",
          }}>
            <div style={{ padding:"8px 14px 6px", fontSize:11, fontWeight:700, color:"#8c8c8c", textTransform:"uppercase", letterSpacing:"0.5px", borderBottom:"1px solid #f0f0f0" }}>
              Порядок оплаты
            </div>
            {PAYMENT_TYPES.map(pt => (
              <div
                key={pt.code}
                onClick={() => { setPaymentCode(pt.code); setDemoOpen(false); }}
                style={{
                  padding:"9px 14px", fontSize:13, cursor:"pointer",
                  background: paymentCode === pt.code ? "#e6f4ff" : "#fff",
                  color: paymentCode === pt.code ? "#1677ff" : "#262626",
                  fontWeight: paymentCode === pt.code ? 500 : 400,
                  borderBottom:"1px solid #f5f5f5",
                }}
                onMouseEnter={e => { if (paymentCode !== pt.code) e.currentTarget.style.background = "#fafafa"; }}
                onMouseLeave={e => { if (paymentCode !== pt.code) e.currentTarget.style.background = "#fff"; }}
              >
                {pt.name}
              </div>
            ))}
          </div>
        )}
        <button
          onClick={() => setDemoOpen(o => !o)}
          style={{
            display:"flex", alignItems:"center", gap:8, padding:"9px 16px",
            background:"#1677ff", color:"#fff", border:"none", borderRadius:8,
            fontSize:13, fontWeight:600, cursor:"pointer", boxShadow:"0 2px 10px rgba(22,119,255,0.35)",
            width:"100%", justifyContent:"space-between",
          }}
        >
          <span style={{ fontSize:12 }}>⚙</span>
          <span>Демо-режим</span>
          <span style={{ fontSize:11 }}>{demoOpen ? "▲" : "▼"}</span>
        </button>
      </div>
    </div>
  );
}
