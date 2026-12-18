// Frase do dia de um imperador romano, numa moeda desenhada. Muda à meia-noite pela hora do iPhone.
// shortcut: 10 frases num ciclo fixo, acrescenta mais quando começarem a repetir-se.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  const date = new Date(when), p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#2A211A", "#1B1511"), INK = P("#F1E3CC", "#F1E3CC"), GRAY = P("#F1E3CCB3", "#F1E3CCB3"), BRONZE = "#C08A4B", DARK = "#2A211A";

const Q = [
  ["Augusto", "27 a.C.–14 d.C.", "Festina lente.", "Make haste slowly.", "Suetónio, Vida de Augusto"],
  ["Vespasiano", "69–79", "Pecunia non olet.", "Money does not stink.", "Suetónio, Vida de Vespasiano"],
  ["Tito", "79–81", "Amici, diem perdidi.", "Friends, I have lost a day.", "Suetónio, Vida de Tito"],
  ["Nero", "54–68", "Qualis artifex pereo!", "What an artist dies in me!", "Suetónio, Vida de Nero"],
  ["Adriano", "117–138", "Animula vagula blandula.", "Little soul, wandering, gentle.", "História Augusta"],
  ["Augusto", "27 a.C.–14 d.C.", "Velocius quam asparagi coquuntur.", "Faster than asparagus cooks.", "Suetónio, Vida de Augusto"],
  ["Calígula", "37–41", "Oderint dum metuant.", "Let them hate, if they fear.", "Suetónio, Vida de Calígula"],
  ["Vespasiano", "69–79", "Vae, puto deus fio.", "Alas, I think I am becoming a god.", "Suetónio, Vida de Vespasiano"],
  ["Sétimo Severo", "193–211", "Omnia fui et nihil expedit.", "I was everything, and it is worth nothing.", "História Augusta"],
  ["Vespasiano", "69–79", "Imperatorem stantem mori oportet.", "An emperor must die standing.", "Suetónio, Vida de Vespasiano"],
];

const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
// a moeda: disco de bronze, anel interior e coroa
const coin = d => ZStack({ width: d, height: d },
  Circle({ fill: BRONZE, width: d, height: d }),
  Circle({ stroke: DARK, lineWidth: Math.max(2, d / 24), width: d * 0.78, height: d * 0.78 }),
  Icon("crown", { font: d < 48 ? 17 : Math.max(28, d * 0.42), style: "fill", color: DARK }));
const name = (who, years, font = 17) => VStack({ align: "leading", spacing: 8, ...LEFT }, t(who, font, "semibold", { color: BRONZE, lineLimit: 2 }), second(years, 15));

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720, // sem isto o widget parava depois da última entrada do timeline
  timeline: ctx => midnights(ctx.now),
  render(ctx) {
    const f = ctx.family, i = dayOf(ctx.now, ctx.timeZone) % Q.length, [who, years, la, en, src] = Q[i], nx = k => Q[(i + k) % Q.length];
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: BRONZE, color: INK, lineGap: 3, padding: 4, align: "leading", spacing: 0, ...FULL };
    const words = (laSize, enSize, gap, lines = 4) => VStack({ align: "leading", spacing: gap, ...LEFT }, t(la, laSize, "bold", { lineLimit: lines, ...LEFT }), second(en, enSize, { lineLimit: lines, ...LEFT }));
    if (f === "small") return VStack(root, t(who, 13, "semibold", { color: BRONZE }), Spacer({ minLength: 6 }), words(13, 13, 4, 3), Spacer());
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "center" }, coin(64),
      VStack({ align: "leading", spacing: 8, ...LEFT }, t(who + " · " + years, 15, "semibold", { color: BRONZE, minScale: 0.9, ...LEFT }), words(20, 15, 6, 2)));
    if (f === "extraWide") return HStack({ ...root, spacing: 32 },
      VStack({ align: "leading", spacing: 16, width: 335, ...FULL }, coin(150), name(who, years, 20), Spacer()),
      VStack({ align: "leading", spacing: 16, width: 335, ...FULL }, words(28, 17, 12, 4), second(src, 15), Spacer(),
        second("Amanhã · " + nx(1)[0], 15), second("Depois · " + nx(2)[0], 15)));
    const xl = f === "extraLarge";
    return VStack(root,
      HStack({ spacing: 16, ...LEFT }, coin(xl ? 96 : 88), name(who, years)),
      Spacer({ minLength: 16 }), words(28, 17, 12, 4), Spacer({ minLength: 12 }), second(src, 15, LEFT),
      xl ? VStack({ align: "leading", spacing: 12, ...LEFT, padding: { top: 24 } }, t("Nos próximos dias", 15, "semibold", { color: BRONZE }),
        [1, 2, 3].map(k => HStack({ spacing: 8, ...LEFT }, t(nx(k)[0], 15, "semibold", LEFT), second(nx(k)[1], 15)))) : null,
      Spacer({ minLength: 8 }), xl ? null : second("Amanhã · " + nx(1)[0], 15, LEFT));
  },
  extraWide: ctx => widget.render(ctx),
};
