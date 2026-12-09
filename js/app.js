// CHINATEA 鲜叶局 (chinatea.pvf.cc) · 交互逻辑引擎

(function () {
  "use strict";

  const DATA = window.CHINATEA_DATA;
  if (!DATA) return;

  // 1. Header Scroll State & Mobile Menu
  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  function syncHeaderScroll() {
    if (window.scrollY > 36) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Section 1: Sleep-Safe & Lazy-Level Matcher + Digital Tea Receipt
  const matcherState = {
    time: "noon",
    gear: "bottle",
    flavor: "floral"
  };

  function pickBestTea() {
    const candidates = DATA.teas.slice();
    let best = candidates[0];
    let bestScore = -999;

    candidates.forEach(function (tea) {
      let score = 0;
      if (tea.flavorGroup === matcherState.flavor) score += 45;
      const caf = matcherState.gear === "mug" ? tea.caffeineHotMg : tea.caffeineColdMg;

      if (matcherState.time === "morning") {
        score += Math.min(30, caf * 0.55);
      } else if (matcherState.time === "noon") {
        score += (caf >= 18 && caf <= 48) ? 26 : 12;
      } else if (matcherState.time === "late") {
        score += (42 - caf) * 0.9;
        if (tea.tags.includes("afternoon")) score += 16;
      } else if (matcherState.time === "night") {
        score += (38 - caf) * 1.35;
        if (tea.id === "aged-shoumei" || tea.id === "white-peony" || tea.id === "anji-baicha") score += 22;
      }

      if (matcherState.gear === "bottle" && tea.tags.includes("cold")) score += 14;
      if (score > bestScore) {
        bestScore = score;
        best = tea;
      }
    });
    return best;
  }

  function renderMatcher() {
    const tea = pickBestTea();
    const isHot = matcherState.gear === "mug";
    const cafMg = isHot ? tea.caffeineHotMg : (matcherState.gear === "icecup" ? Math.round(tea.caffeineColdMg * 0.85) : tea.caffeineColdMg);
    const americanoRatio = (cafMg / 180).toFixed(2);
    const cafBarWidth = Math.max(8, Math.min(96, Math.round((cafMg / 180) * 100)));

    let formula = tea.coldFormula;
    if (matcherState.gear === "mug") formula = tea.mugFormula;
    if (matcherState.gear === "icecup") formula = tea.iceMixFormula;

    let verdict = "";
    if (cafMg <= 22) {
      verdict = "睡眠安全评估：单杯咖啡因仅约 " + cafMg + "mg（不足 1/8 杯美式），搭配高茶氨酸缓释，傍晚或夜间饮用对 23:00 入睡极其友好。";
    } else if (cafMg <= 42) {
      verdict = "睡眠安全评估：单杯咖啡因约 " + cafMg + "mg，提神平缓不心慌；一般人群下午四点前饮用无睡眠压力。";
    } else {
      verdict = "睡眠安全评估：热泡释放约 " + cafMg + "mg 咖啡因，开机续航力强！建议在 15:00 前享用以防夜间浅眠。";
    }

    const timeMap = {
      morning: "早八开机档",
      noon: "午后防困档",
      late: "傍晚防失眠档",
      night: "夜间轻负担档"
    };
    const gearMap = {
      bottle: "500ml 矿泉水瓶冷萃",
      mug: "350ml 工位马克杯",
      icecup: "便利店冰杯特调"
    };

    const saved = (18 - tea.cupCost).toFixed(1);
    document.getElementById("receiptStamp").textContent = "鲜叶处方 · " + timeMap[matcherState.time] + " · " + gearMap[matcherState.gear];
    document.getElementById("receiptPriceLine").textContent = "单杯约 ¥" + tea.cupCost.toFixed(1) + " · 比点现制茶省 ¥" + saved;
    document.getElementById("receiptTeaName").textContent = tea.name;
    document.getElementById("receiptOrigin").textContent = tea.category + " · " + tea.origin + " · 口粮参考价 ¥" + tea.pricePerGram + "/克";
    document.getElementById("receiptFormula").textContent = formula;
    document.getElementById("receiptCafVal").textContent = cafMg + " mg · 约 " + americanoRatio + " 杯美式";
    document.getElementById("receiptCafBar").style.width = cafBarWidth + "%";
    document.getElementById("receiptTheanineVal").textContent = tea.theanineScore + " / 100";
    document.getElementById("receiptTheanineBar").style.width = tea.theanineScore + "%";
    document.getElementById("receiptVerdict").textContent = verdict;

    matcherState.currentReceiptText = [
      "【CHINATEA 鲜叶局 · 今日饮茶小票】",
      "匹配场景：" + timeMap[matcherState.time] + " × " + gearMap[matcherState.gear],
      "今日推荐：" + tea.name + "（" + tea.category + "）",
      "前中后调：" + tea.topNote + " / " + tea.heartNote + " / " + tea.baseNote,
      "极简泡法：" + formula,
      "体感账本：咖啡因约 " + cafMg + "mg（约 " + americanoRatio + " 杯美式） · 单杯成本约 ¥" + tea.cupCost.toFixed(1),
      "在线寻茶：https://chinatea.pvf.cc"
    ].join("\n");
  }

  document.querySelectorAll("[data-matcher-group]").forEach(function (rail) {
    const group = rail.getAttribute("data-matcher-group");
    rail.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        rail.querySelectorAll(".seg-btn").forEach(function (b) {
          b.setAttribute("aria-checked", "false");
        });
        btn.setAttribute("aria-checked", "true");
        matcherState[group] = btn.getAttribute("data-val");
        document.getElementById("copyFeedback").textContent = "";
        renderMatcher();
      });
    });
  });

  const copyBtn = document.getElementById("copyReceiptBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const text = matcherState.currentReceiptText || "";
      const fb = document.getElementById("copyFeedback");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          fb.textContent = "已复制小票，可直接发小红书或备忘录";
        }).catch(function () {
          fb.textContent = "复制就绪：" + DATA.teas[0].name;
        });
      } else {
        fb.textContent = "已生成今日饮茶小票";
      }
    });
  }
  renderMatcher();

  // 3. Section 2: 2D Flavor Spectrum & Real-Time Liquor Visualizer
  const board = document.getElementById("spectrumBoard");
  const quickRail = document.getElementById("teaQuickRail");
  let activeTeaId = DATA.teas[0].id;
  let activeSpectrumFilter = "all";

  function selectSpecimen(teaId) {
    activeTeaId = teaId;
    const tea = DATA.teas.find(function (t) { return t.id === teaId; }) || DATA.teas[0];

    document.getElementById("liquorStopLight").setAttribute("stop-color", tea.liquorHex);
    document.getElementById("liquorStopDeep").setAttribute("stop-color", tea.liquorDeep);
    document.getElementById("specName").textContent = tea.name;
    document.getElementById("specOrigin").textContent = tea.category + " · " + tea.origin;
    document.getElementById("specTop").textContent = tea.topNote;
    document.getElementById("specHeart").textContent = tea.heartNote;
    document.getElementById("specBase").textContent = tea.baseNote;
    document.getElementById("specCaf").textContent = "冷萃 " + tea.caffeineColdMg + "mg / 热泡 " + tea.caffeineHotMg + "mg";
    document.getElementById("specPrice").textContent = "¥" + tea.pricePerGram + "/g";
    document.getElementById("specCup").textContent = "约 ¥" + tea.cupCost.toFixed(1) + "/杯";
    document.getElementById("specTip").textContent = "防翻车提示：" + tea.antiFailTip;

    board.querySelectorAll(".spectrum-node").forEach(function (node) {
      const id = node.getAttribute("data-tea-id");
      node.classList.toggle("is-active", id === activeTeaId);
    });
    quickRail.querySelectorAll(".tea-list-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-tea-id") === activeTeaId));
    });
  }

  function buildSpectrumNodes() {
    DATA.teas.forEach(function (tea) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "spectrum-node";
      node.setAttribute("data-tea-id", tea.id);
      node.setAttribute("aria-label", tea.name + "（点击查看汤色与香调）");
      node.title = tea.name;
      const leftPct = 8 + (tea.x * 0.84);
      const topPct = 90 - (tea.y * 0.80);
      node.style.left = leftPct + "%";
      node.style.top = topPct + "%";
      node.style.backgroundColor = tea.liquorHex;
      node.addEventListener("click", function () { selectSpecimen(tea.id); });
      node.addEventListener("mouseenter", function () { selectSpecimen(tea.id); });
      board.appendChild(node);

      const qBtn = document.createElement("button");
      qBtn.type = "button";
      qBtn.className = "tea-list-btn";
      qBtn.setAttribute("data-tea-id", tea.id);
      qBtn.setAttribute("aria-pressed", "false");
      qBtn.textContent = tea.name;
      qBtn.addEventListener("click", function () { selectSpecimen(tea.id); });
      quickRail.appendChild(qBtn);
    });
  }

  function applySpectrumFilter(filterKey) {
    activeSpectrumFilter = filterKey;
    let firstVisible = null;
    DATA.teas.forEach(function (tea) {
      const match = filterKey === "all" || tea.tags.includes(filterKey);
      if (match && !firstVisible) firstVisible = tea.id;
      const node = board.querySelector('.spectrum-node[data-tea-id="' + tea.id + '"]');
      const qBtn = quickRail.querySelector('.tea-list-btn[data-tea-id="' + tea.id + '"]');
      if (node) node.classList.toggle("is-dimmed", !match);
      if (qBtn) qBtn.style.display = match ? "" : "none";
    });
    const currentTea = DATA.teas.find(function (t) { return t.id === activeTeaId; });
    if (currentTea && filterKey !== "all" && !currentTea.tags.includes(filterKey) && firstVisible) {
      selectSpecimen(firstVisible);
    }
  }

  buildSpectrumNodes();
  selectSpecimen(activeTeaId);

  document.querySelectorAll("#spectrumFilterRail .seg-btn").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll("#spectrumFilterRail .seg-btn").forEach(function (t) {
        t.setAttribute("aria-selected", "false");
      });
      tab.setAttribute("aria-selected", "true");
      applySpectrumFilter(tab.getAttribute("data-filter"));
    });
  });

  // 4. Section 3: Convenience-Store 3-Minute Tea Mixology Bar
  const mixologyRail = document.getElementById("mixologyRail");
  const highballGlass = document.getElementById("highballGlass");

  function renderMixology(recipeId) {
    const r = DATA.mixologyRecipes.find(function (item) { return item.id === recipeId; }) || DATA.mixologyRecipes[0];
    mixologyRail.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-recipe-id") === r.id));
    });

    highballGlass.innerHTML = "";
    r.layers.forEach(function (layer) {
      const div = document.createElement("div");
      div.className = "glass-layer";
      div.style.height = layer.ratio + "%";
      div.style.backgroundColor = layer.color;
      div.textContent = layer.label;
      highballGlass.appendChild(div);
    });

    const totalMl = r.teaMl + r.mixerMl;
    document.getElementById("glassMetaCaption").textContent = "满冰杯总液量约 " + totalMl + "ml";
    document.getElementById("mixSubtitle").textContent = r.subtitle;
    document.getElementById("mixName").textContent = r.name;
    document.getElementById("mixStepTea").textContent = "原叶茶底：" + r.teaName + " " + r.teaMl + "ml";
    document.getElementById("mixStepMixer").textContent = "便利店搭档：" + r.mixerName + " " + r.mixerMl + "ml";
    document.getElementById("mixStepGarnish").textContent = "冰块与点缀：" + r.garnish;
    document.getElementById("mixStepCal").textContent = "热量与成本：整杯约 " + r.calories + " kcal（比市售奶茶少摄入约 " + r.savedKcal + " kcal） · 原料合计约 ¥" + r.costYuan.toFixed(1);
    document.getElementById("mixTip").textContent = "防翻车口诀：" + r.tip;
  }

  DATA.mixologyRecipes.forEach(function (r, idx) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seg-btn";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
    btn.setAttribute("data-recipe-id", r.id);
    btn.textContent = r.name;
    btn.addEventListener("click", function () { renderMixology(r.id); });
    mixologyRail.appendChild(btn);
  });
  renderMixology(DATA.mixologyRecipes[0].id);

  // 5. Section 4A: Cold-Brew vs Hot-Steep Extraction Lab
  function renderExtraction(modeKey) {
    const m = DATA.extractionModes[modeKey] || DATA.extractionModes.cold4c;
    document.getElementById("extSummary").textContent = m.summary;
    document.getElementById("extCafText").textContent = m.caffeineText;
    document.getElementById("extCafBar").style.width = m.caffeinePct + "%";
    document.getElementById("extEgcgText").textContent = m.egcgText;
    document.getElementById("extEgcgBar").style.width = m.egcgPct + "%";
    document.getElementById("extTheaText").textContent = m.theanineText;
    document.getElementById("extTheaBar").style.width = m.theaninePct + "%";
    document.getElementById("extRule").textContent = "实操公式：" + m.recipeRule;
  }

  document.querySelectorAll("#extractionRail .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#extractionRail .seg-btn").forEach(function (b) {
        b.setAttribute("aria-selected", "false");
      });
      btn.setAttribute("aria-selected", "true");
      renderExtraction(btn.getAttribute("data-mode"));
    });
  });

  // 6. Section 4B: Interactive Steep Timer with Web Audio Chime
  let timerBaseSec = 90;
  let timerRemainSec = 90;
  let timerHandle = null;

  function formatSec(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function playGentleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99].forEach(function (freq, i) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    } catch (e) {
      // Audio optional fallback
    }
  }

  const timerReadout = document.getElementById("timerReadout");
  const timerToggleBtn = document.getElementById("timerToggleBtn");
  const timerResetBtn = document.getElementById("timerResetBtn");
  const timerStatus = document.getElementById("timerStatus");

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
    timerToggleBtn.textContent = "开始冲泡计时";
  }

  document.querySelectorAll("#timerPresetRail .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      stopTimer();
      document.querySelectorAll("#timerPresetRail .seg-btn").forEach(function (b) {
        b.setAttribute("aria-checked", "false");
      });
      btn.setAttribute("aria-checked", "true");
      timerBaseSec = parseInt(btn.getAttribute("data-sec"), 10) || 90;
      timerRemainSec = timerBaseSec;
      timerReadout.textContent = formatSec(timerRemainSec);
      timerStatus.textContent = "";
    });
  });

  timerToggleBtn.addEventListener("click", function () {
    if (timerHandle) {
      stopTimer();
      timerStatus.textContent = "已暂停";
      return;
    }
    if (timerRemainSec <= 0) timerRemainSec = timerBaseSec;
    timerStatus.textContent = "正在萃取中...";
    timerToggleBtn.textContent = "暂停计时";
    timerHandle = setInterval(function () {
      timerRemainSec -= 1;
      timerReadout.textContent = formatSec(Math.max(0, timerRemainSec));
      if (timerRemainSec <= 0) {
        stopTimer();
        playGentleChime();
        timerStatus.textContent = "时间到！现在出汤鲜甜不涩";
      }
    }, 1000);
  });

  timerResetBtn.addEventListener("click", function () {
    stopTimer();
    timerRemainSec = timerBaseSec;
    timerReadout.textContent = formatSec(timerRemainSec);
    timerStatus.textContent = "";
  });

  // 7. Section 4C: Yearly Savings & Sugar Calculator
  let compareUnitPrice = 18;
  let compareSugarCubes = 7;
  const cupsRange = document.getElementById("cupsRange");

  function renderSavings() {
    const cupsWeek = parseInt(cupsRange.value, 10) || 7;
    document.getElementById("cupsPerWeekVal").textContent = cupsWeek + " 杯 / 周";
    const yearlyCups = cupsWeek * 52;
    const savedMoney = Math.round(yearlyCups * (compareUnitPrice - 1.8));
    const savedSugar = yearlyCups * compareSugarCubes;
    const sugarPart = savedSugar > 0
      ? " · 少摄入约 " + savedSugar.toLocaleString("zh-CN") + " 块方糖"
      : " · 茶香升级且零塑料瓶囤积";
    document.getElementById("yearlySavingsText").textContent =
      "每年净省 ¥" + savedMoney.toLocaleString("zh-CN") + sugarPart;
  }

  document.querySelectorAll("#compareDrinkRail .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#compareDrinkRail .seg-btn").forEach(function (b) {
        b.setAttribute("aria-checked", "false");
      });
      btn.setAttribute("aria-checked", "true");
      compareUnitPrice = parseFloat(btn.getAttribute("data-price")) || 18;
      compareSugarCubes = parseInt(btn.getAttribute("data-sugar"), 10) || 0;
      renderSavings();
    });
  });
  cupsRange.addEventListener("input", renderSavings);
  renderSavings();

  // 8. Section 5: Anti-Jargon Translator Directory
  let activeGlossaryCat = "all";
  const glossarySearch = document.getElementById("glossarySearch");
  const glossaryList = document.getElementById("glossaryList");

  function renderGlossary() {
    const q = (glossarySearch.value || "").trim().toLowerCase();
    const filtered = DATA.glossary.filter(function (item) {
      const catOk = activeGlossaryCat === "all" || item.category === activeGlossaryCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.jargon.toLowerCase().includes(q) ||
        item.plain.toLowerCase().includes(q) ||
        item.action.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      glossaryList.innerHTML = '<div class="glossary-item"><h3>暂未收录该词条</h3><p class="glossary-plain">试试搜索“回甘”“锁喉”“私房茶”“特级”或“冷泡”。</p></div>';
      return;
    }

    glossaryList.innerHTML = filtered.map(function (item) {
      return (
        '<article class="glossary-item">' +
          '<h3>' + item.term + '</h3>' +
          '<p class="glossary-quote">' + item.jargon + '</p>' +
          '<p class="glossary-plain">' + item.plain + '</p>' +
          '<p class="glossary-action">行动指南：' + item.action + '</p>' +
        '</article>'
      );
    }).join("");
  }

  document.querySelectorAll("#glossaryFilterRail .seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#glossaryFilterRail .seg-btn").forEach(function (b) {
        b.setAttribute("aria-selected", "false");
      });
      btn.setAttribute("aria-selected", "true");
      activeGlossaryCat = btn.getAttribute("data-gcat");
      renderGlossary();
    });
  });
  glossarySearch.addEventListener("input", renderGlossary);
  renderGlossary();
})();
