const KEY = "greencard_helper_v1";
const $ = id => document.getElementById(id);

const FIELDS = [
  "lastName","firstName","middleName","gender","birthDate","birthCity","birthCountry",
  "eligCountry","address","city","region","zip","resCountry","phone","email",
  "education","marital","spLast","spFirst","spBirth","spCity","spCountry","spGender"
];
const REQUIRED = [
  ["lastName","Насаб"],["firstName","Ном"],["gender","Ҷинс"],["birthDate","Санаи таваллуд"],
  ["birthCity","Шаҳри таваллуд"],["birthCountry","Кишвари таваллуд"],
  ["address","Суроға"],["city","Шаҳр"],["resCountry","Кишвари истиқомат"],
  ["email","Email"],["education","Таҳсилот"],["marital","Ҳолати оилавӣ"]
];

/* ---------- 1. Санҷиши шартҳо ---------- */
$("chkBtn").addEventListener("click", () => {
  const c = $("chkCountry").value, e = $("chkEdu").value, out = $("chkResult");
  if (!c || !e) { out.textContent = "Ҳарду майдонро интихоб кунед."; out.className = "result bad"; return; }

  const msgs = [];
  let ok = true;
  if (c === "OTHER") {
    msgs.push("Кишвари шумо дар рӯйхати мо нест. Рӯйхати расмиро дар дастури DV санҷед.");
  } else {
    msgs.push("Ин кишвар одатан дар барнома иштирок мекунад, вале рӯйхати соли ҷорӣро дар сайти расмӣ санҷед.");
  }
  if (e === "none") {
    ok = false;
    msgs.push("Бе таҳсилоти миёна ва бе 2 соли таҷрибаи корӣ шумо шартро қонеъ намекунед.");
  } else if (e === "work") {
    msgs.push("Таҷрибаи корӣ бояд дар 5 соли охир ва дар касбҳои мувофиқ (рӯйхати O*NET) бошад.");
  } else {
    msgs.push("Шарти таҳсилот иҷро мешавад.");
  }
  out.textContent = msgs.join(" ");
  out.className = "result " + (ok ? "ok" : "bad");
});

/* ---------- 2. Ҳамсар ва фарзандон ---------- */
function toggleSpouse() {
  const m = $("marital").value;
  $("spouseBox").classList.toggle("hidden", !m.startsWith("Married"));
}
$("marital").addEventListener("change", toggleSpouse);

function addKid(data = {}) {
  const d = document.createElement("div");
  d.className = "kid";
  d.innerHTML = `
    <label>Насаб<input class="k-last" value="${esc(data.last)}"></label>
    <label>Ном<input class="k-first" value="${esc(data.first)}"></label>
    <label>Санаи таваллуд<input type="date" class="k-birth" value="${esc(data.birth)}"></label>
    <label>Шаҳр<input class="k-city" value="${esc(data.city)}"></label>
    <label>Кишвар<input class="k-country" value="${esc(data.country)}"></label>
    <button type="button" title="Нест кун">✕</button>`;
  d.querySelector("button").onclick = () => d.remove();
  $("kids").appendChild(d);
}
$("addKid").addEventListener("click", () => addKid());

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function getKids() {
  return [...document.querySelectorAll(".kid")].map(k => ({
    last: k.querySelector(".k-last").value.trim(),
    first: k.querySelector(".k-first").value.trim(),
    birth: k.querySelector(".k-birth").value,
    city: k.querySelector(".k-city").value.trim(),
    country: k.querySelector(".k-country").value.trim()
  })).filter(k => k.last || k.first);
}

/* ---------- 3. Сурат ---------- */
$("photoFile").addEventListener("change", e => {
  const f = e.target.files[0], info = $("photoInfo"), img = $("photoPreview");
  if (!f) return;
  const url = URL.createObjectURL(f);
  const im = new Image();
  im.onload = () => {
    const kb = Math.round(f.size / 1024);
    const issues = [];
    if (im.width !== im.height) issues.push("сурат бояд квадрат бошад");
    if (im.width < 600 || im.width > 1200) issues.push("андоза бояд 600–1200 пиксел бошад");
    if (kb > 240) issues.push("ҳаҷм аз 240 КБ зиёд аст");
    if (!/jpe?g/i.test(f.type)) issues.push("формат бояд JPEG бошад");
    info.textContent = `${im.width}×${im.height}, ${kb} КБ — ` +
      (issues.length ? "Мушкилот: " + issues.join("; ") : "Андоза ва ҳаҷм мувофиқ аст ✅");
    info.className = "result " + (issues.length ? "bad" : "ok");
    img.src = url; img.classList.remove("hidden");
  };
  im.src = url;
});

