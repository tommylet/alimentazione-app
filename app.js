// =========================
// CONFIG BASE
// =========================
const giorni = ["Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato","Domenica"];
const proteineList = ["Pollo","Tonno","Salmone"];
const carboList    = ["Riso Basmati","Pasta Integrale","Cous Cous","Patate"];
const fruttaList   = ["Mela Golden","Kiwi","Banana","Fragole"];

const pastoPerc = {
  colazione: {P:0.15, C:0.20, F:0.15},
  spuntino:  {P:0.10, C:0.10, F:0.10},
  pranzo:    {P:0.35, C:0.35, F:0.35},
  spuntino2: {P:0.10, C:0.10, F:0.10},
  cena:      {P:0.30, C:0.25, F:0.30}
};

const CATEGORY_ICONS = {
  "Proteine": "🥩",
  "Carboidrati e Legumi": "🍚",
  "Grassi e Frutta Secca": "🥑",
  "Frutta": "🍎",
  "Verdura": "🥦",
  "Latticini e Derivati": "🥛",
  "Personalizzati": "🧾"
};

// =========================
// ALIMENTI NORMALIZZATI (per 100g)
// =========================
const alimentiCategorieBase = {
  "Proteine": {
    "Pollo": {kcal: 110, C: 0, P: 23, F: 0.8},
    "Tonno": {kcal: 96, C: 0, P: 23.3, F: 0.9},
    "Salmone": {kcal: 208, C: 0, P: 19.9, F: 13.6},
    "Merluzzo": {kcal: 70, C: 0, P: 16.8, F: 0.6},
    "Uovo": {kcal: 155, C: 1.1, P: 13, F: 11},
    "Albume": {kcal: 43, C: 0, P: 10.7, F: 0}
  },
  "Carboidrati e Legumi": {
    "Riso Basmati": {kcal: 365, C: 75, P: 8, F: 0.6},
    "Pasta Integrale": {kcal: 350, C: 66.3, P: 14, F: 1.8},
    "Cous Cous": {kcal: 376, C: 73.5, P: 12.2, F: 0.2},
    "Pane Integrale": {kcal: 247, C: 44.4, P: 8.8, F: 1.7},
    "Lenticchie": {kcal: 353, C: 60.1, P: 25.8, F: 0.8},
    "Ceci": {kcal: 164, C: 27.4, P: 8.9, F: 2.6},
    "Patate": {kcal: 77, C: 17.6, P: 2, F: 0.1},
    "Fiocchi d'Avena": {kcal: 375, C: 62.5, P: 12.5, F: 6.1}
  },
  "Grassi e Frutta Secca": {
    "Mandorle": {kcal: 579, C: 20.7, P: 21.1, F: 49.4},
    "Noci": {kcal: 654, C: 13.7, P: 15.2, F: 65.2},
    "Anacardi": {kcal: 604, C: 33, P: 15, F: 46},
    "Olio EVO": {kcal: 884, C: 0, P: 0, F: 100},
    "Avocado": {kcal: 238, C: 1.8, P: 4.4, F: 23}
  },
  "Frutta": {
    "Mela Golden": {kcal: 57, C: 14, P: 0.3, F: 0.2},
    "Banana": {kcal: 76, C: 17.4, P: 1.2, F: 0.3},
    "Kiwi": {kcal: 61, C: 14.6, P: 1.1, F: 0.5},
    "Fragole": {kcal: 32, C: 7.7, P: 0.7, F: 0.3}
  },
  "Verdura": {
    "Broccoli": {kcal: 33, C: 3.1, P: 3, F: 0.4},
    "Zucchine": {kcal: 17, C: 3.1, P: 1.2, F: 0.2},
    "Peperoni": {kcal: 20, C: 6, P: 1, F: 0.3},
    "Spinaci": {kcal: 23, C: 3.6, P: 2.9, F: 0.4}
  },
  "Latticini e Derivati": {
    "Fiocchi di Latte": {kcal: 80, C: 3, P: 12, F: 2.2},
    "Yogurt Greco 0% Fat": {kcal: 60, C: 4, P: 10, F: 0},
    "Budino Proteico": {kcal: 76, C: 5.2, P: 10, F: 1.5}
  }
};

