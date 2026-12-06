/* 巴菲特的股東信（1977–2026）— 互動投資研究與繁體中文全文庫 */
(() => {
  const LETTERS = [
    ...(window.BUFFETT_LETTERS_PART1 || []),
    ...(window.BUFFETT_LETTERS_PART2 || []),
    ...(window.BUFFETT_LETTERS_PART3 || [])
  ].sort((a, b) => a.year - b.year);

  const FULLTEXT = window.BUFFETT_FULLTEXT || {};
  const FULLTEXT_ZH = window.BUFFETT_FULLTEXT_ZH || {};
  const VIDEOS = window.BUFFETT_VIDEOS || {};
  const HAS_LOCAL_FULLTEXT = Object.keys(FULLTEXT).length > 0;
  const HAS_LOCAL_ZH = Object.keys(FULLTEXT_ZH).length > 0;

  // 12 Historical Chapters (Macro-era organization covering all 50 years 1977–2026)
  const CHAPTERS = [
    { id: 1,  num: "第一章", range: [1977, 1981], title: "停滯性通膨與伏克爾高利率", cat: "金融", color: "#D4AF37", summary: "石油危機與兩位數通膨肆虐，確立選股四準則、ROE 優先與抗通膨定價權。" },
    { id: 2,  num: "第二章", range: [1982, 1986], title: "大牛市啟航與告別紡織業", cat: "金融", color: "#D4AF37", summary: "通膨回落開啟 18 年多頭，關閉紡織廠、定義經濟商譽、1 美元測試與股東盈餘。" },
    { id: 3,  num: "第三章", range: [1987, 1990], title: "黑色星期一、可口可樂與儲貸危機", cat: "金融", color: "#D4AF37", summary: "從菸蒂股轉向護城河超級消費股，重押可口可樂並在銀行恐慌中抄底富國銀行。" },
    { id: 4,  num: "第四章", range: [1991, 1995], title: "冷戰終結、經濟特許權與 GEICO 控股", cat: "地緣政治", color: "#38BDF8", summary: "蘇聯解體與低利率復甦，粉碎價值與成長二分法並完成 GEICO 100% 全資併購。" },
    { id: 5,  num: "第五章", range: [1996, 1999], title: "非理性繁榮、亞洲風暴與網路狂潮", cat: "科技", color: "#10B981", summary: "提出能力圈與漢堡測驗，併購通用再保，頂住『巴菲特過時論』堅守估值紀律。" },
    { id: 6,  num: "第六章", range: [2000, 2002], title: "網際網路泡沫破滅與 911 震撼", cat: "科技", color: "#10B981", summary: "科技泡沫崩盤時波克夏逆勢大勝，911 自省承保定價並預言衍生品金融武器。" },
    { id: 7,  num: "第七章", range: [2003, 2006], title: "低利房市吹泡、全球佈局與世紀捐贈", cat: "地緣政治", color: "#38BDF8", summary: "押注中石油、避險美元逆差、收購以色列 ISCAR 並宣布 85% 財富慈善捐贈。" },
    { id: 8,  num: "第八章", range: [2007, 2009], title: "百年金融海嘯與全力押注美國", cat: "金融", color: "#D4AF37", summary: "雷曼破產時成為華爾街最後貸款人，高呼『買進美國』並 340 億併購 BNSF 鐵路。" },
    { id: 9,  num: "第九章", range: [2010, 2013], title: "零利率 QE、歐債風暴與 90/10 遺囑", cat: "金融", color: "#D4AF37", summary: "剖析貨幣／黃金／生產性資產三大分類，注資美國銀行並公開遺囑指數配置法。" },
    { id: 10, num: "第十章", range: [2014, 2019], title: "50 週年、世紀建倉蘋果與波克夏森林", cat: "科技", color: "#10B981", summary: "十年賭局完勝避險基金，重倉蘋果成為史上最賺單筆投資，告別帳面價值指標。" },
    { id: 11, num: "第十一章", range: [2020, 2022], title: "COVID-19 疫情、日本商社與猛烈通膨", cat: "疫情", color: "#F43F5E", summary: "疫中果斷清倉航空、517 億回購庫藏股、進軍日本五大商社並在 2022 大勝標普 22%。" },
    { id: 12, num: "第十二章", range: [2023, 2026], title: "AI 浪潮、通膨重燃與世紀傳承謝幕", cat: "科技", color: "#10B981", summary: "追悼蒙格、60 週年 3,342 億現金堡壘、阿貝爾接任 CEO 與巴菲特最後感恩節遺言。" }
  ];

  const CAT_FILTERS = [
    { id: "ALL", label: "全部 12 個時代 (50 年)" },
    { id: "金融", label: "金融週期" },
    { id: "科技", label: "科技變革" },
    { id: "地緣政治", label: "地緣政治" },
    { id: "疫情", label: "疫情衝擊" }
  ];

  let cumBrk = 1000;
  let cumSp = 1000;
  LETTERS.forEach((d) => {
    d.chapter = CHAPTERS.find((c) => d.year >= c.range[0] && d.year <= c.range[1]) || CHAPTERS[CHAPTERS.length - 1];
    if (typeof d.brk === "number" && typeof d.sp500 === "number") {
      cumBrk *= 1 + d.brk / 100;
      cumSp *= 1 + d.sp500 / 100;
      d.cumBrk = cumBrk;
      d.cumSp = cumSp;
      d.alpha = +(d.brk - d.sp500).toFixed(1);
    } else {
      d.cumBrk = null;
      d.cumSp = null;
      d.alpha = null;
    }
  });

  const PERF_DATA = LETTERS.filter((d) => typeof d.brk === "number");
  const FINAL_BRK = PERF_DATA[PERF_DATA.length - 1].cumBrk;
  const FINAL_SP = PERF_DATA[PERF_DATA.length - 1].cumSp;
  const BRK_CAGR = (Math.pow(FINAL_BRK / 1000, 1 / PERF_DATA.length) - 1) * 100;
  const SP_CAGR = (Math.pow(FINAL_SP / 1000, 1 / PERF_DATA.length) - 1) * 100;
  const WIN_COUNT = PERF_DATA.filter((d) => d.alpha > 0).length;
  const CRISIS_YEARS = PERF_DATA.filter((d) => d.crisis);
  const CRISIS_ALPHA = CRISIS_YEARS.reduce((s, d) => s + d.alpha, 0) / CRISIS_YEARS.length;

  let uiState = {
    eraFilter: "ALL",
    cumScale: "log",
    tableSort: { key: "year", dir: "desc" },
    tableFilter: "ALL",
    inLetterSearch: "",
    fulltextFont: 15.5,
    bilingualMode: false
  };

  // Universal in-app translator route (handles PDF, HTML, DOCX, RTF, TXT seamlessly!)
  function getZhTwTranslateUrl(officialUrl, year = null) {
    if (year && FULLTEXT_ZH[String(year)]) {
      return `#/year/${year}`;
    }
    return `#/translate?url=${encodeURIComponent(officialUrl)}`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtPct(v, plus = true) {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    return `${v > 0 && plus ? "+" : ""}${v.toFixed(1)}%`;
  }

  function fmtMoney(v) {
    if (v === null || v === undefined) return "—";
    if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
    if (v >= 1e3) return `$${Math.round(v).toLocaleString("en-US")}`;
    return `$${v.toFixed(0)}`;
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  // Theme Init
  const savedTheme = localStorage.getItem("bh-theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  const btnTheme = document.getElementById("btnTheme");
  function syncThemeBtn() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    btnTheme.textContent = isLight ? "🌙 深色" : "☀️ 亮色";
  }
  syncThemeBtn();
  btnTheme.onclick = () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("bh-theme", next);
    syncThemeBtn();
    if (parseRoute().view === "index") {
      drawCumulativeChart();
      drawMacroChart();
    }
  };

  function parseRoute() {
    const h = window.location.hash || "#/";
    const m = h.match(/^#\/year\/(\d{4})/);
    if (m) return { view: "year", year: Number(m[1]) };
    if (h.startsWith("#/translate")) {
      const qs = h.includes("?") ? new URLSearchParams(h.split("?")[1]) : new URLSearchParams();
      return { view: "translate", url: qs.get("url") || "" };
    }
    const anchor = h.match(/^#\/#(.+)$/);
    return { view: "index", anchor: anchor ? anchor[1] : null };
  }

  function render() {
    const route = parseRoute();
    const root = document.getElementById("appRoot");
    if (route.view === "year") {
      const letter = LETTERS.find((d) => d.year === route.year) || LETTERS[0];
      uiState.inLetterSearch = "";
      uiState.bilingualMode = false;
      renderYearDetail(root, letter);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (route.view === "translate") {
      renderUniversalTranslator(root, route.url);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      renderDashboard(root);
      if (route.anchor) {
        setTimeout(() => {
          const el = document.getElementById(route.anchor);
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    }
  }

  // =========================================================================
  // VIEW A: INSTITUTIONAL PRIVATE-BANK DASHBOARD (#/)
  // =========================================================================
  function renderDashboard(root) {
    root.innerHTML = `
      <section class="hero-split">
        <div>
          <div class="pill-eyebrow">ARCHIVE 1977 – 2026 · 50 YEARS OF COMPOUNDING</div>
          <h1>巴菲特致股東信 50 年全集：<br/>總經週期、財務報表與繁中原文庫</h1>
          <p class="standfirst">
            橫跨 1977 年滯脹危機至 2026 年世紀傳承（含 2025 告別信、2026 阿貝爾首封年報信與最後感恩節信）。
            每年對照美國 CPI、聯準會利率、GDP 與市場大事，並支援<strong>開啟官方原文時自動翻譯成繁體中文</strong>。
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="btn btn-gold" href="#/year/2025">閱讀最新 2025–2026 傳承信 →</a>
            <a class="btn" href="#/year/1977">從 1977 年起點開始</a>
            <a class="btn" href="#/#timeline">雙向 Alpha 時間軸 ↓</a>
          </div>
        </div>
        <div class="hero-kpi-matrix">
          <div class="kpi-tile">
            <div class="kpi-tile-label">1977–2025 $1,000 終值</div>
            <div class="kpi-tile-val gold num">${fmtMoney(FINAL_BRK)}</div>
            <div class="kpi-tile-sub">同期 S&amp;P 500：${fmtMoney(FINAL_SP)}（${(FINAL_BRK / FINAL_SP).toFixed(1)}×）</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">49 年年化複利 CAGR</div>
            <div class="kpi-tile-val win num">${BRK_CAGR.toFixed(1)}%</div>
            <div class="kpi-tile-sub">大盤 ${SP_CAGR.toFixed(1)}%（61年 19.7% vs 10.5%）</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">勝率 / 危機年 Alpha</div>
            <div class="kpi-tile-val num">${WIN_COUNT} / ${PERF_DATA.length} 年</div>
            <div class="kpi-tile-sub">重大危機年平均勝大盤 ${fmtPct(CRISIS_ALPHA)}</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">繁中翻譯與全文狀態</div>
            <div class="kpi-tile-val num" style="font-size:21px;">${HAS_LOCAL_ZH ? `${Object.keys(FULLTEXT_ZH).length} 份繁中全文` : "50 年全收錄"}</div>
            <div class="kpi-tile-sub">${HAS_LOCAL_ZH ? "已內嵌離線繁中＋中英對照全文" : "點擊原文一鍵自動繁體中文翻譯"}</div>
          </div>
        </div>
      </section>

      <!-- Side-by-Side 2-Column Charts -->
      <section class="sec" id="charts">
        <div class="sec-head">
          <div>
            <h2>視覺化績效與總經週期分析</h2>
            <p class="sec-sub">滑鼠懸停檢視精確年度數值，點擊圖表任一年份即可直接進入該年致股東信專頁。</p>
          </div>
        </div>
        <div class="charts-2col">
          <div class="panel">
            <div class="panel-top">
              <div>
                <h3 class="panel-title">1977–2025 累積複利曲線（$1,000 起算）</h3>
                <div class="panel-sub">波克夏（香檳金）vs S&amp;P 500 含息（青藍）｜紅底為危機年份</div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm ${uiState.cumScale === "log" ? "active" : ""}" id="btnLog">對數</button>
                <button class="btn btn-sm ${uiState.cumScale === "linear" ? "active" : ""}" id="btnLinear">線性</button>
              </div>
            </div>
            <div class="chart-wrap">
              <canvas id="chartCum"></canvas>
              <div class="chart-tip" id="tipCum"></div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-top">
              <div>
                <h3 class="panel-title">1977–2026 美國 CPI 通膨與聯邦基金利率</h3>
                <div class="panel-sub">金底區間為 CPI ≥ 5% 高通膨時期</div>
              </div>
              <div class="legend-row">
                <span class="legend-item"><span class="dot" style="background:var(--loss)"></span>CPI 通膨</span>
                <span class="legend-item"><span class="dot" style="background:var(--violet)"></span>聯邦利率</span>
              </div>
            </div>
            <div class="chart-wrap">
              <canvas id="chartMacro"></canvas>
              <div class="chart-tip" id="tipMacro"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- 12 Historical Chapters & 50-Year Wisdom Library -->
      <section class="sec" id="years">
        <div class="sec-head">
          <div>
            <h2>按 12 個歷史時代看 50 年經營與投資智慧（1977–2026）</h2>
            <p class="sec-sub">依全球財經大事切為 12 章，每年皆整理「一句話核心重點、當年總經脈絡、三維度經營啟發、繁中全文與股東會影片」。</p>
          </div>
        </div>
        <div class="era-tabs" id="eraTabs">
          ${CAT_FILTERS.map((c) => `<button class="btn btn-sm ${uiState.eraFilter === c.id ? "active" : ""}" data-era="${esc(c.id)}">${esc(c.label)}</button>`).join("")}
        </div>
        <div id="yearGrid"></div>
      </section>

      <!-- Diverging Alpha Timeline -->
      <section class="sec" id="timeline">
        <div class="sec-head">
          <div>
            <h2>1977–2026 雙向超額報酬（Alpha）時間軸</h2>
            <p class="sec-sub">右綠條＝跑贏 S&amp;P 500、左紅條＝落後大盤；點擊任一列即可進入該年詳細分析。</p>
          </div>
        </div>
        <div class="tl-wrap">
          <div class="tl-inner">
            <div class="tl-head">
              <div>年份</div>
              <div style="text-align:right">波克夏</div>
              <div style="text-align:right">S&amp;P 500</div>
              <div style="text-align:center">輸大盤 ◀ ｜ ▶ 贏大盤</div>
              <div style="text-align:right">CPI / 利率</div>
              <div>當年財經大事</div>
              <div style="text-align:center">繁中原文</div>
            </div>
            ${LETTERS.slice()
              .reverse()
              .map((d) => renderTimelineRow(d))
              .join("")}
          </div>
        </div>
      </section>

      <!-- Sortable Full Data Table -->
      <section class="sec" id="report">
        <div class="sec-head">
          <div>
            <h2>1977–2026 完整歷年財務與總經數據報表</h2>
            <p class="sec-sub">點擊表頭排序、點擊任一列進入專頁，支援一鍵匯出 CSV。</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm ${uiState.tableFilter === "ALL" ? "active" : ""}" data-tf="ALL">全部</button>
            <button class="btn btn-sm ${uiState.tableFilter === "CRISIS" ? "active" : ""}" data-tf="CRISIS">⚡ 危機年</button>
            <button class="btn btn-sm ${uiState.tableFilter === "BEAT" ? "active" : ""}" data-tf="BEAT">勝大盤</button>
            <button class="btn btn-sm ${uiState.tableFilter === "LAG" ? "active" : ""}" data-tf="LAG">落後大盤</button>
            <button class="btn btn-sm btn-gold" id="btnCsv">⬇ 匯出 CSV</button>
          </div>
        </div>
        <div class="tbl-wrap">
          <table class="report">
            <thead>
              <tr>
                <th data-sort="year">年份 ↕</th>
                <th class="tr-num" data-sort="brk">波克夏 % ↕</th>
                <th class="tr-num" data-sort="sp500">S&amp;P 500 % ↕</th>
                <th class="tr-num" data-sort="alpha">Alpha % ↕</th>
                <th class="tr-num" data-sort="cumBrk">$1,000 終值 ↕</th>
                <th class="tr-num" data-sort="cpi">CPI ↕</th>
                <th class="tr-num" data-sort="fedRate">聯邦利率 ↕</th>
                <th class="tr-num" data-sort="usGdp">美國 GDP ↕</th>
                <th>致股東信主題</th>
                <th style="text-align:center">原文翻譯</th>
              </tr>
            </thead>
            <tbody id="reportTbody"></tbody>
          </table>
        </div>
      </section>

      ${renderFooter()}
    `;

    // Wire events
    document.getElementById("btnLog").onclick = () => {
      uiState.cumScale = "log";
      document.getElementById("btnLog").classList.add("active");
      document.getElementById("btnLinear").classList.remove("active");
      drawCumulativeChart();
    };
    document.getElementById("btnLinear").onclick = () => {
      uiState.cumScale = "linear";
      document.getElementById("btnLinear").classList.add("active");
      document.getElementById("btnLog").classList.remove("active");
      drawCumulativeChart();
    };

    root.querySelectorAll("#eraTabs button").forEach((btn) => {
      btn.onclick = () => {
        uiState.eraFilter = btn.dataset.era;
        root.querySelectorAll("#eraTabs button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        fillYearGrid();
      };
    });

    root.querySelectorAll("[data-tf]").forEach((btn) => {
      btn.onclick = () => {
        uiState.tableFilter = btn.dataset.tf;
        root.querySelectorAll("[data-tf]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        fillReportTable();
      };
    });

    root.querySelectorAll("table.report th[data-sort]").forEach((th) => {
      th.onclick = () => {
        const k = th.dataset.sort;
        uiState.tableSort = uiState.tableSort.key === k
          ? { key: k, dir: uiState.tableSort.dir === "asc" ? "desc" : "asc" }
          : { key: k, dir: "desc" };
        fillReportTable();
      };
    });

    document.getElementById("btnCsv").onclick = exportCSV;

    fillYearGrid();
    fillReportTable();
    drawCumulativeChart();
    drawMacroChart();
  }

  function fillYearGrid() {
    const visibleChapters = CHAPTERS.filter((c) => uiState.eraFilter === "ALL" || c.cat === uiState.eraFilter);
    document.getElementById("yearGrid").innerHTML = visibleChapters
      .map((ch) => {
        const items = LETTERS.filter((d) => d.chapter.id === ch.id);
        return `
          <div style="margin-bottom:28px;padding-top:20px;border-top:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <span style="font-family:var(--mono);font-size:12px;font-weight:700;color:${ch.color};letter-spacing:0.08em;">${ch.num}・${ch.range[0]}–${ch.range[1]}</span>
                <h3 style="margin:3px 0 4px;font-size:19px;color:var(--ink);">${esc(ch.title)}</h3>
                <div style="font-size:13px;color:var(--ink-3);">${esc(ch.summary)}</div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;">
                <span class="badge badge-gold" style="border:1px solid ${ch.color};color:${ch.color};background:transparent;">${ch.cat}</span>
                <span style="font-family:var(--mono);font-size:12px;color:var(--ink-3);">${items.length} 封信</span>
              </div>
            </div>
            <div class="year-grid">
              ${items
                .map((d) => {
                  const badge =
                    d.alpha === null
                      ? `<span class="badge badge-gold">最新</span>`
                      : `<span class="badge ${d.alpha >= 0 ? "badge-win" : "badge-loss"} num">${d.alpha >= 0 ? "贏" : "輸"} ${Math.abs(d.alpha).toFixed(1)}%</span>`;
                  return `
                    <div class="ycard" style="border-top:3px solid ${ch.color};">
                      <a href="#/year/${d.year}" style="text-decoration:none;color:inherit;display:block;">
                        <div class="ycard-top">
                          <span class="ycard-yr num">${d.year}${d.crisis ? " ⚡" : ""}</span>
                          ${badge}
                        </div>
                        <div class="ycard-title">${esc(d.title)}</div>
                        <div class="ycard-macro">${esc(d.quoteZh.replace(/^核心啟示：/, ""))}</div>
                      </a>
                      <div class="ycard-foot">
                        <a href="#/year/${d.year}" style="color:var(--gold);">經營智慧與重點 →</a>
                        <a href="${getZhTwTranslateUrl(d.officialUrl, d.year)}" style="color:var(--win);" title="以繁體中文閱讀此份文件">🌐 繁中全文</a>
                      </div>
                    </div>`;
                })
                .join("")}
            </div>
          </div>`;
      })
      .join("");
  }

  function renderTimelineRow(d) {
    const maxAlpha = 85;
    let barHtml = `<span style="font-size:11.5px;color:var(--ink-3);text-align:center;grid-column:1/4;">最新年度進行中</span>`;
    if (d.alpha !== null) {
      const pct = Math.min(100, (Math.abs(d.alpha) / maxAlpha) * 100);
      barHtml =
        d.alpha >= 0
          ? `<div class="div-left"></div><div class="div-axis"></div><div class="div-right"><div class="div-fill-win" style="width:${pct.toFixed(1)}%"></div></div>`
          : `<div class="div-left"><div class="div-fill-loss" style="width:${pct.toFixed(1)}%"></div></div><div class="div-axis"></div><div class="div-right"></div>`;
    }
    return `
      <div class="tl-row" onclick="window.location.hash='#/year/${d.year}'">
        <div class="num" style="font-weight:800;color:var(--ink)">${d.year}${d.crisis ? " ⚡" : ""}</div>
        <div class="tr-num" style="font-weight:700;color:${d.brk !== null && d.brk >= 0 ? "var(--win)" : d.brk !== null && d.brk < 0 ? "var(--loss)" : "var(--ink-3)"}">${fmtPct(d.brk)}</div>
        <div class="tr-num" style="color:var(--ink-3)">${fmtPct(d.sp500)}</div>
        <div class="div-bar-wrap">${barHtml}</div>
        <div class="tr-num" style="font-size:12px;color:var(--ink-3)">${d.cpi.toFixed(1)}% / ${d.fedRate.toFixed(1)}%</div>
        <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${esc(d.macroTitle)}">${esc(d.macroTitle)}</div>
        <div style="text-align:center">
          <a class="btn btn-sm" style="padding:3px 9px;font-size:11.5px;" href="${getZhTwTranslateUrl(d.officialUrl, d.year)}" onclick="event.stopPropagation()">🌐 繁中全文</a>
        </div>
      </div>`;
  }

  function fillReportTable() {
    let rows = LETTERS.filter((d) => {
      if (uiState.tableFilter === "CRISIS") return d.crisis;
      if (uiState.tableFilter === "BEAT") return d.alpha !== null && d.alpha > 0;
      if (uiState.tableFilter === "LAG") return d.alpha !== null && d.alpha < 0;
      return true;
    });
    const { key, dir } = uiState.tableSort;
    rows.sort((a, b) => {
      const av = a[key] ?? -999999;
      const bv = b[key] ?? -999999;
      return dir === "asc" ? av - bv : bv - av;
    });
    document.getElementById("reportTbody").innerHTML = rows
      .map(
        (d) => `
      <tr onclick="window.location.hash='#/year/${d.year}'">
        <td class="num"><strong>${d.year}</strong>${d.crisis ? " ⚡" : ""}</td>
        <td class="tr-num" style="font-weight:700;color:${d.brk !== null && d.brk >= 0 ? "var(--win)" : d.brk !== null && d.brk < 0 ? "var(--loss)" : "var(--ink-3)"}">${fmtPct(d.brk)}</td>
        <td class="tr-num">${fmtPct(d.sp500)}</td>
        <td class="tr-num" style="font-weight:700;color:${d.alpha !== null && d.alpha >= 0 ? "var(--gold)" : d.alpha !== null && d.alpha < 0 ? "var(--loss)" : "var(--ink-3)"}">${fmtPct(d.alpha)}</td>
        <td class="tr-num">${fmtMoney(d.cumBrk)}</td>
        <td class="tr-num">${d.cpi.toFixed(1)}%</td>
        <td class="tr-num">${d.fedRate.toFixed(1)}%</td>
        <td class="tr-num">${fmtPct(d.usGdp)}</td>
        <td>${esc(d.title)}</td>
        <td style="text-align:center"><a href="${getZhTwTranslateUrl(d.officialUrl, d.year)}" onclick="event.stopPropagation()" style="color:var(--win);font-weight:700;">🌐 繁中</a></td>
      </tr>`
      )
      .join("");
  }

  // =========================================================================
  // VIEW B: YEAR DETAIL WORKBENCH (#/year/YYYY) + AUTO ZH-TW TRANSLATION
  // =========================================================================
  function renderYearDetail(root, d) {
    const idx = LETTERS.findIndex((x) => x.year === d.year);
    const prev = idx > 0 ? LETTERS[idx - 1] : null;
    const next = idx < LETTERS.length - 1 ? LETTERS[idx + 1] : null;
    const zhUrl = getZhTwTranslateUrl(d.officialUrl);
    const isPdf = d.officialUrl.endsWith(".pdf");
    const rawFt = FULLTEXT[String(d.year)] || "";
    const rawZh = FULLTEXT_ZH[String(d.year)] || "";
    let readerTab = rawZh ? "zh" : rawFt ? "en" : "none";

    root.innerHTML = `
      <div class="detail-header">
        <div class="crumb"><a href="#/">儀表板總覽</a> / <a href="#/#years">${d.chapter.num}・${esc(d.chapter.title)}</a> / <strong>${d.year} 年</strong></div>
        <div class="pill-eyebrow">${d.chapter.num} · ${d.chapter.range[0]}–${d.chapter.range[1]} · ${d.chapter.cat} ${d.crisis ? "· ⚡ 重大危機年" : ""}</div>
        <h1>${esc(d.label)} 年致股東信：${esc(d.title)}</h1>
        <div style="margin:12px 0 14px;padding:12px 16px;background:var(--bg-2);border-left:4px solid var(--gold);border-radius:0 10px 10px 0;">
          <div style="font-family:var(--mono);font-size:11px;color:var(--gold);font-weight:700;margin-bottom:3px;">一句話看懂 ${d.year} 年</div>
          <div style="color:var(--ink);font-size:15.5px;font-weight:600;">${esc(d.quoteZh.replace(/^核心啟示：/, ""))}</div>
        </div>
        <p style="margin:0 0 14px;color:var(--ink-3);font-size:13px;">撰文：${esc(d.author)} ｜ 同時代切換：${LETTERS.filter((x) => x.chapter.id === d.chapter.id).map((x) => `<a href="#/year/${x.year}" style="margin-right:8px;font-family:var(--mono);font-weight:700;${x.year === d.year ? "color:var(--gold);text-decoration:underline;" : "color:var(--ink-2);"}">${x.year}</a>`).join("")}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <a class="btn btn-win" href="${zhUrl}">🌐 即時繁體中文翻譯此檔（支援 PDF/HTML）</a>
          <a class="btn" href="${d.officialUrl}" target="_blank" rel="noopener">📄 檢視英文原檔 ↗</a>
          ${prev ? `<a class="btn btn-sm" href="#/year/${prev.year}">← ${prev.year} 年</a>` : ""}
          ${next ? `<a class="btn btn-sm btn-gold" href="#/year/${next.year}">${next.year} 年 →</a>` : ""}
          <a class="btn btn-sm" href="#/#years">回 12 時代總覽</a>
        </div>
      </div>

      <div class="metrics-bar">
        <div class="m-cell"><div class="m-cell-label">波克夏報酬</div><div class="m-cell-val num ${d.brk !== null && d.brk >= 0 ? "win" : d.brk !== null && d.brk < 0 ? "loss" : ""}">${fmtPct(d.brk)}</div></div>
        <div class="m-cell"><div class="m-cell-label">S&amp;P 500 含息</div><div class="m-cell-val num">${fmtPct(d.sp500)}</div></div>
        <div class="m-cell"><div class="m-cell-label">超額報酬 Alpha</div><div class="m-cell-val num ${d.alpha !== null && d.alpha >= 0 ? "gold" : d.alpha !== null && d.alpha < 0 ? "loss" : ""}">${fmtPct(d.alpha)}</div></div>
        <div class="m-cell"><div class="m-cell-label">美國 CPI 通膨</div><div class="m-cell-val num">${d.cpi.toFixed(1)}%</div></div>
        <div class="m-cell"><div class="m-cell-label">聯邦基金利率</div><div class="m-cell-val num">${d.fedRate.toFixed(1)}%</div></div>
        <div class="m-cell"><div class="m-cell-label">美國實質 GDP</div><div class="m-cell-val num">${fmtPct(d.usGdp)}</div></div>
      </div>

      <div class="detail-grid">
        <!-- Left Column: Key Highlights & Fulltext/Translate -->
        <div>
          <div class="panel" style="margin-bottom:18px;">
            <h2 style="margin:0 0 14px;font-size:19px;">📌 ${d.year} 年核心經營與投資智慧（三維度解析）</h2>
            ${d.highlights
              .map(
                (h, i) => `
              <div class="insight-card">
                <div class="insight-idx">第 ${i + 1} 條 · ${d.year} 年智慧</div>
                <div style="color:var(--ink);font-size:15px;font-weight:600;margin-bottom:8px;">${esc(h)}</div>
                <div style="display:grid;gap:6px;padding-top:8px;border-top:1px dashed var(--border);font-size:13.5px;">
                  <div><strong style="color:var(--cyan);">▸ 當年發生什麼：</strong>${esc(d.macroTitle)}（CPI ${d.cpi.toFixed(1)}%・利率 ${d.fedRate.toFixed(1)}%・關鍵行動：${esc(d.keyDeals)}）</div>
                  <div><strong style="color:var(--gold);">▸ 給經營者與投資人的啟發：</strong>${esc(d.quoteZh.replace(/^核心啟示：/, ""))}</div>
                </div>
              </div>`
              )
              .join("")}
          </div>

          <!-- Full-Text & Bilingual Translation Box -->
          <div class="panel" style="padding:0;overflow:hidden;">
            <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <strong>🌐 原文股東信與繁體中文全文</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${
                  rawZh || rawFt
                    ? `${rawZh ? `<button class="btn btn-sm active" id="tabZh">🇹🇼 繁體中文全文</button>` : ""}
                       ${rawZh && rawFt ? `<button class="btn btn-sm" id="tabBi">📖 中英對照</button>` : ""}
                       ${rawFt ? `<button class="btn btn-sm ${rawZh ? "" : "active"}" id="tabEn">🇬🇧 英文原文</button>` : ""}
                       ${rawFt && !rawZh ? `<button class="btn btn-sm btn-win" id="btnAutoTranslate">✨ 即時翻譯繁中</button>` : ""}
                       <button class="btn btn-sm" id="ftDec">A-</button>
                       <button class="btn btn-sm" id="ftInc">A+</button>`
                    : ""
                }
                <a class="btn btn-sm btn-win" href="${zhUrl}" target="_blank" rel="noopener">🌐 外部繁中翻譯 ↗</a>
                <a class="btn btn-sm" href="${d.officialUrl}" target="_blank" rel="noopener">英文原檔 ↗</a>
              </div>
            </div>
            <div id="fulltextArea"></div>
          </div>
        </div>

        <!-- Right Column: Macro Context, Deals & Visual Comparison -->
        <div>
          <div class="panel" style="margin-bottom:18px;">
            <h3 style="margin:0 0 8px;font-size:17px;color:var(--ink);">🌍 ${d.year} 年經濟與財經脈絡</h3>
            <div style="font-weight:700;color:var(--gold);font-size:14.5px;margin-bottom:8px;">${esc(d.macroTitle)}</div>
            <p style="margin:0 0 14px;font-size:14.5px;">${esc(d.macro)}</p>
            <div style="padding:12px 14px;background:var(--bg-2);border-radius:10px;border:1px solid var(--border);font-size:13.5px;">
              <strong style="color:var(--ink);">🏛️ 當年關鍵併購與投資：</strong><br/>${esc(d.keyDeals)}
            </div>
          </div>

          <div class="panel" style="margin-bottom:18px;">
            <h3 style="margin:0 0 12px;font-size:16px;color:var(--ink);">📊 當年報酬對比與 49 年 Alpha 座標</h3>
            ${buildYearCompareSVG(d)}
            <div style="height:12px;"></div>
            ${buildSparkAlphaSVG(d.year)}
          </div>

          ${buildMeetingVideoPanel(d.year)}
        </div>
      </div>

      ${renderFooter()}
    `;

    // Render fulltext tab body
    function renderFulltextTab(mode) {
      const area = document.getElementById("fulltextArea");
      if (!area) return;
      ["tabZh", "tabBi", "tabEn"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.classList.remove("active");
      });
      if (mode === "zh" && rawZh) {
        const b = document.getElementById("tabZh");
        if (b) b.classList.add("active");
        area.innerHTML = `<div class="fulltext-body" id="ftBody" style="font-size:${uiState.fulltextFont}px;">${esc(rawZh)}</div>`;
      } else if (mode === "bi" && rawZh && rawFt) {
        const b = document.getElementById("tabBi");
        if (b) b.classList.add("active");
        const enParas = rawFt.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
        const zhParas = rawZh.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
        const maxLen = Math.max(enParas.length, zhParas.length);
        let rowsHtml = "";
        for (let i = 0; i < maxLen; i++) {
          rowsHtml += `<div class="bi-row"><div style="color:var(--ink);">${esc(zhParas[i] || "")}</div><div style="color:var(--ink-3);font-size:13.5px;">${esc(enParas[i] || "")}</div></div>`;
        }
        area.innerHTML = `<div class="bilingual-grid" id="ftBody" style="font-size:${uiState.fulltextFont}px;">${rowsHtml}</div>`;
      } else if (mode === "en" && rawFt) {
        const b = document.getElementById("tabEn");
        if (b) b.classList.add("active");
        area.innerHTML = `<div class="fulltext-body" id="ftBody" style="font-size:${uiState.fulltextFont}px;">${esc(rawFt)}</div>`;
      } else {
        area.innerHTML = `
          <div style="padding:18px 20px;">
            <div class="translate-banner" style="margin-top:0;">
              <div style="font-weight:800;color:var(--ink);margin-bottom:6px;">點擊上方「🌐 外部繁中翻譯」即可直接以繁體中文閱讀官方原信</div>
              <div style="font-size:13.5px;color:var(--ink-2);">
                若想在站內離線閱讀繁體中文全文與中英對照，請執行 <span class="code-chip">python3 download_fulltext.py</span> 後重新整理網頁。
              </div>
            </div>
          </div>`;
      }
    }

    renderFulltextTab(readerTab);

    if (rawZh || rawFt) {
      const bZh = document.getElementById("tabZh");
      const bBi = document.getElementById("tabBi");
      const bEn = document.getElementById("tabEn");
      const bTr = document.getElementById("btnAutoTranslate");
      if (bZh) bZh.onclick = () => renderFulltextTab("zh");
      if (bBi) bBi.onclick = () => renderFulltextTab("bi");
      if (bEn) bEn.onclick = () => renderFulltextTab("en");
      if (bTr) bTr.onclick = () => translateLocalFulltext(d.year, rawFt);
      document.getElementById("ftDec").onclick = () => {
        uiState.fulltextFont = Math.max(12, uiState.fulltextFont - 1);
        const b = document.getElementById("ftBody");
        if (b) b.style.fontSize = `${uiState.fulltextFont}px`;
      };
      document.getElementById("ftInc").onclick = () => {
        uiState.fulltextFont = Math.min(24, uiState.fulltextFont + 1);
        const b = document.getElementById("ftBody");
        if (b) b.style.fontSize = `${uiState.fulltextFont}px`;
      };
    }
  }

  async function translateLocalFulltext(year, rawText) {
    const area = document.getElementById("fulltextArea");
    const paras = rawText.split(/\n{2,}/).map((p) => p.trim()).filter((p) => p.length > 0);
    const cacheKey = `bh-zh-tr-${year}`;
    let cached = {};
    try { cached = JSON.parse(localStorage.getItem(cacheKey) || "{}"); } catch {}

    area.innerHTML = `<div class="bilingual-grid" id="biGrid"></div>`;
    const grid = document.getElementById("biGrid");

    const maxRender = Math.min(paras.length, 60);
    for (let i = 0; i < maxRender; i++) {
      const p = paras[i];
      const row = document.createElement("div");
      row.className = "bi-row";
      row.innerHTML = `<div>${esc(p)}</div><div id="tr-${i}" style="color:var(--ink);">${cached[i] ? esc(cached[i]) : '<span style="color:var(--ink-3);">翻譯中…</span>'}</div>`;
      grid.appendChild(row);
    }

    for (let i = 0; i < maxRender; i++) {
      if (cached[i]) continue;
      try {
        const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-TW&dt=t&q=${encodeURIComponent(paras[i].slice(0, 1800))}`);
        const json = await res.json();
        const zh = (json[0] || []).map((seg) => seg[0]).join("");
        cached[i] = zh;
        const cell = document.getElementById(`tr-${i}`);
        if (cell) cell.textContent = zh;
        try { localStorage.setItem(cacheKey, JSON.stringify(cached)); } catch {}
      } catch {
        const cell = document.getElementById(`tr-${i}`);
        if (cell) cell.innerHTML = `<span style="color:var(--ink-3);">（離線無法連線翻譯，請點擊上方「🌐 開啟繁中翻譯版原文」）</span>`;
        break;
      }
    }
  }

  function buildMeetingVideoPanel(year) {
    const v = VIDEOS[String(year)] || {};
    const searchUrl = v.searchUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(`Berkshire Hathaway Annual Meeting ${year}`)}`;
    const cnbcUrl = v.cnbcUrl || (year >= 1994 ? `https://buffett.cnbc.com/${year}-berkshire-hathaway-annual-meeting/` : "https://buffett.cnbc.com/annual-meetings/");
    const heading = year >= 1994 ? `🎬 ${year} 年波克夏股東會影片（YouTube）` : `🎬 ${year} 年巴菲特歷史訪談影片（YouTube）`;
    const note = year >= 1994
      ? "可點擊播放器右下角「CC 字幕 → 自動翻譯 → 中文（繁體）」同步觀看繁中字幕。"
      : "註：波克夏官方股東會完整錄影檔案始於 1994 年，此處為您精選該年代巴菲特訪談與紀實影片。";

    const playerHtml = v.videoId
      ? `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:10px;border:1px solid var(--border);margin-bottom:10px;background:#000;">
           <iframe src="https://www.youtube.com/embed/${esc(v.videoId)}" title="${esc(v.title || heading)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
         </div>
         <div style="font-size:13px;font-weight:600;color:var(--ink);margin-bottom:4px;">${esc(v.title || "")} ${v.duration ? `<span class="badge badge-gold" style="margin-left:6px;">${esc(v.duration)}</span>` : ""}</div>`
      : `<div style="padding:16px;background:var(--bg-2);border-radius:10px;border:1px dashed var(--border);margin-bottom:10px;font-size:13.5px;color:var(--ink-2);">點擊下方按鈕直接於 YouTube 觀看 ${year} 年波克夏股東會影片。</div>`;

    return `
      <div class="panel">
        <h3 style="margin:0 0 10px;font-size:16px;color:var(--ink);">${heading}</h3>
        ${playerHtml}
        <div style="font-size:12px;color:var(--ink-3);margin-bottom:12px;">${note}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${v.videoId ? `<a class="btn btn-sm btn-gold" href="https://www.youtube.com/watch?v=${esc(v.videoId)}" target="_blank" rel="noopener">▶ 在 YouTube 開啟 ↗</a>` : ""}
          <a class="btn btn-sm" href="${searchUrl}" target="_blank" rel="noopener">🔍 搜尋更多 ${year} 股東會影片 ↗</a>
          <a class="btn btn-sm" href="${cnbcUrl}" target="_blank" rel="noopener">📺 CNBC 官方影音檔 ↗</a>
        </div>
      </div>`;
  }

  function buildYearCompareSVG(d) {
    if (d.brk === null) {
      return `<div style="padding:20px;text-align:center;color:var(--ink-3);font-size:13px;border:1px dashed var(--border);border-radius:8px;">2026 年度績效將於 2027 年初年報結算</div>`;
    }
    const maxAbs = Math.max(Math.abs(d.brk), Math.abs(d.sp500), 25) * 1.25;
    const zeroY = 105, scale = 72 / maxAbs;
    const hBrk = Math.abs(d.brk) * scale, yBrk = d.brk >= 0 ? zeroY - hBrk : zeroY;
    const hSp = Math.abs(d.sp500) * scale, ySp = d.sp500 >= 0 ? zeroY - hSp : zeroY;
    const cWin = cssVar("--win"), cLoss = cssVar("--loss"), cCyan = cssVar("--cyan"), cInk = cssVar("--ink"), cMuted = cssVar("--ink-3"), cBorder = cssVar("--border-strong");

    return `
      <svg viewBox="0 0 320 170" style="width:100%;height:auto;display:block;">
        <line x1="20" y1="${zeroY}" x2="300" y2="${zeroY}" stroke="${cBorder}" stroke-width="1"/>
        <rect x="70" y="${yBrk.toFixed(1)}" width="64" height="${Math.max(2, hBrk).toFixed(1)}" rx="5" fill="${d.brk >= 0 ? cWin : cLoss}"/>
        <text x="102" y="${d.brk >= 0 ? yBrk - 6 : yBrk + hBrk + 14}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="700" fill="${cInk}">${fmtPct(d.brk)}</text>
        <text x="102" y="160" text-anchor="middle" font-size="12" fill="${cMuted}">波克夏</text>

        <rect x="186" y="${ySp.toFixed(1)}" width="64" height="${Math.max(2, hSp).toFixed(1)}" rx="5" fill="${cCyan}"/>
        <text x="218" y="${d.sp500 >= 0 ? ySp - 6 : ySp + hSp + 14}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="700" fill="${cInk}">${fmtPct(d.sp500)}</text>
        <text x="218" y="160" text-anchor="middle" font-size="12" fill="${cMuted}">S&amp;P 500</text>
      </svg>`;
  }

  function buildSparkAlphaSVG(activeYear) {
    const w = 420, h = 155, padL = 8, padR = 8, zeroY = 86;
    const slot = (w - padL - padR) / PERF_DATA.length;
    const scale = 62 / 88;
    const cWin = cssVar("--win"), cLoss = cssVar("--loss"), cGold = cssVar("--gold"), cInk = cssVar("--ink"), cMuted = cssVar("--ink-3"), cBorder = cssVar("--border-strong");

    const bars = PERF_DATA.map((d, i) => {
      const x = padL + i * slot + 1;
      const bw = Math.max(3, slot - 2);
      const bh = Math.max(2, Math.abs(d.alpha) * scale);
      const y = d.alpha >= 0 ? zeroY - bh : zeroY;
      const isAct = d.year === activeYear;
      const fill = isAct ? cGold : d.alpha >= 0 ? cWin : cLoss;
      const op = isAct ? 1 : 0.35;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="1" fill="${fill}" opacity="${op}" style="cursor:pointer" onclick="window.location.hash='#/year/${d.year}'"><title>${d.year} Alpha: ${fmtPct(d.alpha)}</title></rect>`;
    }).join("");

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        <text x="8" y="13" font-family="ui-monospace,monospace" font-size="10.5" fill="${cMuted}">1977–2025 Alpha 座標（金色＝${activeYear} 年，點擊切換）</text>
        <line x1="${padL}" y1="${zeroY}" x2="${w - padR}" y2="${zeroY}" stroke="${cBorder}" stroke-width="1"/>
        ${bars}
        <text x="${padL}" y="148" font-family="ui-monospace,monospace" font-size="10" fill="${cMuted}">1977</text>
        <text x="${w / 2}" y="148" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" fill="${cMuted}">2001</text>
        <text x="${w - padR}" y="148" text-anchor="end" font-family="ui-monospace,monospace" font-size="10" fill="${cMuted}">2025</text>
      </svg>`;
  }

  // =========================================================================
  // CANVAS CHARTS (Obsidian/Gold & Swiss Daylight Adaptive)
  // =========================================================================
  function setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(200, Math.round(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  function drawCumulativeChart() {
    const canvas = document.getElementById("chartCum");
    const tip = document.getElementById("tipCum");
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const pad = { top: 18, right: 16, bottom: 30, left: 62 };
    const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;

    const cGold = cssVar("--gold"), cCyan = cssVar("--cyan"), cBorder = cssVar("--border"), cMuted = cssVar("--ink-3"), cLossSoft = cssVar("--loss-soft");
    const maxVal = FINAL_BRK * 1.15, minVal = 800;
    const xOf = (i) => pad.left + (i / (PERF_DATA.length - 1)) * cw;
    const yOf = (val) =>
      uiState.cumScale === "log"
        ? pad.top + ch - ((Math.log10(Math.max(val, minVal)) - Math.log10(minVal)) / (Math.log10(maxVal) - Math.log10(minVal))) * ch
        : pad.top + ch - (val / maxVal) * ch;

    ctx.clearRect(0, 0, w, h);
    const slot = cw / PERF_DATA.length;
    PERF_DATA.forEach((d, i) => {
      if (d.crisis) { ctx.fillStyle = cLossSoft; ctx.fillRect(xOf(i) - slot / 2, pad.top, slot, ch); }
    });

    const ticks = uiState.cumScale === "log" ? [1000, 10000, 100000, 1000000, 8000000] : [0, 2000000, 4000000, 6000000, 8000000];
    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ticks.forEach((tv) => {
      if (tv > maxVal) return;
      const y = yOf(tv);
      ctx.strokeStyle = cBorder; ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      ctx.fillStyle = cMuted; ctx.fillText(fmtMoney(tv), pad.left - 8, y);
    });

    ctx.textAlign = "center"; ctx.textBaseline = "top";
    PERF_DATA.forEach((d, i) => {
      if (d.year % 6 === 0 || d.year === 1977 || d.year === 2025) {
        ctx.fillStyle = cMuted; ctx.fillText(d.year, xOf(i), h - pad.bottom + 8);
      }
    });

    // Subtle gradient fill under BRK
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
    grad.addColorStop(0, cssVar("--gold-soft"));
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    PERF_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(d.cumBrk)) : ctx.lineTo(xOf(i), yOf(d.cumBrk))));
    ctx.lineTo(xOf(PERF_DATA.length - 1), pad.top + ch);
    ctx.lineTo(xOf(0), pad.top + ch);
    ctx.closePath();
    ctx.fill();

    // S&P line
    ctx.strokeStyle = cCyan; ctx.lineWidth = 2;
    ctx.beginPath();
    PERF_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(d.cumSp)) : ctx.lineTo(xOf(i), yOf(d.cumSp))));
    ctx.stroke();

    // BRK line
    ctx.strokeStyle = cGold; ctx.lineWidth = 2.8;
    ctx.beginPath();
    PERF_DATA.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(d.cumBrk)) : ctx.lineTo(xOf(i), yOf(d.cumBrk))));
    ctx.stroke();

    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const idx = Math.round(((mx - pad.left) / cw) * (PERF_DATA.length - 1));
      if (idx < 0 || idx >= PERF_DATA.length) return tip.classList.remove("visible");
      const d = PERF_DATA[idx];
      tip.innerHTML = `<strong>${d.year} 年</strong><br/>波克夏：<strong style="color:var(--gold)">${fmtMoney(d.cumBrk)}</strong> (${fmtPct(d.brk)})<br/>S&amp;P 500：${fmtMoney(d.cumSp)} (${fmtPct(d.sp500)})<br/><span style="color:var(--ink-3);font-size:11.5px;">${esc(d.macroTitle)}</span>`;
      tip.style.left = `${Math.min(Math.max(mx + 12, 10), w - 245)}px`;
      tip.style.top = `12px`;
      tip.classList.add("visible");
    };
    canvas.onmouseleave = () => tip.classList.remove("visible");
    canvas.onclick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const idx = Math.round(((e.clientX - rect.left - pad.left) / cw) * (PERF_DATA.length - 1));
      if (idx >= 0 && idx < PERF_DATA.length) window.location.hash = `#/year/${PERF_DATA[idx].year}`;
    };
  }

  function drawMacroChart() {
    const canvas = document.getElementById("chartMacro");
    const tip = document.getElementById("tipMacro");
    if (!canvas) return;
    const { ctx, w, h } = setupCanvas(canvas);
    const pad = { top: 18, right: 16, bottom: 30, left: 42 };
    const cw = w - pad.left - pad.right, ch = h - pad.top - pad.bottom;

    const cLoss = cssVar("--loss"), cViolet = cssVar("--violet"), cBorder = cssVar("--border"), cMuted = cssVar("--ink-3"), cGoldSoft = cssVar("--gold-soft");
    const minV = -2, maxV = 18;
    const xOf = (i) => pad.left + (i / (LETTERS.length - 1)) * cw;
    const yOf = (v) => pad.top + ch - ((v - minV) / (maxV - minV)) * ch;

    ctx.clearRect(0, 0, w, h);
    const slot = cw / LETTERS.length;
    LETTERS.forEach((d, i) => {
      if (d.cpi >= 5) { ctx.fillStyle = cGoldSoft; ctx.fillRect(xOf(i) - slot / 2, pad.top, slot, ch); }
    });

    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    [0, 4, 8, 12, 16].forEach((tv) => {
      const y = yOf(tv);
      ctx.strokeStyle = cBorder; ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      ctx.fillStyle = cMuted; ctx.fillText(`${tv}%`, pad.left - 6, y);
    });

    ctx.textAlign = "center"; ctx.textBaseline = "top";
    LETTERS.forEach((d, i) => {
      if (d.year % 6 === 0 || d.year === 1977 || d.year === 2026) {
        ctx.fillStyle = cMuted; ctx.fillText(d.year, xOf(i), h - pad.bottom + 8);
      }
    });

    ctx.strokeStyle = cViolet; ctx.lineWidth = 2.2;
    ctx.beginPath();
    LETTERS.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(d.fedRate)) : ctx.lineTo(xOf(i), yOf(d.fedRate))));
    ctx.stroke();

    ctx.strokeStyle = cLoss; ctx.lineWidth = 2.5;
    ctx.beginPath();
    LETTERS.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(d.cpi)) : ctx.lineTo(xOf(i), yOf(d.cpi))));
    ctx.stroke();

    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const idx = Math.round(((mx - pad.left) / cw) * (LETTERS.length - 1));
      if (idx < 0 || idx >= LETTERS.length) return tip.classList.remove("visible");
      const d = LETTERS[idx];
      tip.innerHTML = `<strong>${d.year} 年總經</strong><br/>美國 CPI：<strong style="color:var(--loss)">${d.cpi.toFixed(1)}%</strong><br/>聯邦利率：<strong style="color:var(--violet)">${d.fedRate.toFixed(1)}%</strong><br/>GDP：${fmtPct(d.usGdp)}<br/><span style="color:var(--ink-3);font-size:11.5px;">${esc(d.macroTitle)}</span>`;
      tip.style.left = `${Math.min(Math.max(mx + 12, 10), w - 245)}px`;
      tip.style.top = `12px`;
      tip.classList.add("visible");
    };
    canvas.onmouseleave = () => tip.classList.remove("visible");
    canvas.onclick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const idx = Math.round(((e.clientX - rect.left - pad.left) / cw) * (LETTERS.length - 1));
      if (idx >= 0 && idx < LETTERS.length) window.location.hash = `#/year/${LETTERS[idx].year}`;
    };
  }

  function exportCSV() {
    const header = ["Year", "Era", "BRK_%", "SP500_%", "Alpha_%", "BRK_1000_$", "SP500_1000_$", "US_CPI_%", "Fed_Rate_%", "US_GDP_%", "Macro_Event", "Theme", "Official_URL", "ZhTW_Translate_URL"];
    const lines = [header.join(",")];
    LETTERS.forEach((d) => {
      lines.push([
        d.year, `"${d.era}"`, d.brk ?? "", d.sp500 ?? "", d.alpha ?? "",
        d.cumBrk ? Math.round(d.cumBrk) : "", d.cumSp ? Math.round(d.cumSp) : "",
        d.cpi, d.fedRate, d.usGdp, `"${d.macroTitle.replace(/"/g, '""')}"`, `"${d.title.replace(/"/g, '""')}"`,
        d.officialUrl, getZhTwTranslateUrl(d.officialUrl)
      ].join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "buffett-letters-1977-2026.csv";
    a.click();
  }

  // =========================================================================
  // VIEW C: UNIVERSAL FORMAT TRANSLATOR (#/translate) — PDF / HTML / DOCX / RTF / TXT
  // =========================================================================
  function renderUniversalTranslator(root, initialUrl) {
    const presetUrl = initialUrl || "https://www.berkshirehathaway.com/news/nov1626.pdf";
    root.innerHTML = `
      <div class="detail-header">
        <div class="crumb"><a href="#/">儀表板總覽</a> / <strong>萬用文件繁體中文翻譯器</strong></div>
        <div class="pill-eyebrow">UNIVERSAL TRANSLATOR · PDF / HTML / DOCX / RTF / TXT → 繁體中文</div>
        <h1>萬用文件繁體中文翻譯器（不限格式）</h1>
        <p style="margin:0;color:var(--ink-2);font-size:14.5px;">
          貼上任何網址（包含波克夏 PDF、新聞稿、HTML 網頁、DOCX、TXT），或直接上傳本機檔案，系統會自動辨識格式、擷取全文並翻譯成繁體中文與中英對照。
        </p>
      </div>

      <div class="panel" style="margin-bottom:18px;">
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">
          <input id="uUrlInput" class="nav-search" style="flex:1 1 360px;border-radius:10px;padding:10px 14px;font-size:14px;" value="${esc(presetUrl)}" placeholder="輸入任何 PDF / HTML / DOCX / TXT 網址..." />
          <button class="btn btn-win" id="btnRunUrlTr">✨ 擷取並翻譯成繁體中文</button>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding-top:12px;border-top:1px solid var(--border);">
          <label class="btn btn-sm" style="cursor:pointer;">
            📁 上傳本機檔案（PDF / HTML / DOCX / RTF / TXT）
            <input type="file" id="uFileInput" accept=".pdf,.html,.htm,.docx,.doc,.rtf,.txt,.md" style="display:none;" />
          </label>
          <span style="font-size:12.5px;color:var(--ink-3);">快速範例：</span>
          <button class="btn btn-sm" data-sample="https://www.berkshirehathaway.com/news/nov1626.pdf">2026/11/16 最後感恩節信 (PDF)</button>
          <button class="btn btn-sm" data-sample="https://www.berkshirehathaway.com/letters/2025ltr.pdf">2025 阿貝爾首封信 (PDF)</button>
          <button class="btn btn-sm" data-sample="https://www.berkshirehathaway.com/letters/1977.html">1977 致股東信 (HTML)</button>
        </div>
      </div>

      <div class="panel" id="uResultPanel" style="padding:0;overflow:hidden;">
        <div style="padding:14px 18px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong id="uStatusTitle">等待翻譯…</strong>
          <div id="uTabs" style="display:none;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm active" id="uTabZh">🇹🇼 繁體中文全文</button>
            <button class="btn btn-sm" id="uTabBi">📖 中英對照</button>
            <button class="btn btn-sm" id="uTabEn">🇬🇧 原文</button>
          </div>
        </div>
        <div id="uResultBody" style="padding:20px;color:var(--ink-3);font-size:14.5px;">
          點擊上方「✨ 擷取並翻譯成繁體中文」或上傳檔案即可開始。
        </div>
      </div>

      ${renderFooter()}
    `;

    let lastData = null;

    function showResultTab(mode) {
      if (!lastData) return;
      ["uTabZh", "uTabBi", "uTabEn"].forEach((id) => document.getElementById(id).classList.remove("active"));
      const body = document.getElementById("uResultBody");
      body.style.padding = "0";
      if (mode === "zh") {
        document.getElementById("uTabZh").classList.add("active");
        body.innerHTML = `<div class="fulltext-body">${esc(lastData.translated)}</div>`;
      } else if (mode === "bi") {
        document.getElementById("uTabBi").classList.add("active");
        const enP = lastData.original.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
        const zhP = lastData.translated.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
        const n = Math.max(enP.length, zhP.length);
        let h = "";
        for (let i = 0; i < n; i++) {
          h += `<div class="bi-row"><div style="color:var(--ink);">${esc(zhP[i] || "")}</div><div style="color:var(--ink-3);font-size:13.5px;">${esc(enP[i] || "")}</div></div>`;
        }
        body.innerHTML = `<div class="bilingual-grid">${h}</div>`;
      } else {
        document.getElementById("uTabEn").classList.add("active");
        body.innerHTML = `<div class="fulltext-body">${esc(lastData.original)}</div>`;
      }
    }

    async function runUrlTranslate(targetUrl) {
      const status = document.getElementById("uStatusTitle");
      const body = document.getElementById("uResultBody");
      const tabs = document.getElementById("uTabs");
      tabs.style.display = "none";
      status.textContent = `⏳ 正在下載並翻譯：${targetUrl}`;
      body.style.padding = "20px";
      body.innerHTML = `<div style="color:var(--gold);">正在自動偵測文件格式（PDF / HTML / DOCX / TXT）、擷取全文並翻譯成繁體中文，請稍候數秒…</div>`;
      try {
        const res = await fetch("/api/translate-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: targetUrl })
        });
        if (res.status === 404 || res.status === 405) {
          const gUrl = `https://translate.google.com/translate?sl=en&tl=zh-TW&hl=zh-TW&u=${encodeURIComponent(targetUrl)}`;
          status.textContent = "🌐 靜態網頁模式";
          body.innerHTML = `<div style="color:var(--ink-2);">目前為純靜態託管環境（全 50 年波克夏股東信已 100% 離線內嵌繁體中文全文，請直接點擊各年份閱讀）。若要即時翻譯外部網址，請點此：<br/><br/><a class="btn btn-win" href="${gUrl}" target="_blank" rel="noopener">🌐 使用 Google 翻譯開啟繁體中文版 ↗</a></div>`;
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "翻譯失敗");
        lastData = data;
        status.textContent = `✅ 已完成翻譯（偵測格式：${data.format}・繁中 ${data.translated.length.toLocaleString()} 字元）`;
        tabs.style.display = "flex";
        showResultTab("zh");
      } catch (err) {
        status.textContent = `❌ 翻譯發生錯誤`;
        body.innerHTML = `<div style="color:var(--loss);">${esc(err.message)}</div>`;
      }
    }

    document.getElementById("uTabZh").onclick = () => showResultTab("zh");
    document.getElementById("uTabBi").onclick = () => showResultTab("bi");
    document.getElementById("uTabEn").onclick = () => showResultTab("en");

    document.getElementById("btnRunUrlTr").onclick = () => {
      const u = document.getElementById("uUrlInput").value.trim();
      if (u) runUrlTranslate(u);
    };

    root.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.onclick = () => {
        document.getElementById("uUrlInput").value = btn.dataset.sample;
        runUrlTranslate(btn.dataset.sample);
      };
    });

    document.getElementById("uFileInput").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const status = document.getElementById("uStatusTitle");
      const body = document.getElementById("uResultBody");
      const tabs = document.getElementById("uTabs");
      tabs.style.display = "none";
      status.textContent = `⏳ 正在解析並翻譯檔案：${file.name}`;
      body.style.padding = "20px";
      body.innerHTML = `<div style="color:var(--gold);">正在讀取 ${esc(file.name)} 並翻譯成繁體中文…</div>`;
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const b64 = btoa(bin);
      try {
        const res = await fetch("/api/translate-file", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, contentBase64: b64 })
        });
        if (res.status === 404 || res.status === 405) {
          status.textContent = "🌐 靜態網頁模式";
          body.innerHTML = `<div style="color:var(--ink-2);">本機檔案即時解析翻譯需搭配 <span class="code-chip">python3 server.py</span> 本機執行；全 50 年波克夏股東信已 100% 離線內嵌於本網站，無需上傳即可直接閱讀繁體中文全文。</div>`;
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "翻譯失敗");
        lastData = data;
        status.textContent = `✅ 已完成翻譯（檔案：${file.name}・格式 ${data.format}・繁中 ${data.translated.length.toLocaleString()} 字元）`;
        tabs.style.display = "flex";
        showResultTab("zh");
      } catch (err) {
        status.textContent = `❌ 翻譯發生錯誤`;
        body.innerHTML = `<div style="color:var(--loss);">${esc(err.message)}</div>`;
      }
    };

    if (initialUrl) {
      runUrlTranslate(initialUrl);
    }
  }

  function renderFooter() {
    return `
      <footer class="site-footer">
        <div>資料來源：Berkshire Hathaway 官方年報與股東信（berkshirehathaway.com）、BLS、FRED、BEA。</div>
        <div>巴菲特的股東信（1977–2026）· 支援原文自動繁體中文翻譯 · <a href="mailto:keyhandchen@gmail.com" style="color:var(--gold);font-weight:700;" title="聯絡 keyhand：keyhandchen@gmail.com">keyhand 協作</a> · <a href="https://www.threads.com/@keyhand" target="_blank" rel="noopener" style="color:var(--ink);font-weight:700;" title="前往 keyhand 的 Threads">Threads @keyhand ↗</a></div>
      </footer>`;
  }

  // Global Navbar Search
  const searchInput = document.getElementById("globalSearch");
  const dropdown = document.getElementById("searchDropdown");
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { dropdown.classList.remove("open"); return; }
    const hits = LETTERS.filter((d) => {
      const ft = (FULLTEXT[String(d.year)] || "").toLowerCase();
      const zh = (FULLTEXT_ZH[String(d.year)] || "").toLowerCase();
      const hay = [String(d.year), d.title, d.macroTitle, d.macro, d.keyDeals, d.quoteZh, ...(d.highlights || []), ...(d.tags || [])].join(" ").toLowerCase();
      return hay.includes(q) || ft.includes(q) || zh.includes(q);
    }).slice(0, 12);

    dropdown.innerHTML = hits.length
      ? hits
          .map(
            (d) => `
          <a class="search-hit" href="#/year/${d.year}">
            <div style="display:flex;justify-content:space-between;font-family:var(--mono);font-size:12px;">
              <strong>${d.year} 年</strong>
              <span style="color:${d.alpha >= 0 ? "var(--win)" : "var(--loss)"}">${fmtPct(d.brk)}</span>
            </div>
            <div style="font-size:13px;margin-top:2px;color:var(--ink-2);">${esc(d.title)}</div>
          </a>`
          )
          .join("")
      : `<div style="padding:12px 14px;font-size:13px;color:var(--ink-3);">找不到「${esc(q)}」</div>`;
    dropdown.classList.add("open");
  });

  dropdown.addEventListener("click", () => { dropdown.classList.remove("open"); searchInput.value = ""; });
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-search-wrap")) dropdown.classList.remove("open"); });

  window.addEventListener("hashchange", render);
  window.addEventListener("resize", () => {
    clearTimeout(window.__rt);
    window.__rt = setTimeout(() => {
      if (parseRoute().view === "index") { drawCumulativeChart(); drawMacroChart(); }
    }, 120);
  });

  render();
})();
