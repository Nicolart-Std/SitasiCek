(function () {
  "use strict";

  const SITASICEK_CONFIG = {
    lynkUrl: "https://lynk.id/nicolartstd/05lgkn6mrxzj/checkout",
  };

  const DRAFT_KEY = "sitasicek_draft_v1";
  const THEME_KEY = "sitasicek_theme_v1";
  const GUIDE_HIDDEN_KEY = "sitasicek_guide_hidden_v1";
  const Calc = window.SitasiCekCalc;
  const el = (id) => document.getElementById(id);

  const SAMPLE_BODY = [
    "BAB I PENDAHULUAN",
    "Transformasi pembayaran digital pada pelaku usaha mikro meningkat pesat dalam beberapa tahun terakhir (Bank Indonesia, 2024). Menurut Pratama dkk. (2023), kemudahan penggunaan QRIS berpengaruh positif terhadap volume transaksi harian pedagang kuliner.",
    "",
    "BAB II TINJAUAN PUSTAKA",
    "Literasi keuangan digital merupakan fondasi penting dalam pengelolaan arus kas usaha kecil (Santoso & Wijaya, 2022). Konsep perilaku konsumen modern pada dasarnya berakar pada persepsi manfaat (Kotler, 2018 dalam Rahmawati, 2023). Namun demikian, studi Hidayat (2021) menemukan bahwa sebagian pelaku usaha masih mencampur rekening pribadi dengan usaha.",
    "Selain itu, laporan terbaru menunjukkan tingkat adopsi dompet digital di kalangan mahasiswa mencapai angka tertinggi (Nugroho, 2024; Putri, 2020).",
  ].join("\n");

  const SAMPLE_BIB = [
    "Bank Indonesia. (2024). Laporan Perekonomian dan Sistem Pembayaran Digital Indonesia. Jakarta: Bank Indonesia.",
    "Pratama, A. R., Lestari, D., & Putra, K. (2023). Pengaruh adopsi QRIS terhadap kinerja UMKM kuliner. Jurnal Ekonomi Digital, 8(2), 112-125.",
    "Santoso, B., & Wijaya, M. (2022). Literasi Keuangan untuk Usaha Mikro. Bandung: Alfabeta.",
    "Siregar, T. (2019). Manajemen Pemasaran Ritel Tradisional. Medan: Pustaka Kampus.",
    "Rahmawati, N. (2023). Perilaku Pembayaran Non-Tunai Generasi Muda. Yogyakarta: Andi Offset.",
    "Hidayat, R. (2022). Tata kelola keuangan pedagang mikro di perkotaan. Jurnal Akuntansi Terapan, 5(1), 44-58.",
  ].join("\n");

  let currentFilter = "all";
  let currentAuditSearch = "";
  let currentSampleMode = "slovin";
  let latestAudit = null;
  let latestSampleNarasi = "";
  let toastTimer = null;

  function showToast(msg) {
    const t = el("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getResolvedTheme() {
    const forced = document.documentElement.dataset.theme;
    if (forced === "dark" || forced === "light") return forced;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeButton() {
    const isDark = getResolvedTheme() === "dark";
    const btn = el("btn-theme-toggle");
    const sun = el("theme-ico-sun");
    const moon = el("theme-ico-moon");
    const lbl = el("theme-label");
    if (btn) btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    if (sun) sun.classList.toggle("hidden", !isDark);
    if (moon) moon.classList.toggle("hidden", isDark);
    if (lbl) lbl.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  }

  function initTheme() {
    syncThemeButton();
    const btn = el("btn-theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const next = getResolvedTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage limits
      }
      syncThemeButton();
      showToast(next === "dark" ? "Mode gelap diaktifkan" : "Mode terang diaktifkan");
    });
  }

  function saveDraft() {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          bodyText: el("in-body").value,
          bibText: el("in-bib").value,
          referenceYear: el("cfg-year").value,
          maxAgeYears: el("cfg-max-age").value,
          minRecentPct: el("cfg-min-pct").value,
        })
      );
    } catch {
      // Ignore storage limits
    }
  }

  function loadInitialText() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && (d.bodyText || d.bibText)) {
          el("in-body").value = d.bodyText || "";
          el("in-bib").value = d.bibText || "";
          if (d.referenceYear) el("cfg-year").value = d.referenceYear;
          if (d.maxAgeYears) el("cfg-max-age").value = d.maxAgeYears;
          if (d.minRecentPct) el("cfg-min-pct").value = d.minRecentPct;
          return;
        }
      }
    } catch {
      // Fallback to sample
    }
    el("in-body").value = SAMPLE_BODY;
    el("in-bib").value = SAMPLE_BIB;
  }

  function buildAuditRows(audit) {
    const rows = [];

    audit.missingInBib.forEach((c) => {
      rows.push({
        type: "missing",
        isIssue: true,
        badgeClass: "bahaya",
        statusText: "Belum ada di dapus",
        label: c.display,
        year: c.yearLabel,
        action: `Dikutip ${c.count}x di naskah. Tambahkan referensi lengkapnya ke Daftar Pustaka.`,
        copyText: `${c.display}: Belum ada di Daftar Pustaka (dikutip ${c.count}x)`,
      });
    });

    audit.yearMismatches.forEach((m) => {
      rows.push({
        type: "mismatch",
        isIssue: true,
        badgeClass: "warn",
        statusText: "Selisih tahun",
        label: `${m.citation.display} vs ${m.bib.authorHeader} (${m.bib.yearLabel})`,
        year: `${m.citation.yearLabel} / ${m.bib.yearLabel}`,
        action: "Samakan tahun terbit antara kutipan di naskah dan entri Daftar Pustaka.",
        copyText: `${m.citation.display}: Selisih tahun dengan dapus (${m.bib.yearLabel})`,
      });
    });

    audit.uncitedInBib.forEach((b) => {
      rows.push({
        type: "uncited",
        isIssue: true,
        badgeClass: "warn",
        statusText: "Tidak dikutip",
        label: b.raw,
        year: b.yearLabel,
        action: "Ada di Daftar Pustaka tetapi tidak ditemukan kutipannya di teks. Hapus atau tambahkan sitasi.",
        copyText: `${b.authorHeader} (${b.yearLabel}): Ada di Daftar Pustaka tetapi tidak dikutip di teks`,
      });
    });

    audit.matchedCitations.forEach((m) => {
      rows.push({
        type: "matched",
        isIssue: false,
        badgeClass: "aman",
        statusText: "Sinkron",
        label: m.citation.display,
        year: m.citation.yearLabel,
        action: `Cocok dengan: ${m.bib.authorHeader} (${m.bib.yearLabel}).`,
        copyText: `${m.citation.display}: Sudah sinkron`,
      });
    });

    return rows;
  }

  function updateSyncRing(score) {
    const ring = el("sync-ring-fg");
    if (!ring) return;
    const circumference = 2 * Math.PI * 18;
    const clamped = Math.max(0, Math.min(100, Number(score) || 0));
    ring.style.strokeDasharray = circumference.toFixed(2);
    ring.style.strokeDashoffset = (circumference * (1 - clamped / 100)).toFixed(2);
    ring.style.stroke =
      clamped >= 90 ? "var(--status-safe)" : clamped >= 65 ? "var(--secondary-warm)" : "var(--status-danger-ink)";
  }

  function syncActiveFilterButtons() {
    document.querySelectorAll(".filter-btn").forEach((x) => {
      x.classList.toggle("active", x.dataset.filter === currentFilter);
    });
    document.querySelectorAll("[data-kpi-filter]").forEach((k) => {
      k.classList.toggle("active-kpi", k.dataset.kpiFilter === currentFilter);
    });
  }

  function updateWordCounters(bodyText, bibText) {
    const words = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;
    const bibLines = bibText.trim() ? bibText.trim().split(/\r?\n/).filter((l) => l.trim()).length : 0;
    el("word-count-body").textContent = `${words.toLocaleString("id-ID")} kata • Bisa tarik file .txt ke kotak ini`;
    el("word-count-bib").textContent = `${bibLines.toLocaleString("id-ID")} baris referensi`;
  }

  function renderAudit() {
    const bodyText = el("in-body").value;
    const bibText = el("in-bib").value;
    const referenceYear = Number(el("cfg-year").value) || 2026;
    const maxAgeYears = Number(el("cfg-max-age").value) || 5;
    const minRecentPct = Number(el("cfg-min-pct").value) || 80;

    saveDraft();
    updateWordCounters(bodyText, bibText);

    const audit = Calc.auditThesis({
      bodyText,
      bibText,
      referenceYear,
      maxAgeYears,
      minRecentPct,
    });
    latestAudit = audit;
    const s = audit.summary;

    el("count-citations").textContent = `${s.totalCitationsInText} kutipan unik terdeteksi`;
    el("count-bib").textContent = `${s.totalBibEntries} sumber terdeteksi`;

    el("out-sync-score").textContent = `${s.syncScore}%`;
    updateSyncRing(s.syncScore);

    el("out-missing-count").textContent = String(s.missingInBibCount);
    el("out-missing-count").style.color = s.missingInBibCount > 0 ? "var(--status-danger-ink)" : "var(--text-primary)";
    el("out-mismatch-count").textContent = String(s.yearMismatchCount);
    el("out-mismatch-count").style.color = s.yearMismatchCount > 0 ? "var(--status-warn)" : "var(--text-primary)";
    el("out-uncited-count").textContent = String(s.uncitedInBibCount);
    el("out-uncited-count").style.color = s.uncitedInBibCount > 0 ? "var(--status-warn)" : "var(--text-primary)";

    const issueTotal = s.missingInBibCount + s.yearMismatchCount + s.uncitedInBibCount;
    const badge = el("mbn-issue-badge");
    if (badge) {
      badge.textContent = String(issueTotal);
      badge.classList.toggle("hidden", issueTotal === 0);
    }

    const syncTag = el("out-sync-tag");
    if (s.totalCitationsInText === 0 && s.totalBibEntries === 0) {
      syncTag.className = "status-tag warn";
      syncTag.textContent = "Menunggu teks";
    } else if (issueTotal === 0) {
      syncTag.className = "status-tag aman";
      syncTag.textContent = "100% sinkron";
    } else if (s.missingInBibCount > 0) {
      syncTag.className = "status-tag bahaya";
      syncTag.textContent = `${issueTotal} temuan revisi`;
    } else {
      syncTag.className = "status-tag warn";
      syncTag.textContent = `${issueTotal} catatan`;
    }

    const allRows = buildAuditRows(audit);
    el("fcnt-all").textContent = String(allRows.length);
    el("fcnt-issues").textContent = String(allRows.filter((r) => r.isIssue).length);
    el("fcnt-missing").textContent = String(allRows.filter((r) => r.type === "missing").length);
    el("fcnt-uncited").textContent = String(allRows.filter((r) => r.type === "uncited").length);
    el("fcnt-matched").textContent = String(allRows.filter((r) => r.type === "matched").length);

    const searchQ = currentAuditSearch.trim().toLowerCase();
    const filtered = allRows.filter((r) => {
      const matchTab =
        currentFilter === "all" ? true : currentFilter === "issues" ? r.isIssue : r.type === currentFilter;
      const matchSearch =
        !searchQ ||
        r.label.toLowerCase().includes(searchQ) ||
        String(r.year).toLowerCase().includes(searchQ) ||
        r.action.toLowerCase().includes(searchQ);
      return matchTab && matchSearch;
    });

    const tbody = el("audit-table-body");
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5">Tidak ada baris yang cocok dengan filter atau kata kunci pencarian ini.</td></tr>`;
    } else {
      tbody.innerHTML = filtered
        .map(
          (r, i) => `<tr>
            <td><span class="status-tag ${r.badgeClass}">${escapeHtml(r.statusText)}</span></td>
            <td>${escapeHtml(r.label)}</td>
            <td class="num">${escapeHtml(r.year)}</td>
            <td>${escapeHtml(r.action)}</td>
            <td><button type="button" class="row-copy-btn" data-copy-idx="${i}">Salin</button></td>
          </tr>`
        )
        .join("");

      tbody.querySelectorAll(".row-copy-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.copyIdx);
          const item = filtered[idx];
          if (!item) return;
          try {
            await navigator.clipboard.writeText(item.copyText);
            showToast("Catatan temuan disalin");
          } catch {
            showToast("Gagal menyalin otomatis");
          }
        });
      });
    }

    renderAgeAndOrder(audit);
  }

  function renderAgeAndOrder(audit) {
    const s = audit.summary;
    el("out-recent-pct").textContent = `${s.recentPct}%`;
    el("out-recent-count").textContent = String(s.recentCount);
    el("out-old-count").textContent = String(s.outdatedCount);
    el("out-cutoff-label").textContent = `Terbitan ${s.cutoffYear} ke atas`;

    const ageTag = el("out-age-status");
    if (s.totalBibEntries === 0) {
      ageTag.className = "status-tag warn";
      ageTag.textContent = "Belum ada data";
    } else if (s.ageCompliant) {
      ageTag.className = "status-tag aman";
      ageTag.textContent = `Memenuhi target ${s.targetPct}%`;
    } else {
      ageTag.className = "status-tag bahaya";
      ageTag.textContent = `Di bawah target ${s.targetPct}%`;
    }

    if (s.alphabetOrderOk) {
      el("out-alpha-status").textContent = "Sudah urut A-Z";
      el("out-alpha-status").style.color = "var(--status-safe)";
      el("out-alpha-detail").textContent = "0 baris salah posisi";
    } else {
      el("out-alpha-status").textContent = "Belum urut A-Z";
      el("out-alpha-status").style.color = "var(--status-warn)";
      el("out-alpha-detail").textContent = `${s.alphabetIssueCount} baris mendahului abjad sebelumnya`;
    }

    const denom = s.totalBibEntries > 0 ? s.totalBibEntries : 1;
    const pRecent = Math.round((s.recentCount / denom) * 100);
    const pOld = Math.round((s.outdatedCount / denom) * 100);
    const pNoDate = s.totalBibEntries > 0 ? Math.max(0, 100 - pRecent - pOld) : 0;

    el("seg-recent").style.width = `${pRecent}%`;
    el("seg-old").style.width = `${pOld}%`;
    el("seg-nodate").style.width = `${pNoDate}%`;

    el("leg-recent").textContent = `${pRecent}%`;
    el("leg-old").textContent = `${pOld}%`;
    el("leg-nodate").textContent = `${pNoDate}%`;

    const ageBody = el("bib-age-body");
    if (audit.enrichedBib.length === 0) {
      ageBody.innerHTML = `<tr><td colspan="6">Tempel Daftar Pustaka di tab pertama untuk melihat rincian usia referensi.</td></tr>`;
      return;
    }

    ageBody.innerHTML = audit.enrichedBib
      .map((b) => {
        const ageText = b.ageYears !== null ? `${b.ageYears} thn` : "-";
        const citeLabel = b.isCited
          ? `<span class="status-tag aman">Dikutip</span>`
          : `<span class="status-tag warn">Tidak dikutip</span>`;

        const notes = [];
        if (b.ageStatus === "mutakhir") notes.push("Mutakhir");
        else if (b.ageStatus === "lawas") notes.push("Melewati batas usia");
        else notes.push("Tahun tidak terbaca");

        if (b.outOfOrder) notes.push("Posisi abjad terbalik");

        const noteClass =
          b.ageStatus === "lawas" || b.outOfOrder ? "warn" : b.ageStatus === "mutakhir" ? "aman" : "warn";

        return `<tr>
          <td class="num">${b.index}</td>
          <td>${escapeHtml(b.raw)}</td>
          <td class="num">${escapeHtml(b.yearLabel)}</td>
          <td class="num">${ageText}</td>
          <td>${citeLabel}</td>
          <td><span class="status-tag ${noteClass}">${escapeHtml(notes.join(", "))}</span></td>
        </tr>`;
      })
      .join("");
  }

  function renderSampleCalculator() {
    if (currentSampleMode === "slovin") {
      const N = Number(el("slovin-n").value) || 1;
      const e = Number(el("slovin-e").value) || 0.05;
      const r = Calc.calculateSlovin({ population: N, errorMargin: e });

      el("out-sample-size").textContent = `${r.sampleSize.toLocaleString("id-ID")} responden`;
      el("out-sample-raw").textContent = `Hasil hitung presisi: ${r.rawSample.toLocaleString("id-ID")}`;
      el("out-sample-steps").textContent = [
        "n = N / (1 + N * e^2)",
        `n = ${r.population} / (1 + ${r.population} * ${r.errorMargin}^2)`,
        `n = ${r.population} / ${r.denominator}`,
        `n = ${r.rawSample} -> dibulatkan ke atas menjadi ${r.sampleSize}`,
      ].join("\n");

      latestSampleNarasi = `Berdasarkan populasi penelitian sebanyak ${r.population.toLocaleString("id-ID")} orang dan batas toleransi kesalahan (e) sebesar ${r.errorPct}%, penentuan ukuran sampel menggunakan rumus Slovin menghasilkan n = ${r.population.toLocaleString("id-ID")} / (1 + ${r.population.toLocaleString("id-ID")} x ${r.errorMargin}^2) = ${r.rawSample}, sehingga jumlah sampel minimal yang diambil dalam penelitian ini dibulatkan menjadi ${r.sampleSize} responden.`;
      el("out-sample-narasi").textContent = latestSampleNarasi;
    } else {
      const conf = el("lem-conf").value;
      const p = Number(el("lem-p").value) || 0.5;
      const d = Number(el("lem-d").value) || 0.1;
      const r = Calc.calculateLemeshow({ confidenceLevel: conf, proportion: p, errorMargin: d });

      el("out-sample-size").textContent = `${r.sampleSize.toLocaleString("id-ID")} responden`;
      el("out-sample-raw").textContent = `Hasil hitung presisi: ${r.rawSample.toLocaleString("id-ID")}`;
      el("out-sample-steps").textContent = [
        "n = (Z^2 * p * (1 - p)) / d^2",
        `n = (${r.zScore}^2 * ${r.proportion} * ${r.complement}) / ${r.errorMargin}^2`,
        `n = ${r.numerator} / ${r.denominator}`,
        `n = ${r.rawSample} -> dibulatkan ke atas menjadi ${r.sampleSize}`,
      ].join("\n");

      latestSampleNarasi = `Karena jumlah populasi dalam penelitian ini tidak diketahui secara pasti, penentuan ukuran sampel dilakukan menggunakan rumus Lemeshow pada tingkat kepercayaan ${r.confidenceLevel}% (Z = ${r.zScore}), estimasi proporsi p = ${r.proportion}, dan batas presisi d = ${r.errorPct}%. Hasil perhitungan memperoleh n = ${r.rawSample}, sehingga ukuran sampel minimal ditetapkan sebanyak ${r.sampleSize} responden.`;
      el("out-sample-narasi").textContent = latestSampleNarasi;
    }
  }

  function switchTab(tabName, updateHash) {
    if (!["audit", "usia", "sampel"].includes(tabName)) tabName = "audit";
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.tab === tabName;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll("[data-mbn-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mbnTab === tabName);
    });
    el("tab-audit").classList.toggle("active", tabName === "audit");
    el("tab-usia").classList.toggle("active", tabName === "usia");
    el("tab-sampel").classList.toggle("active", tabName === "sampel");
    if (updateHash) {
      try {
        history.replaceState(null, "", `#${tabName}`);
      } catch {
        // Ignore on restricted file:// origins
      }
    }
  }

  function switchSampleMode(mode) {
    currentSampleMode = mode;
    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });
    el("panel-slovin").classList.toggle("hidden", mode !== "slovin");
    el("panel-lemeshow").classList.toggle("hidden", mode !== "lemeshow");
    renderSampleCalculator();
  }

  function closeModal() {
    el("pro-modal").classList.add("hidden");
  }

  function openGuideModal() {
    el("guide-modal").classList.remove("hidden");
  }

  function closeGuideModal() {
    el("guide-modal").classList.add("hidden");
  }

  function initGuideStrip() {
    const body = el("guide-strip-body");
    const toggle = el("btn-toggle-guide-strip");
    if (!body || !toggle) return;

    const applyHidden = (hidden) => {
      body.classList.toggle("hidden", hidden);
      toggle.textContent = hidden ? "Tampilkan" : "Sembunyikan";
      toggle.setAttribute("aria-expanded", hidden ? "false" : "true");
    };

    try {
      applyHidden(localStorage.getItem(GUIDE_HIDDEN_KEY) === "1");
    } catch {
      applyHidden(false);
    }

    toggle.addEventListener("click", () => {
      const nextHidden = !body.classList.contains("hidden");
      applyHidden(nextHidden);
      try {
        localStorage.setItem(GUIDE_HIDDEN_KEY, nextHidden ? "1" : "0");
      } catch {
        // Ignore
      }
    });
  }

  async function pasteIntoField(targetId, label) {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      el(targetId).focus();
      showToast(`Klik kanan lalu Tempel (Ctrl+V) ke kotak ${label}`);
      return;
    }
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast("Clipboard masih kosong");
        return;
      }
      el(targetId).value = text;
      renderAudit();
      showToast(`${label} berhasil ditempel`);
    } catch {
      el(targetId).focus();
      showToast(`Tekan Ctrl+V untuk menempel ke ${label}`);
    }
  }

  function initDragDropTxt() {
    const dropZone = el("card-body-drop");
    if (!dropZone) return;
    ["dragenter", "dragover"].forEach((ev) => {
      dropZone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropZone.classList.add("drag-over");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      dropZone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropZone.classList.remove("drag-over");
      });
    });
    dropZone.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        el("in-body").value = String(reader.result || "");
        renderAudit();
        showToast(`File "${file.name}" berhasil dimuat`);
      };
      reader.readAsText(file);
    });
  }

  function init() {
    initTheme();
    initGuideStrip();
    initDragDropTxt();
    loadInitialText();

    const hashTab = window.location.hash.replace("#", "");
    if (["audit", "usia", "sampel"].includes(hashTab)) {
      switchTab(hashTab, false);
    }

    const tabBtns = [...document.querySelectorAll(".tab-btn")];
    tabBtns.forEach((b, idx) => {
      b.addEventListener("click", () => switchTab(b.dataset.tab, true));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          const next = tabBtns[(idx + 1) % tabBtns.length];
          next.focus();
          switchTab(next.dataset.tab, true);
        } else if (e.key === "ArrowLeft") {
          const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
          prev.focus();
          switchTab(prev.dataset.tab, true);
        }
      });
    });

    document.querySelectorAll("[data-mbn-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        switchTab(b.dataset.mbnTab, true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    document.querySelectorAll(".filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        currentFilter = b.dataset.filter;
        syncActiveFilterButtons();
        renderAudit();
      });
    });

    document.querySelectorAll("[data-kpi-filter]").forEach((card) => {
      card.addEventListener("click", () => {
        currentFilter = card.dataset.kpiFilter;
        syncActiveFilterButtons();
        renderAudit();
        el("audit-results-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    el("audit-search").addEventListener("input", (e) => {
      currentAuditSearch = e.target.value;
      renderAudit();
    });

    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.addEventListener("click", () => switchSampleMode(b.dataset.mode));
    });

    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        el("slovin-n").value = chip.dataset.n;
        renderSampleCalculator();
        showToast(`Populasi N disetel ke ${Number(chip.dataset.n).toLocaleString("id-ID")}`);
      });
    });

    ["in-body", "in-bib", "cfg-year", "cfg-max-age", "cfg-min-pct"].forEach((id) => {
      el(id).addEventListener("input", renderAudit);
    });

    el("btn-paste-body").addEventListener("click", () => pasteIntoField("in-body", "naskah"));
    el("btn-paste-bib").addEventListener("click", () => pasteIntoField("in-bib", "Daftar Pustaka"));

    el("btn-load-sample").addEventListener("click", () => {
      el("in-body").value = SAMPLE_BODY;
      el("in-bib").value = SAMPLE_BIB;
      renderAudit();
      showToast("Contoh naskah skripsi dimuat");
    });

    el("btn-clear-text").addEventListener("click", () => {
      el("in-body").value = "";
      el("in-bib").value = "";
      renderAudit();
      showToast("Kotak naskah dikosongkan");
    });

    el("input-txt-body").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        el("in-body").value = String(reader.result || "");
        renderAudit();
        showToast("File teks berhasil diimpor");
      };
      reader.readAsText(file);
    });

    el("btn-copy-audit").addEventListener("click", async () => {
      if (!latestAudit) return;
      const s = latestAudit.summary;
      const lines = [
        "Laporan Audit Skripsi (SitasiCek)",
        `Skor sinkronisasi: ${s.syncScore}%`,
        `Belum masuk Daftar Pustaka (${s.missingInBibCount}):`,
        ...latestAudit.missingInBib.map((c) => `- ${c.display}`),
        `Selisih tahun (${s.yearMismatchCount}):`,
        ...latestAudit.yearMismatches.map((m) => `- ${m.citation.display} vs Dapus (${m.bib.yearLabel})`),
        `Tidak dikutip di teks (${s.uncitedInBibCount}):`,
        ...latestAudit.uncitedInBib.map((b) => `- ${b.authorHeader} (${b.yearLabel})`),
      ];
      try {
        await navigator.clipboard.writeText(lines.join("\n"));
        showToast("Daftar revisi berhasil disalin");
      } catch {
        showToast("Gagal menyalin otomatis");
      }
    });

    el("btn-apply-sorted-bib").addEventListener("click", () => {
      if (!latestAudit || !latestAudit.sortedBibText) return;
      el("in-bib").value = latestAudit.sortedBibText;
      renderAudit();
      showToast("Daftar Pustaka diurutkan A sampai Z");
    });

    el("btn-copy-sorted-bib").addEventListener("click", async () => {
      if (!latestAudit || !latestAudit.sortedBibText) return;
      try {
        await navigator.clipboard.writeText(latestAudit.sortedBibText);
        showToast("Daftar Pustaka terurut disalin");
      } catch {
        showToast("Gagal menyalin otomatis");
      }
    });

    ["slovin-n", "slovin-e", "lem-conf", "lem-p", "lem-d"].forEach((id) => {
      el(id).addEventListener("input", renderSampleCalculator);
    });

    el("btn-copy-sample").addEventListener("click", async () => {
      if (!latestSampleNarasi) return;
      try {
        await navigator.clipboard.writeText(latestSampleNarasi);
        showToast("Paragraf Bab 3 disalin ke clipboard");
      } catch {
        showToast("Gagal menyalin otomatis");
      }
    });

    el("btn-beli-kit").addEventListener("click", () => {
      if (!SITASICEK_CONFIG.lynkUrl || SITASICEK_CONFIG.lynkUrl.includes("YOUR_USERNAME")) {
        el("pro-modal").classList.remove("hidden");
        return;
      }
      window.open(SITASICEK_CONFIG.lynkUrl, "_blank", "noopener,noreferrer");
    });

    el("btn-close-modal").addEventListener("click", closeModal);
    el("btn-modal-ok").addEventListener("click", closeModal);
    el("pro-modal").addEventListener("click", (e) => {
      if (e.target === el("pro-modal")) closeModal();
    });

    el("btn-open-guide").addEventListener("click", openGuideModal);
    el("btn-strip-guide-modal").addEventListener("click", openGuideModal);
    el("mbn-btn-guide").addEventListener("click", openGuideModal);
    el("btn-close-guide").addEventListener("click", closeGuideModal);
    el("btn-guide-ok").addEventListener("click", closeGuideModal);
    el("guide-modal").addEventListener("click", (e) => {
      if (e.target === el("guide-modal")) closeGuideModal();
    });
    el("btn-guide-try-sample").addEventListener("click", () => {
      el("in-body").value = SAMPLE_BODY;
      el("in-bib").value = SAMPLE_BIB;
      renderAudit();
      closeGuideModal();
      switchTab("audit", true);
      el("audit-results-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast("Contoh naskah dimuat untuk dicoba");
    });

    document.querySelectorAll(".guide-tab-btn").forEach((gbtn) => {
      gbtn.addEventListener("click", () => {
        const target = gbtn.dataset.gtab;
        document.querySelectorAll(".guide-tab-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.gtab === target);
        });
        document.querySelectorAll(".guide-pane").forEach((p) => {
          p.classList.toggle("active", p.id === target);
        });
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeGuideModal();
      }
    });

    syncActiveFilterButtons();
    renderAudit();
    renderSampleCalculator();
  }

  init();
})();