// =========================
// STORAGE
// =========================
function getCustomFoods(){
  try { return JSON.parse(localStorage.getItem("alimentiPersonalizzati") || "{}"); }
  catch(e){ return {}; }
}
function setCustomFoods(obj){ localStorage.setItem("alimentiPersonalizzati", JSON.stringify(obj || {})); }
function flattenFoods(){
  const flat = {};
  for(const cat in alimentiCategorieBase)
    for(const nome in alimentiCategorieBase[cat]) flat[nome] = alimentiCategorieBase[cat][nome];
  const custom = getCustomFoods();
  for(const n in custom) flat[n] = custom[n];
  return flat;
}

// =========================
// MACRO UTILS
// =========================
function grammiDaMacro(alimento, macroType, targetGr){
  const a = flattenFoods()[alimento];
  if(!a) return 0;
  const per100 = a[macroType];
  return per100 > 0 ? (targetGr / per100 * 100).toFixed(0) : 0;
}
function macroFromGrams(nome, gr){
  const a = flattenFoods()[nome];
  if(!a) return {C:0,P:0,F:0,kcal:0};
  return {C: gr/100*a.C, P: gr/100*a.P, F: gr/100*a.F, kcal: gr/100*a.kcal};
}
function totaliGiorno(dayCard){
  return Array.from(dayCard.querySelectorAll(".pasto-card"))
    .map(recalcPasto)
    .reduce((a,b)=>({C:a.C+b.C,P:a.P+b.P,F:a.F+b.F,kcal:a.kcal+b.kcal}),{C:0,P:0,F:0,kcal:0});
}
function recalcPasto(el){
  const inputs = el.querySelectorAll(".grammi-input");
  let C=0,P=0,F=0,K=0;
  inputs.forEach(i=>{
    const m=macroFromGrams(i.dataset.alimento,Number(i.value)||0);
    C+=m.C;P+=m.P;F+=m.F;K+=m.kcal;
  });
  el.querySelector(".macro-display").textContent=`Kcal: ${K.toFixed(0)} | C: ${C.toFixed(1)}g • P: ${P.toFixed(1)}g • F: ${F.toFixed(1)}g`;
  return {C,P,F,kcal:K};
}

// =========================
// CALCOLO TDEE
// =========================
function mifflinStJeor({sex, age, weight, height}){
  const s = (sex === "M") ? 5 : -161;
  return (10*weight) + (6.25*height) - (5*age) + s;
}
const goalCfg = {
  def:  { kcalAdj: -0.15, macro:{ C:40, P:35, F:25 } },
  main: { kcalAdj:  0.00, macro:{ C:45, P:30, F:25 } },
  bulk: { kcalAdj:  0.10, macro:{ C:50, P:25, F:25 } }
};
function autoCalcTDEE(){
  const sex = document.getElementById("sex").value;
  const age = +document.getElementById("age").value;
  const weight = +document.getElementById("weight").value;
  const height = +document.getElementById("height").value;
  const activity = +document.getElementById("activity").value;
  const goal = document.getElementById("goal").value;
  const bmr = mifflinStJeor({sex, age, weight, height});
  let tdee = bmr * activity * (1 + (goalCfg[goal]?.kcalAdj || 0));
  document.getElementById("tdee").value = Math.round(tdee);
  const m = goalCfg[goal].macro;
  document.getElementById("carb").value = m.C;
  document.getElementById("prot").value = m.P;
  document.getElementById("fat").value  = m.F;
}

// =========================
// HELPER
// =========================
function mealKey(title){
  switch(title){
    case "Colazione": return "colazione";
    case "Spuntino Mattina": return "spuntino";
    case "Pranzo": return "pranzo";
    case "Spuntino Pomeriggio": return "spuntino2";
    case "Cena": return "cena";
    default: return "colazione";
  }
}
function targetMealKcal(tdee, carbPerc, protPerc, fatPerc, key){
  const pc = pastoPerc[key];
  return tdee * ( carbPerc*pc.C + protPerc*pc.P + fatPerc*pc.F );
}
function balanceMealToTarget(pastoEl, targetKcal){
  const MAX_ITERS = 12;
  const TOL = 0.03;
  const inputs = Array.from(pastoEl.querySelectorAll(".grammi-input"));
  if (!inputs.length || targetKcal <= 0) return;
  const currentKcal = () => inputs.reduce((K,i)=>K+macroFromGrams(i.dataset.alimento,Number(i.value)||0).kcal,0);
  let k = currentKcal();
  if (k === 0) return;
  for (let it=0; it<MAX_ITERS; it++){
    const ratio = targetKcal / k;
    if (Math.abs(1 - ratio) <= TOL) break;
    const step = Math.max(0.7, Math.min(1.3, ratio));
    inputs.forEach(i => {
      const g = Number(i.value)||0;
      i.value = Math.max(0, g * step).toFixed(0);
    });
    k = currentKcal();
  }
  recalcPasto(pastoEl);
}