/* ---------- 4. Нигоҳдорӣ ---------- */
function collect() {
  const d = {};
  FIELDS.forEach(id => d[id] = $(id).value.trim());
  d.kids = getKids();
  return d;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(collect()));
  alert("Нигоҳ дошта шуд (танҳо дар ин браузер).");
}

function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (!d) return;
    FIELDS.forEach(id => { if (d[id] !== undefined) $(id).value = d[id]; });
    (d.kids || []).forEach(addKid);
    toggleSpouse();
  } catch (e) {}
}

$("saveBtn").addEventListener("click", save);

$("clearBtn").addEventListener("click", () => {
  if (!confirm("Ҳамаи маълумот пок карда шавад?")) return;
  localStorage.removeItem(KEY);
  location.reload();
});

/* ---------- 5. Хулоса ---------- */
function validate(d) {
  document.querySelectorAll(".err").forEach(e => e.classList.remove("err"));
  const missing = [];
  REQUIRED.forEach(([id, label]) => {
    if (!d[id]) { missing.push(label); $(id).classList.add("err"); }
  });
  if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) {
    missing.push("Email нодуруст"); $("email").classList.add("err");
  }
  if (d.marital.startsWith("Married")) {
    if (!d.spLast || !d.spFirst || !d.spBirth) missing.push("Маълумоти ҳамсар");
  }
  if (/[\u0400-\u04FF]/.test(d.lastName + d.firstName + d.middleName)) {
    missing.push("Ном бояд бо ҳарфҳои лотинӣ бошад");
  }
  return missing;
}

function buildSummary(d) {
  let t = "=== GREEN CARD (DV) — МАЪЛУМОТИ ТАЙЁРШУДА ===\n\n";
  t += `Name: ${d.lastName}, ${d.firstName} ${d.middleName}\n`;
  t += `Gender: ${d.gender}\nDate of birth: ${d.birthDate}\n`;
  t += `Birth city: ${d.birthCity}\nBirth country: ${d.birthCountry}\n`;
  t += `Eligibility country: ${d.eligCountry || d.birthCountry}\n\n`;
  t += `Address: ${d.address}, ${d.city}, ${d.region} ${d.zip}\n`;
  t += `Country of residence: ${d.resCountry}\nPhone: ${d.phone}\nEmail: ${d.email}\n\n`;
  t += `Education: ${d.education}\nMarital status: ${d.marital}\n`;
  if (d.marital.startsWith("Married")) {
    t += `\nSpouse: ${d.spLast}, ${d.spFirst}\n  Born: ${d.spBirth}, ${d.spCity}, ${d.spCountry}\n  Gender: ${d.spGender}\n`;
  }
  t += `\nChildren: ${d.kids.length}\n`;
  d.kids.forEach((k, i) => {
    t += `  ${i + 1}) ${k.last}, ${k.first} — ${k.birth}, ${k.city}, ${k.country}\n`;
  });
  t += "\nОзод аст: ариза фақат дар https://dvprogram.state.gov пур карда мешавад.";
  return t;
}

$("summaryBtn").addEventListener("click", () => {
  const d = collect();
  const missing = validate(d);
  const m = $("missing"), s = $("summary");
  if (missing.length) {
    m.textContent = "Лутфан пур кунед / ислоҳ кунед: " + missing.join(", ");
    m.className = "result bad";
  } else {
    m.textContent = "Ҳамаи майдонҳои асосӣ пур шудаанд ✅";
    m.className = "result ok";
  }
  s.textContent = buildSummary(d);
  s.style.display = "block";
});

$("copyBtn").addEventListener("click", async () => {
  const text = buildSummary(collect());
  try {
    await navigator.clipboard.writeText(text);
    alert("Нусха шуд!");
  } catch (e) {
    $("summary").textContent = text;
    $("summary").style.display = "block";
    alert("Матнро дастӣ нусха кунед.");
  }
});

$("printBtn").addEventListener("click", () => {
  $("summary").textContent = buildSummary(collect());
  $("summary").style.display = "block";
  window.print();
});

/* ---------- Оғоз ---------- */
restore();