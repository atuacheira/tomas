// Frase do dia de um imperador romano, numa moeda desenhada. Muda à meia-noite pela hora do iPhone.
// shortcut: 12 frases num ciclo fixo, acrescenta mais quando começarem a repetir-se.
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
  ["Marco Aurélio", "161–180", "O obstáculo no caminho torna-se o caminho.", "Meditações, 5.20"],
  ["Augusto", "27 a.C.–14 d.C.", "Apressa-te devagar.", "Suetónio, Vida de Augusto"],
  ["Vespasiano", "69–79", "O dinheiro não cheira.", "Suetónio, Vida de Vespasiano"],
  ["Marco Aurélio", "161–180", "O que não é bom para o enxame não é bom para a abelha.", "Meditações, 6.54"],
  ["Tito", "79–81", "Amigos, perdi um dia.", "Suetónio, Vida de Tito"],
  ["Tibério", "14–37", "Um bom pastor tosquia as ovelhas, não as esfola.", "Suetónio, Vida de Tibério"],
  ["Marco Aurélio", "161–180", "A alma é tingida pela cor dos seus pensamentos.", "Meditações, 5.16"],
  ["Augusto", "27 a.C.–14 d.C.", "Encontrei uma Roma de tijolo e deixo-a de mármore.", "Suetónio, Vida de Augusto"],
  ["Nero", "54–68", "Que artista morre comigo!", "Suetónio, Vida de Nero"],
  ["Marco Aurélio", "161–180", "Pouco é preciso para uma vida feliz.", "Meditações, 7.67"],
  ["Sétimo Severo", "193–211", "Fui tudo, e de nada serve.", "História Augusta"],
  ["Marco Aurélio", "161–180", "A melhor vingança é não te tornares como quem te ofendeu.", "Meditações, 6.6"],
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
    const f = ctx.family, i = dayOf(ctx.now, ctx.timeZone) % Q.length, [who, years, quote, src] = Q[i], nx = k => Q[(i + k) % Q.length];
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: BRONZE, color: INK, lineGap: 3, padding: 4, align: "leading", spacing: 0, ...FULL };
    if (f === "small") return VStack(root,
      HStack({ spacing: 8, ...LEFT }, coin(36), t(who, 13, "semibold", { color: BRONZE, lineLimit: 2, ...LEFT })),
      Spacer({ minLength: 8 }), t(quote, 13, "regular", { lineLimit: 5, ...LEFT }));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "center" }, coin(64),
      VStack({ align: "leading", spacing: 12, ...LEFT }, t(who + " · " + years, 15, "semibold", { color: BRONZE, minScale: 0.9, ...LEFT }), t(quote, quote.length <= 24 ? 28 : 20, "bold", { lineLimit: 4, ...LEFT })));
    if (f === "extraWide") return HStack({ ...root, spacing: 32 },
      VStack({ align: "leading", spacing: 16, width: 335, ...FULL }, coin(150), name(who, years, 20), Spacer()),
      VStack({ align: "leading", spacing: 16, width: 335, ...FULL }, t(quote, 28, "bold", { lineLimit: 7, ...LEFT }), second(src, 15), Spacer(),
        second("Amanhã · " + nx(1)[0], 15), second("Depois · " + nx(2)[0], 15)));
    const xl = f === "extraLarge";
    return VStack(root,
      HStack({ spacing: 16, ...LEFT }, coin(xl ? 96 : 88), name(who, years)),
      Spacer({ minLength: 16 }), t(quote, 28, "bold", { lineLimit: 8, ...LEFT }), Spacer({ minLength: 12 }), second(src, 15, LEFT),
      xl ? VStack({ align: "leading", spacing: 12, ...LEFT, padding: { top: 24 } }, t("Nos próximos dias", 15, "semibold", { color: BRONZE }),
        [1, 2, 3].map(k => HStack({ spacing: 8, ...LEFT }, t(nx(k)[0], 15, "semibold", LEFT), second(nx(k)[1], 15)))) : null,
      Spacer({ minLength: 8 }), xl ? null : second("Amanhã · " + nx(1)[0], 15, LEFT));
  },
  extraWide: ctx => widget.render(ctx),
};