// =========================
// GENERAZIONE PIANO
// =========================
function generatePlan(){
  let tdee = +document.getElementById("tdee").value;
  if (!tdee || tdee <= 0) { autoCalcTDEE(); tdee = +document.getElementById("tdee").value || 2000; }
  const carbPerc = +document.getElementById("carb").value/100;
  const protPerc = +document.getElementById("prot").value/100;
  const fatPerc  = +document.getElementById("fat").value/100;

  const totalCarbGr = tdee * carbPerc / 4;
  const totalProtGr = tdee * protPerc / 4;
  const totalFatGr  = tdee * fatPerc  / 9;

  const breakfastPatterns = [
    [[ "Fiocchi d'Avena","C" ], [ "Yogurt Greco 0% Fat","P" ], [ fruttaList[0], "C" ]],
    [[ "Uovo","P" ], [ "Albume","P" ], [ "Banana","C" ]],
    [[ "Fiocchi di Latte","P" ], [ "Pane Integrale","C" ], [ "Mandorle","F" ]],
    [[ "Budino Proteico","P" ], [ fruttaList[1], "C" ], [ "Noci","F" ]],
  ];

  let html = "";
  for(let i=0;i<7;i++){
    const giorno = giorni[i];
    html += `<div class="day-card"><h2>${giorno}</h2>`;

    // Colazione
    const bf = breakfastPatterns[i % breakfastPatterns.length];
    html += `<div class="pasto-card"><h3>Colazione</h3>`;
    bf.forEach(([nome,macro])=>{
      const totalByMacro = (macro==="C")?totalCarbGr:(macro==="P")?totalProtGr:totalFatGr;
      const grams = grammiDaMacro(nome, macro, totalByMacro * pastoPerc.colazione[macro]);
      html += `${nome} <input class="grammi-input" data-alimento="${nome}" value="${grams}">g<br>`;
    });
    html += `<div class="macro-display"></div></div>`;

    // Spuntino Mattina
    const sp1F = fruttaList[i%fruttaList.length];
    html += `<div class="pasto-card"><h3>Spuntino Mattina</h3>`;
    [["Fiocchi di Latte","P"],[sp1F,"C"],["Mandorle","F"]].forEach(([nome,macro])=>{
      const totalByMacro = (macro==="C")?totalCarbGr:(macro==="P")?totalProtGr:totalFatGr;
      const grams = grammiDaMacro(nome, macro, totalByMacro * pastoPerc.spuntino[macro]);
      html += `${nome} <input class="grammi-input" data-alimento="${nome}" value="${grams}">g<br>`;
    });
    html += `<div class="macro-display"></div></div>`;

    // Pranzo
    const pranzoP = proteineList[i%proteineList.length];
    const pranzoC = carboList[i%carboList.length];
    html += `<div class="pasto-card"><h3>Pranzo</h3>`;
    [[pranzoP,"P"],[pranzoC,"C"],["Olio EVO","F"]].forEach(([nome,macro])=>{
      const totalByMacro = (macro==="C")?totalCarbGr:(macro==="P")?totalProtGr:totalFatGr;
      const grams = grammiDaMacro(nome, macro, totalByMacro * pastoPerc.pranzo[macro]);
      html += `${nome} <input class="grammi-input" data-alimento="${nome}" value="${grams}">g<br>`;
    });
    html += `Verdure 150g<br>`;
    html += `<div class="macro-display"></div></div>`;

    // Spuntino Pomeriggio
    const sp2F = fruttaList[(i+1)%fruttaList.length];
    html += `<div class="pasto-card"><h3>Spuntino Pomeriggio</h3>`;
    [["Fiocchi di Latte","P"],[sp2F,"C"],["Mandorle","F"]].forEach(([nome,macro])=>{
      const totalByMacro = (macro==="C")?totalCarbGr:(macro==="P")?totalProtGr:totalFatGr;
      const grams = grammiDaMacro(nome, macro, totalByMacro * pastoPerc.spuntino2[macro]);
      html += `${nome} <input class="grammi-input" data-alimento="${nome}" value="${grams}">g<br>`;
    });
    html += `<div class="macro-display"></div></div>`;

    // Cena
    const cenaP = proteineList[(i+1)%proteineList.length];
    const cenaC = carboList[(i+1)%carboList.length];
    html += `<div class="pasto-card"><h3>Cena</h3>`;
    [[cenaP,"P"],[cenaC,"C"],["Olio EVO","F"]].forEach(([nome,macro])=>{
      const totalByMacro = (macro==="C")?totalCarbGr:(macro==="P")?totalProtGr:totalFatGr;
      const grams = grammiDaMacro(nome, macro, totalByMacro * pastoPerc.cena[macro]);
      html += `${nome} <input class="grammi-input" data-alimento="${nome}" value="${grams}">g<br>`;
    });
    html += `Verdure 150g<br>`;
    html += `<div class="macro-display"></div></div>`;

    html += `</div>`;
  }

  document.getElementById("planContainer").innerHTML = html;

  document.querySelectorAll(".grammi-input").forEach(i=>i.addEventListener("input",e=>{
    recalcPasto(e.target.closest(".pasto-card"));
    updateChartsFromPlan();
    savePlan();
  }));
  document.querySelectorAll(".pasto-card").forEach(recalcPasto);

  // Bilanciamento per pasto
  const dayCards = document.querySelectorAll(".day-card");
  dayCards.forEach(dayCard=>{
    const pasti = Array.from(dayCard.querySelectorAll(".pasto-card"));
    pasti.forEach(pastoEl=>{
      const title = pastoEl.querySelector("h3").textContent;
      const key = mealKey(title);
      const carbPerc = +document.getElementById("carb").value/100;
      const protPerc = +document.getElementById("prot").value/100;
      const fatPerc  = +document.getElementById("fat").value/100;
      const tdee = +document.getElementById("tdee").value || 2000;
      const targetK = targetMealKcal(tdee, carbPerc, protPerc, fatPerc, key);
      balanceMealToTarget(pastoEl, targetK);
    });
  });

  savePlan();
  populateChartDaySelect();
  updateChartsFromPlan();
}

