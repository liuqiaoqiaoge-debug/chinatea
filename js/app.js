// CHINATEA 鲜叶局 (main.dlbp1wfz2rks8.amplifyapp.com) · 全站多页面共享交互引擎
// 支持总站首页 (/) 与四大独立二级网址 (/milktea/ · /teas/ · /mixology/ · /coldbrew/)

(function () {
  "use strict";

  const DATA = window.CHINATEA_DATA;
  if (!DATA) return;

  const ROOT_PREFIX = document.documentElement.getAttribute("data-root") || "./";

  // 1. Header Scroll State & Mobile Menu
  const header = document.getElementById("siteHeader");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  if (header && !header.classList.contains("is-solid")) {
    function syncHeaderScroll() {
      if (window.scrollY > 36) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    }
    window.addEventListener("scroll", syncHeaderScroll, { passive: true });
    syncHeaderScroll();
  }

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

  function copyTextWithFeedback(text, feedbackEl, okMsg) {
    if (!feedbackEl) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        feedbackEl.textContent = okMsg;
      }).catch(function () {
        feedbackEl.textContent = okMsg;
      });
    } else {
      feedbackEl.textContent = okMsg;
    }
  }

  // 2. Dual-Mode Matcher (Whole-Leaf Cold-Brew / Mug / Convenience Ice-Cup / Branded Milk-Tea Takeout!)
  if (document.getElementById("receiptSheet")) {
    const matcherState = {
      time: "noon",
      gear: "milktea",
      flavor: "floral"
    };

    function pickBestTea() {
      let best = DATA.teas[0];
      let bestScore = -999;
      DATA.teas.forEach(function (tea) {
        let score = 0;
        if (tea.flavorGroup === matcherState.flavor) score += 45;
        const caf = matcherState.gear === "mug" ? tea.caffeineHotMg : tea.caffeineColdMg;
        if (matcherState.time === "morning") score += Math.min(30, caf * 0.55);
        else if (matcherState.time === "noon") score += (caf >= 18 && caf <= 48) ? 26 : 12;
        else if (matcherState.time === "late") {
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

    function pickBestMilkTea() {
      let best = DATA.milkteaDrinks[0];
      let bestScore = -999;
      DATA.milkteaDrinks.forEach(function (d) {
        let score = 0;
        if (d.flavorGroup === matcherState.flavor) score += 45;
        if (matcherState.time === "morning") {
          score += Math.min(35, d.caffeineMg * 0.22);
        } else if (matcherState.time === "noon") {
          score += (d.caffeineMg >= 45 && d.caffeineMg <= 115) ? 28 : 10;
        } else if (matcherState.time === "late") {
          score += (110 - d.caffeineMg) * 0.45;
          if (d.trafficLight === "green") score += 20;
        } else if (matcherState.time === "night") {
          score += (95 - d.caffeineMg) * 0.65;
          if (d.caffeineMg <= 45) score += 28;
        }
        if (score > bestScore) {
          bestScore = score;
          best = d;
        }
      });
      return best;
    }

    function renderMatcher() {
      const timeMap = {
        morning: "早八开机档",
        noon: "午后防困档",
        late: "傍晚防失眠档",
        night: "夜间轻负担档"
      };
      const gearMap = {
        milktea: "点大牌现制奶茶",
        bottle: "500ml 矿泉水瓶冷萃",
        mug: "350ml 工位马克杯",
        icecup: "便利店冰杯特调"
      };

      if (matcherState.gear === "milktea") {
        const d = pickBestMilkTea();
        const americanoRatio = (d.caffeineMg / 180).toFixed(2);
        const cafBarWidth = Math.max(4, Math.min(100, Math.round((d.caffeineMg / 220) * 100)));
        const savedKcal = Math.max(0, d.stdKcal - d.lowKcal);
        const calmProxy = d.caffeineMg === 0 ? 96 : Math.max(55, Math.min(95, 100 - Math.round(d.caffeineMg * 0.22)));

        document.getElementById("receiptStamp").textContent = "奶茶点单处方 · " + timeMap[matcherState.time];
        document.getElementById("receiptPriceLine").textContent = "控卡点法约 " + d.lowKcal + " kcal · 立减 " + savedKcal + " kcal";
        document.getElementById("receiptTeaName").textContent = d.brandName + " · " + d.name;
        document.getElementById("receiptOrigin").textContent = "真实茶底：" + d.teaBase;
        document.getElementById("receiptFormula").textContent = "控卡点单口令：" + d.orderCode + "（¥3.5 居家复刻：" + d.diyReplica + "）";
        document.getElementById("receiptCafVal").textContent = "约 " + d.caffeineMg + " mg · 相当于 " + americanoRatio + " 杯美式";
        document.getElementById("receiptCafBar").style.width = cafBarWidth + "%";
        document.getElementById("receiptTheanineVal").textContent = calmProxy + " / 100";
        document.getElementById("receiptTheanineBar").style.width = calmProxy + "%";
        document.getElementById("receiptVerdict").textContent = "咖啡因提示：" + d.caffeineNote;

        matcherState.currentReceiptText = [
          "【CHINATEA 鲜叶局 · 今日奶茶控卡防失眠小票】",
          "匹配场景：" + timeMap[matcherState.time] + " × 大牌现制茶饮",
          "推荐单品：" + d.brandName + " · " + d.name,
          "原叶茶底：" + d.teaBase,
          "隐藏点法：" + d.orderCode,
          "体感账本：咖啡因约 " + d.caffeineMg + "mg（约 " + americanoRatio + " 杯美式） · 控卡热量约 " + d.lowKcal + " kcal",
          "居家平替：" + d.diyReplica,
          "更多品牌解码：https://main.dlbp1wfz2rks8.amplifyapp.com/milktea/"
        ].join("\n");
        return;
      }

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
        "在线寻茶：https://main.dlbp1wfz2rks8.amplifyapp.com/"
      ].join("\n");
    }

    document.querySelectorAll("[data-matcher-group]").forEach(function (rail) {
      const group = rail.getAttribute("data-matcher-group");
      const checkedBtn = rail.querySelector('.seg-btn[aria-checked="true"]');
      if (checkedBtn) matcherState[group] = checkedBtn.getAttribute("data-val");

      rail.querySelectorAll(".seg-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          rail.querySelectorAll(".seg-btn").forEach(function (b) {
            b.setAttribute("aria-checked", "false");
          });
          btn.setAttribute("aria-checked", "true");
          matcherState[group] = btn.getAttribute("data-val");
          const fb = document.getElementById("copyFeedback");
          if (fb) fb.textContent = "";
          renderMatcher();
        });
      });
    });

    const copyBtn = document.getElementById("copyReceiptBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyTextWithFeedback(
          matcherState.currentReceiptText || "",
          document.getElementById("copyFeedback"),
          "已复制小票，可直接发小红书或点单备忘录"
        );
      });
    }
    renderMatcher();
  }

  // 3. Milk-Tea Brand & Drink Decoder (/milktea/ page & optional home preview)
  if (document.getElementById("milkteaWorkspace")) {
    const brandRail = document.getElementById("mtBrandRail");
    const lightRail = document.getElementById("mtLightRail");
    const searchIn = document.getElementById("mtSearchInput");
    const listWrap = document.getElementById("mtDrinkList");
    const brandTableBody = document.getElementById("mtBrandTableBody");

    let activeBrand = "all";
    let activeLight = "all";
    let selectedDrinkId = DATA.milkteaDrinks[0].id;

    // Support URL hash/query ?drink=... or ?brand=...
    const params = new URLSearchParams(window.location.search);
    if (params.get("brand")) activeBrand = params.get("brand");
    if (params.get("drink")) selectedDrinkId = params.get("drink");

    function getLightMeta(level) {
      if (level === "green") return { label: "绿灯低因", cls: "light-green" };
      if (level === "yellow") return { label: "黄灯适中", cls: "light-yellow" };
      return { label: "红灯高因", cls: "light-red" };
    }

    function renderSelectedDrink(drinkId) {
      const d = DATA.milkteaDrinks.find(function (item) { return item.id === drinkId; }) || DATA.milkteaDrinks[0];
      selectedDrinkId = d.id;

      listWrap.querySelectorAll(".drink-row-btn").forEach(function (row) {
        row.setAttribute("aria-selected", String(row.getAttribute("data-drink-id") === d.id));
      });

      const lm = getLightMeta(d.trafficLight);
      const americanoEq = (d.caffeineMg / 180).toFixed(2);
      const redbullEq = (d.caffeineMg / 50).toFixed(1);
      const cafPct = Math.max(3, Math.min(100, Math.round((d.caffeineMg / 220) * 100)));
      const savedKcal = Math.max(0, d.stdKcal - d.lowKcal);

      document.getElementById("mtDetBrand").textContent = d.brandName + " · " + lm.label;
      document.getElementById("mtDetName").textContent = d.name;
      const linkedTea = DATA.teas.find(function (t) { return t.id === d.linkedTeaId; });
      const baseEl = document.getElementById("mtDetBase");
      baseEl.innerHTML = "";
      baseEl.appendChild(document.createTextNode("原叶茶底：" + d.teaBase + " "));
      if (linkedTea) {
        const a = document.createElement("a");
        a.className = "inline-text-link";
        a.href = ROOT_PREFIX + "teas/?tea=" + encodeURIComponent(linkedTea.id);
        a.textContent = "查看同源原叶「" + linkedTea.name + "」";
        baseEl.appendChild(a);
      }

      document.getElementById("mtDetCafText").textContent =
        d.caffeineMg + " mg（约 " + americanoEq + " 杯美式 / " + redbullEq + " 罐红牛）";
      document.getElementById("mtDetCafBar").style.width = cafPct + "%";
      document.getElementById("mtDetCafNote").textContent = d.caffeineNote;

      document.getElementById("mtDetCalText").textContent =
        "标准约 " + d.stdKcal + " kcal → 控卡点法约 " + d.lowKcal + " kcal（少摄入 " + savedKcal + " kcal）";
      const calPct = Math.max(8, Math.min(100, Math.round((d.lowKcal / 360) * 100)));
      document.getElementById("mtDetCalBar").style.width = calPct + "%";

      document.getElementById("mtDetOrder").textContent = "控卡隐藏点法：" + d.orderCode;
      document.getElementById("mtDetDiy").textContent = "居家原叶复刻：" + d.diyReplica;

      const fb = document.getElementById("mtCopyFeedback");
      if (fb) fb.textContent = "";
    }

    function renderDrinkList() {
      const q = ((searchIn && searchIn.value) || "").trim().toLowerCase();
      const filtered = DATA.milkteaDrinks.filter(function (d) {
        const bOk = activeBrand === "all" || d.brandId === activeBrand;
        const lOk = activeLight === "all" || d.trafficLight === activeLight;
        if (!bOk || !lOk) return false;
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.brandName.toLowerCase().includes(q) ||
          d.teaBase.toLowerCase().includes(q) ||
          d.orderCode.toLowerCase().includes(q)
        );
      });

      if (filtered.length === 0) {
        listWrap.innerHTML = '<div style="padding: 1.5rem 0.5rem; color: var(--ink-muted);">未找到匹配饮品，试试切换「全部品牌」或搜索“茉莉”“乌龙”“柠檬”。</div>';
        return;
      }

      listWrap.innerHTML = "";
      filtered.forEach(function (d) {
        const lm = getLightMeta(d.trafficLight);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "drink-row-btn";
        btn.setAttribute("data-drink-id", d.id);
        btn.setAttribute("aria-selected", String(d.id === selectedDrinkId));
        btn.innerHTML =
          '<div>' +
            '<div class="drink-row-title">' + d.brandName + " · " + d.name + '</div>' +
            '<div class="drink-row-sub">' + d.teaBase + '</div>' +
          '</div>' +
          '<div class="drink-row-right ' + lm.cls + '">' +
            '<div>' + lm.label + " " + d.caffeineMg + 'mg</div>' +
            '<div style="color: var(--ink-muted); font-weight: 500;">控卡 ' + d.lowKcal + ' kcal</div>' +
          '</div>';
        btn.addEventListener("click", function () {
          renderSelectedDrink(d.id);
        });
        listWrap.appendChild(btn);
      });

      if (!filtered.some(function (d) { return d.id === selectedDrinkId; })) {
        renderSelectedDrink(filtered[0].id);
      } else {
        renderSelectedDrink(selectedDrinkId);
      }
    }

    // Build Brand Filter Rail
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "seg-btn";
    allBtn.setAttribute("role", "tab");
    allBtn.setAttribute("aria-selected", String(activeBrand === "all"));
    allBtn.setAttribute("data-brand", "all");
    allBtn.textContent = "全部 10 大品牌";
    brandRail.appendChild(allBtn);

    DATA.milkteaBrands.forEach(function (b) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seg-btn";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(activeBrand === b.id));
      btn.setAttribute("data-brand", b.id);
      btn.textContent = b.name;
      brandRail.appendChild(btn);
    });

    brandRail.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        brandRail.querySelectorAll(".seg-btn").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
        btn.setAttribute("aria-selected", "true");
        activeBrand = btn.getAttribute("data-brand");
        renderDrinkList();
      });
    });

    if (lightRail) {
      lightRail.querySelectorAll(".seg-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          lightRail.querySelectorAll(".seg-btn").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
          btn.setAttribute("aria-selected", "true");
          activeLight = btn.getAttribute("data-light");
          renderDrinkList();
        });
      });
    }

    if (searchIn) {
      searchIn.addEventListener("input", renderDrinkList);
    }

    const mtCopyBtn = document.getElementById("mtCopyOrderBtn");
    if (mtCopyBtn) {
      mtCopyBtn.addEventListener("click", function () {
        const d = DATA.milkteaDrinks.find(function (item) { return item.id === selectedDrinkId; }) || DATA.milkteaDrinks[0];
        const text = "【" + d.brandName + " · " + d.name + " 点单备忘】\n" + d.orderCode + "\n（咖啡因约 " + d.caffeineMg + "mg · 控卡约 " + d.lowKcal + " kcal · 来自 https://main.dlbp1wfz2rks8.amplifyapp.com/milktea/）";
        copyTextWithFeedback(text, document.getElementById("mtCopyFeedback"), "已复制控卡点单口令");
      });
    }

    if (brandTableBody) {
      brandTableBody.innerHTML = DATA.milkteaBrands.map(function (b) {
        return (
          "<tr>" +
            "<td><strong>" + b.name + "</strong></td>" +
            "<td>" + b.style + "</td>" +
            "<td>" + b.signatureBase + "</td>" +
            "<td>" + b.priceRange + "</td>" +
          "</tr>"
        );
      }).join("");
    }

    renderDrinkList();
  }

  // Helper: Normalize tea category key across all 24 teas
  function getTeaCatKey(tea) {
    if (tea.catKey) return tea.catKey;
    const c = tea.category || "";
    if (c.includes("普洱") || c.includes("黑茶")) return "puer";
    if (c.includes("花茶") || c.includes("再加工乌龙")) return "scented";
    if (c.includes("绿茶")) return "green";
    if (c.includes("乌龙")) return "oolong";
    if (c.includes("红茶")) return "black";
    if (c.includes("白茶") || c.includes("黄茶")) return "white_yellow";
    return "other";
  }

  let globalSelectSpecimen = null;

  // 4. 2D Flavor Spectrum & Real-Time Liquor Visualizer (/teas/ & Home)
  const board = document.getElementById("spectrumBoard");
  const quickRail = document.getElementById("teaQuickRail");
  if (board && quickRail) {
    let activeTeaId = DATA.teas[0].id;
    const urlTea = new URLSearchParams(window.location.search).get("tea") || window.location.hash.replace("#", "");
    if (urlTea && DATA.teas.some(function (t) { return t.id === urlTea; })) {
      activeTeaId = urlTea;
    }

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

      const coldEl = document.getElementById("specColdFormula");
      if (coldEl) coldEl.textContent = "冲泡方案：" + tea.coldFormula;

      board.querySelectorAll(".spectrum-node").forEach(function (node) {
        node.classList.toggle("is-active", node.getAttribute("data-tea-id") === activeTeaId);
      });
      quickRail.querySelectorAll(".tea-list-btn").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-tea-id") === activeTeaId));
      });
    }
    globalSelectSpecimen = selectSpecimen;

    DATA.teas.forEach(function (tea) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "spectrum-node";
      node.setAttribute("data-tea-id", tea.id);
      node.setAttribute("aria-label", tea.name + "（点击查看汤色与香调）");
      node.title = tea.name;
      node.style.left = (8 + tea.x * 0.84) + "%";
      node.style.top = (90 - tea.y * 0.80) + "%";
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

    selectSpecimen(activeTeaId);

    document.querySelectorAll("#spectrumFilterRail .seg-btn").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll("#spectrumFilterRail .seg-btn").forEach(function (t) {
          t.setAttribute("aria-selected", "false");
        });
        tab.setAttribute("aria-selected", "true");
        const filterKey = tab.getAttribute("data-filter");
        let firstVisible = null;
        DATA.teas.forEach(function (tea) {
          const match =
            filterKey === "all" ||
            (filterKey === "puer" ? getTeaCatKey(tea) === "puer" : tea.tags.includes(filterKey));
          if (match && !firstVisible) firstVisible = tea.id;
          const node = board.querySelector('.spectrum-node[data-tea-id="' + tea.id + '"]');
          const qBtn = quickRail.querySelector('.tea-list-btn[data-tea-id="' + tea.id + '"]');
          if (node) node.classList.toggle("is-dimmed", !match);
          if (qBtn) qBtn.style.display = match ? "" : "none";
        });
        const currentTea = DATA.teas.find(function (t) { return t.id === activeTeaId; });
        const curMatches = currentTea && (filterKey === "all" || (filterKey === "puer" ? getTeaCatKey(currentTea) === "puer" : currentTea.tags.includes(filterKey)));
        if (!curMatches && firstVisible) {
          selectSpecimen(firstVisible);
        }
      });
    });
  }

  // 4B. 24-Tea Whole-Leaf Specimen Atlas Grid (Home & /teas/)
  const atlasGrid = document.getElementById("teaAtlasGrid");
  const atlasFilterRail = document.getElementById("teaAtlasFilterRail");
  const atlasSearch = document.getElementById("teaAtlasSearch");
  if (atlasGrid) {
    let activeAtlasCat = "all";

    function renderAtlasGrid() {
      const q = ((atlasSearch && atlasSearch.value) || "").trim().toLowerCase();
      const filtered = DATA.teas.filter(function (tea) {
        const catOk = activeAtlasCat === "all" || getTeaCatKey(tea) === activeAtlasCat;
        if (!catOk) return false;
        if (!q) return true;
        return (
          tea.name.toLowerCase().includes(q) ||
          tea.category.toLowerCase().includes(q) ||
          tea.origin.toLowerCase().includes(q) ||
          tea.topNote.toLowerCase().includes(q) ||
          tea.heartNote.toLowerCase().includes(q) ||
          tea.baseNote.toLowerCase().includes(q)
        );
      });

      if (filtered.length === 0) {
        atlasGrid.innerHTML = '<div class="tea-atlas-cell"><p class="atlas-tea-title">未找到匹配的茶叶</p><p class="atlas-cat-line">试试切换「全部 24 款名茶」或搜索“普洱”“小青柑”“龙井”“茉莉”。</p></div>';
        return;
      }

      atlasGrid.innerHTML = "";
      filtered.forEach(function (tea) {
        const card = document.createElement("article");
        card.className = "tea-atlas-cell";
        card.innerHTML =
          '<div>' +
            '<div class="atlas-head-row">' +
              '<div class="atlas-name-wrap">' +
                '<span class="liquor-swatch" style="background-color: ' + tea.liquorHex + ';" title="茶汤参考色"></span>' +
                '<h3 class="atlas-tea-title">' + tea.name + '</h3>' +
              '</div>' +
              '<span class="atlas-cost">约 ¥' + tea.cupCost.toFixed(1) + '/杯</span>' +
            '</div>' +
            '<p class="atlas-cat-line">' + tea.category + " · " + tea.origin + '</p>' +
            '<p class="atlas-notes">香调：' + tea.topNote + " · " + tea.heartNote + '</p>' +
            '<p class="atlas-brew-line">' + tea.mugFormula + '</p>' +
          '</div>' +
          '<div class="atlas-foot-row">' +
            '<span>冷萃 ' + tea.caffeineColdMg + "mg / 热泡 " + tea.caffeineHotMg + 'mg</span>' +
            '<button type="button" class="atlas-jump-btn" data-jump-tea="' + tea.id + '">定位显影盘 →</button>' +
          '</div>';
        card.querySelector("[data-jump-tea]").addEventListener("click", function () {
          if (globalSelectSpecimen) {
            globalSelectSpecimen(tea.id);
            const specSec = document.getElementById("spectrum");
            if (specSec) specSec.scrollIntoView({ behavior: "smooth" });
          } else {
            window.location.href = ROOT_PREFIX + "teas/?tea=" + encodeURIComponent(tea.id);
          }
        });
        atlasGrid.appendChild(card);
      });
    }

    if (atlasFilterRail) {
      atlasFilterRail.querySelectorAll(".seg-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          atlasFilterRail.querySelectorAll(".seg-btn").forEach(function (b) {
            b.setAttribute("aria-selected", "false");
          });
          btn.setAttribute("aria-selected", "true");
          activeAtlasCat = btn.getAttribute("data-tcat");
          renderAtlasGrid();
        });
      });
    }
    if (atlasSearch) {
      atlasSearch.addEventListener("input", renderAtlasGrid);
    }
    renderAtlasGrid();
  }

  // 4C. Pu'er 4-Form Decoder (Home & /teas/)
  const puerRail = document.getElementById("puerFormRail");
  if (puerRail && DATA.puerForms) {
    function renderPuerForm(key) {
      const f = DATA.puerForms[key] || DATA.puerForms.shoupu;
      document.getElementById("puerFormTitle").textContent = f.title;
      document.getElementById("puerFormSub").textContent = f.badgeLine;
      document.getElementById("puerFormDiff").textContent = "风味与工艺真相：" + f.difference;
      document.getElementById("puerFormBrew").textContent = "工位零翻车泡法：" + f.brewRule;
      document.getElementById("puerFormPrice").textContent = "不交学费参考价：" + f.fairPrice;
    }

    puerRail.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        puerRail.querySelectorAll(".seg-btn").forEach(function (b) {
          b.setAttribute("aria-selected", "false");
        });
        btn.setAttribute("aria-selected", "true");
        renderPuerForm(btn.getAttribute("data-pform"));
      });
    });
    renderPuerForm("shoupu");
  }

  // Six Tea Categories Table (/teas/)
  const sixTableBody = document.getElementById("sixTeaTableBody");
  if (sixTableBody && DATA.sixCategories) {
    sixTableBody.innerHTML = DATA.sixCategories.map(function (c) {
      return (
        "<tr>" +
          "<td><strong>" + c.name + "</strong></td>" +
          "<td>" + c.ferm + "</td>" +
          "<td>" + c.craft + "</td>" +
          "<td>" + c.represent + "</td>" +
          "<td>" + c.bodyFeel + "</td>" +
        "</tr>"
      );
    }).join("");
  }

  // 5. Convenience-Store 3-Minute Tea Mixology Bar (/mixology/ & Home)
  const mixologyRail = document.getElementById("mixologyRail");
  const highballGlass = document.getElementById("highballGlass");
  if (mixologyRail && highballGlass) {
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

    const mixTableBody = document.getElementById("mixologyTableBody");
    if (mixTableBody) {
      mixTableBody.innerHTML = DATA.mixologyRecipes.map(function (r) {
        return (
          "<tr>" +
            "<td><strong>" + r.name + "</strong></td>" +
            "<td>" + r.teaName + " (" + r.teaMl + "ml)</td>" +
            "<td>" + r.mixerName + " (" + r.mixerMl + "ml)</td>" +
            "<td>约 " + r.calories + " kcal</td>" +
            "<td>约 ¥" + r.costYuan.toFixed(1) + "</td>" +
          "</tr>"
        );
      }).join("");
    }
  }

  // 6. Cold-Brew vs Hot-Steep Extraction Lab (/coldbrew/)
  if (document.getElementById("extractionRail")) {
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
  }

  // 7. Interactive Steep Timer (/coldbrew/)
  const timerReadout = document.getElementById("timerReadout");
  const timerToggleBtn = document.getElementById("timerToggleBtn");
  const timerResetBtn = document.getElementById("timerResetBtn");
  if (timerReadout && timerToggleBtn && timerResetBtn) {
    let timerBaseSec = 90;
    let timerRemainSec = 90;
    let timerHandle = null;
    const timerStatus = document.getElementById("timerStatus");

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
      } catch (e) {}
    }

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
        if (timerStatus) timerStatus.textContent = "";
      });
    });

    timerToggleBtn.addEventListener("click", function () {
      if (timerHandle) {
        stopTimer();
        if (timerStatus) timerStatus.textContent = "已暂停";
        return;
      }
      if (timerRemainSec <= 0) timerRemainSec = timerBaseSec;
      if (timerStatus) timerStatus.textContent = "正在萃取中...";
      timerToggleBtn.textContent = "暂停计时";
      timerHandle = setInterval(function () {
        timerRemainSec -= 1;
        timerReadout.textContent = formatSec(Math.max(0, timerRemainSec));
        if (timerRemainSec <= 0) {
          stopTimer();
          playGentleChime();
          if (timerStatus) timerStatus.textContent = "时间到！现在出汤鲜甜不涩";
        }
      }, 1000);
    });

    timerResetBtn.addEventListener("click", function () {
      stopTimer();
      timerRemainSec = timerBaseSec;
      timerReadout.textContent = formatSec(timerRemainSec);
      if (timerStatus) timerStatus.textContent = "";
    });
  }

  // 8. Yearly Savings & Sugar Calculator (/coldbrew/)
  const cupsRange = document.getElementById("cupsRange");
  if (cupsRange) {
    let compareUnitPrice = 18;
    let compareSugarCubes = 7;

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
  }

  // 9. Anti-Jargon Translator Directory (/coldbrew/)
  const glossaryList = document.getElementById("glossaryList");
  const glossarySearch = document.getElementById("glossarySearch");
  if (glossaryList && glossarySearch) {
    let activeGlossaryCat = "all";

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
  }
})();