// =========================
// ESPORTA / IMPORTA DATI
// =========================
function exportToJSON(){
  const data = localStorage.getItem("pianoAlimentare") || "[]";
  const blob = new Blob([data], {type: "application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "piano_alimentare.json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
}
function importFromJSON(file){
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const plan = JSON.parse(reader.result);
      if(!Array.isArray(plan)) throw new Error("Formato non valido");
      localStorage.setItem("pianoAlimentare", JSON.stringify(plan));
      loadPlan();
      alert("Piano importato correttamente ✅");
    } catch(e){
      alert("File JSON non valido ❌");
    }
  };
  reader.readAsText(file);
}

// =========================
// ESPORTA PDF (7 giorni)
// =========================
function exportToPDF(){
  if (!window.jspdf || !window.jspdf.jsPDF) { alert("Libreria PDF non caricata"); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const left = 12, right = 198, lineH = 6;
  const today = new Date();
  const dateStr = today.toISOString().slice(0,10); // YYYY-MM-DD

  const nome = (prompt("Inserisci il tuo nome per l'intestazione del PDF:", "") || "").trim();
  const title = nome ? `Piano Alimentare Settimanale di ${nome}` : "Piano Alimentare Settimanale";
  const sub = `Generato il ${dateStr}`;

  let y = 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(title, left, y); y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(sub, left, y); y += 6;

  const planDataStr = localStorage.getItem("pianoAlimentare");
  if(!planDataStr){ alert("Nessun piano da esportare. Genera il piano prima."); return; }
  let plan;
  try { plan = JSON.parse(planDataStr); } catch(e){ alert("Dati piano non validi"); return; }

  const foods = flattenFoods();

  const sumMeal = (alimentiObj) => {
    let C=0,P=0,F=0,K=0;
    for (const [nome,gr] of Object.entries(alimentiObj||{})){
      const a = foods[nome];
      const g = Number(gr)||0;
      if(a){
        C += g/100*a.C; P += g/100*a.P; F += g/100*a.F; K += g/100*a.kcal;
      }
    }
    return {C,P,F,kcal:K};
  };

  const addLine = (text) => {
    if (y > 282) { doc.addPage(); y = 14; }
    doc.text(String(text), left, y); y += lineH;
  };

  plan.forEach((day) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    addLine(`Giorno: ${day.day}`);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    (day.pasti||[]).forEach(p => {
      const emoji = (p.name.includes("Colazione")) ? "🥣" :
                    (p.name.includes("Pranzo")) ? "🍱" :
                    (p.name.includes("Cena")) ? "🍽️" : "🍎";
      addLine(`${emoji} ${p.name}`);

      for (const [nome, gr] of Object.entries(p.alimenti||{})){
        addLine(` - ${nome} ${gr} g`);
      }

      const t = sumMeal(p.alimenti);
      addLine(`  ➜ Totale: ${t.kcal.toFixed(0)} kcal | C: ${t.C.toFixed(1)} g • P: ${t.P.toFixed(1)} g • F: ${t.F.toFixed(1)} g`);
      y += 2;
    });

    y += 2;
    doc.setDrawColor(200);
    doc.line(left, y, right, y);
    y += 4;
  });

  doc.save(`PianoAlimentare_${dateStr}.pdf`);
}

// =========================
// GRAFICI
// =========================
let pieChart=null,barChart=null;
function populateChartDaySelect(){
  const s=document.getElementById("chartDay");
  s.innerHTML=giorni.map((g,i)=>`<option value="${i}">${g}</option>`).join("");
  s.onchange=updateChartsFromPlan;
}
function computeDayTotalsFromDOM(){
  return Array.from(document.querySelectorAll(".day-card")).map(c=>totaliGiorno(c));
}
function updateChartsFromPlan(){
  if(typeof Chart==="undefined")return;
  const t=computeDayTotalsFromDOM();
  if(!t.length){if(pieChart)pieChart.destroy();if(barChart)barChart.destroy();return;}
  const dayIdx=+document.getElementById("chartDay").value||0;
  const d=t[dayIdx];
  const ctxPie=document.getElementById("macroPie").getContext("2d");
  if(pieChart)pieChart.destroy();
  pieChart=new Chart(ctxPie,{
    type:"pie",
    data:{labels:["Carbo","Prot","Grassi"],datasets:[{data:[d.C,d.P,d.F]}]},
    options:{plugins:{title:{display:true,text:`Macro — ${giorni[dayIdx]}`}}}
  });
  const ctxBar=document.getElementById("kcalBar").getContext("2d");
  if(barChart)barChart.destroy();
  barChart=new Chart(ctxBar,{
    type:"bar",
    data:{labels:giorni,datasets:[{label:"Kcal totali",data:t.map(x=>x.kcal)}]},
    options:{responsive:true,plugins:{title:{display:true,text:"Kcal per giorno (piano generato)"}},scales:{y:{beginAtZero:true}}}
  });
}

// =========================
// SALVATAGGIO PIANO
// =========================
function savePlan(){
  const planData = [];
  document.querySelectorAll(".day-card").forEach(day=>{
    const dayName = day.querySelector("h2").textContent;
    const pasti = [];
    day.querySelectorAll(".pasto-card").forEach(pasto=>{
      const pastoName = pasto.querySelector("h3").textContent;
      const alimentiGr = {};
      pasto.querySelectorAll(".grammi-input").forEach(input=>{
        alimentiGr[input.dataset.alimento] = input.value;
      });
      pasti.push({name: pastoName, alimenti: alimentiGr});
    });
    planData.push({day: dayName, pasti});
  });
  localStorage.setItem("pianoAlimentare", JSON.stringify(planData));
}
function loadPlan(){
  const saved = localStorage.getItem("pianoAlimentare");
  if(!saved) return false;
  try{
    const planData = JSON.parse(saved);
    let html = "";
    planData.forEach(day=>{
      html += `<div class="day-card"><h2>${day.day}</h2>`;
      day.pasti.forEach(pasto=>{
        html += `<div class="pasto-card"><h3>${pasto.name}</h3>`;
        for(const [alimento, gr] of Object.entries(pasto.alimenti)){
          html += `${alimento} <input class="grammi-input" data-alimento="${alimento}" value="${gr}">g<br>`;
        }
        html += `<div class="macro-display"></div></div>`;
      });
      html += `</div>`;
    });
    document.getElementById("planContainer").innerHTML = html;
    document.querySelectorAll(".grammi-input").forEach(input=>{
      input.addEventListener("input", e=>{
        recalcPasto(e.target.closest(".pasto-card"));
        updateChartsFromPlan();
        savePlan();
      });
    });
    document.querySelectorAll(".pasto-card").forEach(recalcPasto);
    populateChartDaySelect();
    updateChartsFromPlan();
    return true;
  }catch(e){
    console.warn("Errore caricamento piano:", e);
    return false;
  }
}

// =========================
// GESTIONE ALIMENTI (ricerca + personalizzati)
// =========================
function refreshFoodsList(){
  const container=document.getElementById("foodsList");
  const q=(document.getElementById("foodSearch").value||"").toLowerCase();
  let html="";
  for(const [cat,items] of Object.entries(alimentiCategorieBase)){
    const f=Object.entries(items).filter(([n])=>n.toLowerCase().includes(q));
    if(!f.length&&q)continue;
    const icon=CATEGORY_ICONS[cat]||"";
    html+=`<div class="category-block"><div class="category-title">${icon} ${cat}</div><div class="category-items">`;
    (f.length?f:Object.entries(items)).forEach(([n,v])=>{
      html+=`<div class="food-pill">${n}: ${v.kcal} kcal | C:${v.C} P:${v.P} F:${v.F}</div>`;
    });
    html+=`</div></div>`;
  }
  const custom=getCustomFoods();
  const customArr=Object.entries(custom).filter(([n])=>n.toLowerCase().includes(q));
  if(customArr.length||(!q&&Object.keys(custom).length)){
    const icon=CATEGORY_ICONS["Personalizzati"];
    html+=`<div class="category-block"><div class="category-title">${icon} Personalizzati</div><div class="category-items">`;
    customArr.forEach(([n,v])=>{
      html+=`<div class="food-pill">${n}: ${v.kcal} kcal | C:${v.C} P:${v.P} F:${v.F} <button data-remove="${n}" class="secondary" style="margin-left:8px;padding:4px 8px;">Rimuovi</button></div>`;
    });
    html+=`</div></div>`;
  }
  container.innerHTML=html;
  container.querySelectorAll("button[data-remove]").forEach(btn=>{
    btn.onclick=()=>{const c=getCustomFoods();delete c[btn.dataset.remove];setCustomFoods(c);refreshFoodsList();}
  });
}
function addOrUpdateFood(){
  const n=document.getElementById("foodName").value.trim();
  const kcal=+document.getElementById("foodKcal").value||0;
  const C=+document.getElementById("foodC").value||0;
  const P=+document.getElementById("foodP").value||0;
  const F=+document.getElementById("foodF").value||0;
  if(!n){alert("Inserisci il nome dell'alimento");return;}
  const c=getCustomFoods();c[n]={kcal,C,P,F};setCustomFoods(c);
  ["foodName","foodKcal","foodC","foodP","foodF"].forEach(id=>document.getElementById(id).value="");
  refreshFoodsList();
}
function resetFoods(){setCustomFoods({});refreshFoodsList();}

// =========================
// INIT
// =========================
window.addEventListener("DOMContentLoaded",()=>{
  document.getElementById("autoCalc").onclick=autoCalcTDEE;
  document.getElementById("generatePlan").onclick=generatePlan;
  document.getElementById("resetPlan").onclick=()=>{
    localStorage.removeItem("pianoAlimentare");
    document.getElementById("planContainer").innerHTML="<p class='info-text'>Premi 'Genera Piano' per creare il piano.</p>";
    updateChartsFromPlan();
  };
  document.getElementById("goal").onchange=autoCalcTDEE;
  document.getElementById("addFood").onclick=addOrUpdateFood;
  document.getElementById("resetFoods").onclick=resetFoods;
  document.getElementById("foodSearch").oninput=refreshFoodsList;
  document.getElementById("exportJSON").onclick=exportToJSON;
  document.getElementById("exportPDF").onclick=exportToPDF;
  document.getElementById("importJSON").onclick=()=>document.getElementById("importFile").click();
  document.getElementById("importFile").onchange=(e)=>{
    if (e.target.files && e.target.files[0]) importFromJSON(e.target.files[0]);
  };

  refreshFoodsList();
  const loaded=loadPlan();
  if(!loaded) document.getElementById("planContainer").innerHTML="<p class='info-text'>Premi 'Genera Piano' per creare il piano.</p>";
  console.log("✅ App pronta con PDF/JSON");
});
