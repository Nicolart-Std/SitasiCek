(function () {
  "use strict";

  const SITASICEK_CONFIG = {
    lynkUrl: "https://lynk.id/nicolartstd/05lgkn6mrxzj/checkout",
  };

  const DRAFT_KEY = "sitasicek_draft_v1";
  const THEME_KEY = "sitasicek_theme_v1";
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

  const PROMPT_TEMPLATES = {
    "ganti-jurnal": {
      label: "Tulis sumber lama atau topik yang ingin diganti",
      placeholder: "Contoh: Siregar (2019) tentang manajemen ritel tradisional, mau cari jurnal pengganti 2022-2026",
      build: (val) => {
        const topic = val || "[tulis topik atau sumber lama di sini]";
        return [
          `Tolong bantu saya mencari referensi jurnal pengganti yang lebih baru (terbitan 5 tahun terakhir) untuk topik berikut: "${topic}".`,
          "",
          "Berikan saya:",
          "1. 5 kata kunci pencarian Bahasa Indonesia dan Bahasa Inggris yang tepat untuk Google Scholar atau SINTA.",
          "2. Contoh sudut pandang temuan riset terbaru yang relevan untuk Bab 2 skripsi.",
          "3. Kalimat transisi yang sopan dan ilmiah untuk mengaitkan temuan baru ke paragraf skripsi saya.",
          "Jangan mengarang nama penulis atau DOI palsu, cukup beri kata kunci pencarian dan arahan akademis.",
        ].join("\n");
      },
    },
    "rapikan-bahasa": {
      label: "Tempel catatan atau draf kalimatmu yang masih berantakan",
      placeholder: "Contoh: Banyak mahasiswa sekarang pakai paylater karena gampang diakses terus kadang lupa bayar tagihan...",
      build: (val) => {
        const text = val || "[tempel catatan atau paragraf kasarmu di sini]";
        return [
          `Tolong rapikan paragraf berikut menjadi bahasa skripsi Indonesia yang formal, objektif, dan mudah dipahami:`,
          "",
          `"${text}"`,
          "",
          "Aturan penulisan:",
          "- Gunakan bahasa Indonesia akademis yang baku tetapi tidak berbelit-belit.",
          "- Hindari kata ganti orang pertama (saya/aku/penulis berlebihan).",
          "- Buatkan 2 pilihan versi paragraf yang siap ditempel ke Word.",
        ].join("\n");
      },
    },
    "format-daftar": {
      label: "Tempel judul artikel, nama penulis, atau link sumber yang masih acak",
      placeholder: "Contoh: Pengaruh QRIS pada UMKM oleh Nugroho tahun 2024 jurnal ekonomi volume 5 halaman 12-20",
      build: (val) => {
        const ref = val || "[tempel info buku / artikel / judul jurnal di sini]";
        return [
          `Tolong rapikan informasi referensi berikut menjadi format Daftar Pustaka gaya APA edisi 7 yang rapi:`,
          "",
          `"${ref}"`,
          "",
          "Sertakan juga:",
          "1. Cara penulisan sumbernya di dalam kalimat (di awal kalimat dan di akhir kalimat).",
          "2. Tunjukkan bagian mana yang masih kurang jika ada data tahun, penerbit, atau halaman yang belum lengkap.",
        ].join("\n");
      },
    },
    "ringkas-jurnal": {
      label: "Tempel abstrak atau bagian penting jurnal yang ingin diringkas",
      placeholder: "Contoh: Tempel paragraf abstrak atau hasil penelitian dari PDF jurnal di sini...",
      build: (val) => {
        const abs = val || "[tempel teks atau abstrak jurnal di sini]";
        return [
          `Tolong jelaskan inti dari jurnal berikut dengan bahasa yang sederhana agar saya paham sebelum memasukkannya ke Bab 2:`,
          "",
          `"${abs}"`,
          "",
          "Jelaskan dalam 4 poin singkat:",
          "1. Masalah apa yang diteliti.",
          "2. Metode dan jumlah sampelnya.",
          "3. Hasil utamanya apa.",
          "4. Contoh 1 kalimat akademis untuk mengutip jurnal ini di Bab 2.",
        ].join("\n");
      },
    },
    "latihan-sidang": {
      label: "Tulis judul skripsimu dan metode yang dipakai",
      placeholder: "Contoh: Pengaruh Kemudahan QRIS terhadap Minat Beli Mahasiswa, metode kuantitatif kuesioner Slovin",
      build: (val) => {
        const title = val || "[tulis judul skripsi dan metode penelitianmu di sini]";
        return [
          `Saya akan menghadapi sidang skripsi dengan judul dan metode berikut: "${title}".`,
          "",
          "Tolong buatkan simulasi tanya jawab dengan dosen penguji:",
          "1. 7 pertanyaan kritis yang paling sering ditanyakan penguji (termasuk soal pemilihan judul, alasan memilih metode, dan batas sampel).",
          "2. Kerangka jawaban yang tenang, jujur, dan masuk akal untuk masing-masing pertanyaan.",
        ].join("\n");
      },
    },
    "kerangka-bab1": {
      label: "Tulis topik dan masalah utama yang ingin kamu teliti",
      placeholder: "Contoh: Banyak toko kelontong belum mencatat keuangan harian padahal transaksinya ramai",
      build: (val) => {
        const issue = val || "[tulis topik atau masalah penelitianmu di sini]";
        return [
          `Bantu saya menyusun kerangka paragraf Bab 1 Latar Belakang Masalah untuk topik skripsi: "${issue}".`,
          "",
          "Susun alurnya secara bertahap dari:",
          "1. Kondisi ideal atau perkembangan terbaru di bidang ini.",
          "2. Masalah nyata di lapangan yang terjadi sekarang.",
          "3. Kesenjangan penelitian (mengapa topik ini penting diteliti).",
          "4. Penegasan singkat menuju rumusan masalah dan tujuan penelitian.",
        ].join("\n");
      },
    },
  };

  let currentFilter = "all";
  let currentAuditSearch = "";
  let currentSampleMode = "slovin";
  let currentPromptId = "ganti-jurnal";
  let latestAudit = null;
  let latestSampleNarasi = "";
  let toastTimer = null;
  let lenisInstance = null;

  function scrollToTarget(elOrSelector) {
    const node = typeof elOrSelector === "string" ? document.querySelector(elOrSelector) : elOrSelector;
    if (!node) return;
    if (lenisInstance) {
      lenisInstance.scrollTo(node, { offset: -12 });
    } else {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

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

  async function copyPlainText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(okMsg);
      } catch {
        showToast("Gagal menyalin otomatis, coba blok teks lalu Ctrl+C");
      }
      document.body.removeChild(ta);
    }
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
    if (lbl) lbl.textContent = isDark ? "Terang" : "Gelap";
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
      showToast(next === "dark" ? "Tampilan gelap aktif" : "Tampilan terang aktif");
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
      // Ignore malformed draft
    }
    el("in-body").value = "";
    el("in-bib").value = "";
  }

  function buildAuditRows(audit) {
    const rows = [];

    audit.missingInBib.forEach((c) => {
      rows.push({
        type: "missing",
        isIssue: true,
        badgeClass: "bahaya",
        statusText: "Belum di daftar pustaka",
        label: c.display,
        year: c.yearLabel,
        action: `Ditulis ${c.count}x di naskah. Tambahkan sumber lengkapnya ke daftar pustaka.`,
        copyText: `${c.display}: Belum ada di daftar pustaka (ditulis ${c.count}x)`,
        promptText: [
          `Di skripsi saya tertulis sumber "${c.display}", tetapi saya lupa rincian lengkapnya untuk Daftar Pustaka.`,
          "Tolong bantu jelaskan:",
          "1. Cara mencari referensi lengkap artikel/buku ini yang benar (jangan mengarang link atau DOI palsu).",
          "2. Contoh format APA edisi 7 yang rapi setelah saya menemukan judul dan nama penerbit aslinya.",
        ].join("\n"),
      });
    });

    audit.yearMismatches.forEach((m) => {
      rows.push({
        type: "mismatch",
        isIssue: true,
        badgeClass: "warn",
        statusText: "Beda tahun",
        label: `${m.citation.display} vs ${m.bib.authorHeader} (${m.bib.yearLabel})`,
        year: `${m.citation.yearLabel} / ${m.bib.yearLabel}`,
        action: "Samakan tahun terbit antara tulisan dan daftar pustaka.",
        copyText: `${m.citation.display}: Beda tahun dengan daftar pustaka (${m.bib.yearLabel})`,
        promptText: [
          `Di naskah tertulis "${m.citation.display}", tetapi di daftar pustaka tercatat "${m.bib.raw}".`,
          "Bantu saya mengecek mana yang perlu disesuaikan serta jelaskan cara penulisan APA yang konsisten agar tahunnya sama.",
        ].join("\n"),
      });
    });

    audit.uncitedInBib.forEach((b) => {
      rows.push({
        type: "uncited",
        isIssue: true,
        badgeClass: "warn",
        statusText: "Tidak dipakai",
        label: b.raw,
        year: b.yearLabel,
        action: "Ada di daftar pustaka tetapi tidak dipakai di tulisan. Hapus atau masukkan ke paragraf.",
        copyText: `${b.authorHeader} (${b.yearLabel}): Ada di daftar pustaka tetapi belum dipakai di tulisan`,
        promptText: [
          `Saya punya sumber ini di daftar pustaka: "${b.raw}".`,
          "Berikan 2 contoh kalimat akademis Bahasa Indonesia yang alami jika saya ingin memakai sumber ini di Bab 2 skripsi, atau beri saran apakah sebaiknya dihapus saja jika tidak relevan.",
        ].join("\n"),
      });
    });

    audit.matchedCitations.forEach((m) => {
      rows.push({
        type: "matched",
        isIssue: false,
        badgeClass: "aman",
        statusText: "Cocok",
        label: m.citation.display,
        year: m.citation.yearLabel,
        action: `Cocok dengan: ${m.bib.authorHeader} (${m.bib.yearLabel}).`,
        copyText: `${m.citation.display}: Sudah cocok`,
        promptText: "",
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
    el("word-count-body").textContent = `${words.toLocaleString("id-ID")} kata`;
    el("word-count-bib").textContent = `${bibLines.toLocaleString("id-ID")} baris`;
  }

  function renderAudit() {
    const bodyText = el("in-body").value;
    const bibText = el("in-bib").value;
    const hasContent = Boolean(bodyText.trim() || bibText.trim());
    const referenceYear = Number(el("cfg-year").value) || 2026;
    const maxAgeYears = Number(el("cfg-max-age").value) || 5;
    const minRecentPct = Number(el("cfg-min-pct").value) || 80;

    saveDraft();
    updateWordCounters(bodyText, bibText);

    el("audit-empty-state").classList.toggle("hidden", hasContent);
    el("audit-results-surface").classList.toggle("hidden", !hasContent);
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();

    const audit = Calc.auditThesis({
      bodyText,
      bibText,
      referenceYear,
      maxAgeYears,
      minRecentPct,
    });
    latestAudit = audit;
    const s = audit.summary;

    el("count-citations").textContent = `${s.totalCitationsInText} sumber`;
    el("count-bib").textContent = `${s.totalBibEntries} daftar`;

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
      badge.classList.toggle("hidden", !hasContent || issueTotal === 0);
    }

    const syncTag = el("out-sync-tag");
    if (!hasContent) {
      syncTag.className = "status-tag warn";
      syncTag.textContent = "Menunggu teks";
    } else if (issueTotal === 0) {
      syncTag.className = "status-tag aman";
      syncTag.textContent = "Cocok semua";
    } else if (s.missingInBibCount > 0) {
      syncTag.className = "status-tag bahaya";
      syncTag.textContent = `${issueTotal} perlu dicek`;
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
      tbody.innerHTML = `<tr class="empty-table-row"><td colspan="5">Tidak ada data yang cocok dengan pilihan atau pencarian ini.</td></tr>`;
    } else {
      tbody.innerHTML = filtered
        .map((r, i) => {
          const promptBtn = r.promptText
            ? `<button type="button" class="row-prompt-btn" data-prompt-idx="${i}">Prompt AI</button>`
            : "";
          return `<tr>
            <td data-label="Status"><span class="status-tag ${r.badgeClass}">${escapeHtml(r.statusText)}</span></td>
            <td data-label="Sumber" class="row-main-cell">${escapeHtml(r.label)}</td>
            <td data-label="Tahun" class="num">${escapeHtml(r.year)}</td>
            <td data-label="Saran">${escapeHtml(r.action)}</td>
            <td data-label="Aksi" class="row-actions-cell">
              <div class="row-actions">
                ${promptBtn}
                <button type="button" class="row-copy-btn" data-copy-idx="${i}">Salin</button>
              </div>
            </td>
          </tr>`;
        })
        .join("");

      tbody.querySelectorAll(".row-copy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.copyIdx)];
          if (!item) return;
          copyPlainText(item.copyText, "Catatan perbaikan disalin");
        });
      });

      tbody.querySelectorAll(".row-prompt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.promptIdx)];
          if (!item || !item.promptText) return;
          copyPlainText(item.promptText, "Prompt disalin, tinggal tempel ke ChatGPT atau Claude");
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
      ageTag.textContent = `Aman (target ${s.targetPct}%)`;
    } else {
      ageTag.className = "status-tag bahaya";
      ageTag.textContent = `Kurang dari ${s.targetPct}%`;
    }

    if (s.totalBibEntries === 0) {
      el("out-alpha-status").textContent = "Menunggu daftar";
      el("out-alpha-status").style.color = "var(--text-primary)";
      el("out-alpha-detail").textContent = "Tempel daftar pustaka dulu";
    } else if (s.alphabetOrderOk) {
      el("out-alpha-status").textContent = "Sudah urut A-Z";
      el("out-alpha-status").style.color = "var(--status-safe)";
      el("out-alpha-detail").textContent = "0 baris salah posisi";
    } else {
      el("out-alpha-status").textContent = "Belum urut A-Z";
      el("out-alpha-status").style.color = "var(--status-warn)";
      el("out-alpha-detail").textContent = `${s.alphabetIssueCount} baris belum urut abjad`;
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
      ageBody.innerHTML = `<tr class="empty-table-row"><td colspan="6">Tempel daftar pustaka di tab Cek sumber untuk melihat rincian usia dan urutan abjad.</td></tr>`;
      return;
    }

    ageBody.innerHTML = audit.enrichedBib
      .map((b, i) => {
        const ageText = b.ageYears !== null ? `${b.ageYears} thn` : "-";
        const citeLabel = b.isCited
          ? `<span class="status-tag aman">Dipakai</span>`
          : `<span class="status-tag warn">Tidak dipakai</span>`;

        const notes = [];
        if (b.ageStatus === "mutakhir") notes.push("Masih baru");
        else if (b.ageStatus === "lawas") notes.push("Lewat batas tahun");
        else notes.push("Tahun tidak terbaca");

        if (b.outOfOrder) notes.push("Urutan abjad tertukar");

        const noteClass =
          b.ageStatus === "lawas" || b.outOfOrder ? "warn" : b.ageStatus === "mutakhir" ? "aman" : "warn";

        const needPrompt = b.ageStatus === "lawas" || !b.isCited;
        const promptBtn = needPrompt
          ? `<button type="button" class="row-prompt-btn" data-age-prompt="${i}">Prompt AI</button>`
          : "";

        return `<tr>
          <td data-label="No" class="num">${b.index}</td>
          <td data-label="Sumber" class="row-main-cell">${escapeHtml(b.raw)}</td>
          <td data-label="Tahun" class="num">${escapeHtml(b.yearLabel)}</td>
          <td data-label="Usia" class="num">${ageText}</td>
          <td data-label="Pemakaian">${citeLabel}</td>
          <td data-label="Catatan" class="row-actions-cell">
            <div class="row-actions">
              <span class="status-tag ${noteClass}">${escapeHtml(notes.join(", "))}</span>
              ${promptBtn}
            </div>
          </td>
        </tr>`;
      })
      .join("");

    ageBody.querySelectorAll(".row-prompt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = audit.enrichedBib[Number(btn.dataset.agePrompt)];
        if (!b) return;
        const promptText =
          b.ageStatus === "lawas"
            ? [
                `Referensi saya berikut sudah melewati batas 5 tahun terakhir: "${b.raw}".`,
                "Tolong bantu saya mencari 5 kata kunci pencarian Bahasa Indonesia dan Bahasa Inggris di Google Scholar / SINTA untuk menemukan jurnal terbaru yang topiknya serupa.",
                "Jangan mengarang judul jurnal palsu.",
              ].join("\n")
            : [
                `Saya punya sumber berikut di daftar pustaka tetapi belum ditulis di naskah: "${b.raw}".`,
                "Buatkan 2 contoh kalimat ilmiah Bahasa Indonesia agar sumber ini bisa masuk alami di Bab 2 skripsi.",
              ].join("\n");
        copyPlainText(promptText, "Prompt disalin, tinggal tempel ke ChatGPT atau Claude");
      });
    });
  }

  function renderSampleCalculator() {
    if (currentSampleMode === "slovin") {
      const N = Number(el("slovin-n").value) || 1;
      const e = Number(el("slovin-e").value) || 0.05;
      const r = Calc.calculateSlovin({ population: N, errorMargin: e });

      el("out-sample-size").textContent = `${r.sampleSize.toLocaleString("id-ID")} responden`;
      el("out-sample-raw").textContent = `Hasil sebelum dibulatkan: ${r.rawSample.toLocaleString("id-ID")}`;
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
      el("out-sample-raw").textContent = `Hasil sebelum dibulatkan: ${r.rawSample.toLocaleString("id-ID")}`;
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

  function renderPromptPreview() {
    const tpl = PROMPT_TEMPLATES[currentPromptId] || PROMPT_TEMPLATES["ganti-jurnal"];
    const lbl = el("prompt-input-label");
    const inp = el("prompt-input");
    const out = el("prompt-preview");
    if (lbl) lbl.textContent = tpl.label;
    if (inp) inp.placeholder = tpl.placeholder;
    const val = inp ? inp.value.trim() : "";
    if (out) out.textContent = tpl.build(val);
  }

  function initPromptHelper() {
    document.querySelectorAll(".prompt-card").forEach((card) => {
      card.addEventListener("click", () => {
        currentPromptId = card.dataset.promptId;
        document.querySelectorAll(".prompt-card").forEach((c) => {
          c.classList.toggle("active", c.dataset.promptId === currentPromptId);
        });
        renderPromptPreview();
      });
    });

    const inp = el("prompt-input");
    if (inp) {
      inp.addEventListener("input", renderPromptPreview);
    }

    const copyBtn = el("btn-copy-prompt");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const text = el("prompt-preview")?.textContent || "";
        if (!text) return;
        copyPlainText(text, "Prompt disalin, tinggal tempel ke ChatGPT atau Claude");
      });
    }

    renderPromptPreview();
  }

  function switchTab(tabName, updateHash) {
    if (!["audit", "usia", "sampel", "prompt"].includes(tabName)) tabName = "audit";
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
    el("tab-prompt").classList.toggle("active", tabName === "prompt");

    const panelEl = el(`tab-${tabName}`);
    if (panelEl && window.Motion && window.Motion.animate) {
      const targets = panelEl.querySelectorAll(".field-card, .stat-cell, .calc-inputs, .calc-output, .prompt-card, .composition-block");
      if (targets.length > 0) {
        window.Motion.animate(
          targets,
          { opacity: [0.4, 1], y: [10, 0] },
          { duration: 0.28, delay: window.Motion.stagger(0.035), ease: [0.22, 1, 0.36, 1] }
        );
      }
    }
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }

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
    if (lenisInstance) lenisInstance.start();
  }

  function openGuideModal() {
    el("guide-modal").classList.remove("hidden");
    if (lenisInstance) lenisInstance.stop();
  }

  function closeGuideModal() {
    el("guide-modal").classList.add("hidden");
    if (lenisInstance) lenisInstance.start();
  }

  function initRulesDrawer() {
    const btn = el("btn-toggle-rules");
    const drawer = el("rules-drawer");
    if (!btn || !drawer) return;
    btn.addEventListener("click", () => {
      const isHidden = drawer.classList.toggle("hidden");
      btn.setAttribute("aria-expanded", isHidden ? "false" : "true");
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

  function loadSampleTexts() {
    el("in-body").value = SAMPLE_BODY;
    el("in-bib").value = SAMPLE_BIB;
    renderAudit();
    showToast("Contoh naskah dimuat");
  }

  function initTutorialAnimation() {
    const showcase = el("tutorial-showcase");
    const viewport = showcase ? showcase.querySelector(".tut-viewport") : null;
    const canvas = showcase ? showcase.querySelector(".tut-canvas") : null;
    const rippleEl = showcase ? showcase.querySelector(".tut-ripple") : null;
    const captionEl = el("tut-caption");
    const statePill = el("tut-play-state");
    const cursorEl = el("tut-cursor");
    const stepBtns = [...document.querySelectorAll(".tut-step-btn")];
    const panes = [...document.querySelectorAll(".tut-pane")];
    if (!showcase || !viewport || !canvas || stepBtns.length === 0 || panes.length === 0) return;

    const LOGICAL_WIDTH = 800;
    let currentScale = 1;

    function syncCanvasScale() {
      const w = viewport.clientWidth || LOGICAL_WIDTH;
      currentScale = w / LOGICAL_WIDTH;
      canvas.style.transform = `scale(${currentScale.toFixed(5)})`;
    }

    syncCanvasScale();
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(syncCanvasScale);
      ro.observe(viewport);
    }
    window.addEventListener("resize", syncCanvasScale, { passive: true });

    const captions = [
      "Langkah 1: tempel isi tulisan Bab 1-5 di kiri dan daftar pustaka di kanan.",
      "Langkah 2: sumber yang terlewat langsung ditandai, lalu daftar pustaka diurutkan A sampai Z.",
      "Langkah 3: klik Prompt AI pada sumber yang bermasalah, lalu salin perintah siap pakai ke ChatGPT.",
    ];

    let activeIdx = 0;
    let masterTl = null;
    let isVisible = true;
    let pausedByWorkspace = false;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function syncPlayStateUI() {
      const paused = prefersReduced || pausedByWorkspace || !isVisible;
      showcase.classList.toggle("is-paused", paused);
      if (statePill) {
        statePill.classList.toggle("is-paused", paused);
        statePill.textContent = pausedByWorkspace
          ? "Dijeda di menu utama"
          : prefersReduced
          ? "Mode tenang"
          : "Berjalan otomatis";
      }
    }

    function activateStepUI(idx) {
      activeIdx = idx;
      stepBtns.forEach((b, i) => {
        const active = i === idx;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      panes.forEach((p, i) => {
        p.classList.toggle("active", i === idx);
      });
      if (captionEl) captionEl.textContent = captions[idx] || "";
    }

    function getTargetCoords(targetKey, fallbackX, fallbackY) {
      const target = canvas.querySelector(`[data-tut-target="${targetKey}"]`);
      if (!target) return { x: fallbackX, y: fallbackY, el: null };
      const cRect = canvas.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const s = currentScale || 1;
      if (cRect.width > 0 && tRect.width > 0) {
        const cx = (tRect.left - cRect.left + tRect.width * 0.5) / s;
        const cy = (tRect.top - cRect.top + tRect.height * 0.54) / s;
        return { x: cx, y: cy, el: target };
      }
      return { x: fallbackX, y: fallbackY, el: target };
    }

    function addClickPulse(tl, coords, atTime) {
      if (!window.gsap) return;
      if (cursorEl) {
        tl.to(cursorEl, { scale: 0.88, duration: 0.09, ease: "power2.in" }, atTime);
        tl.to(cursorEl, { scale: 1, duration: 0.16, ease: "back.out(2)" }, atTime + 0.09);
      }
      if (coords.el) {
        tl.to(coords.el, { scale: 0.92, duration: 0.09, ease: "power2.in" }, atTime);
        tl.to(coords.el, { scale: 1, duration: 0.18, ease: "back.out(2)" }, atTime + 0.09);
      }
      if (rippleEl) {
        tl.set(rippleEl, { x: coords.x, y: coords.y, scale: 0.25, opacity: 0.9 }, atTime);
        tl.to(
          rippleEl,
          { scale: 1.55, opacity: 0, duration: 0.44, ease: "power2.out" },
          atTime + 0.02
        );
      }
    }

    function setStaticResolvedState(idx) {
      activateStepUI(idx);
      panes.forEach((p, i) => {
        p.style.opacity = i === idx ? "1" : "0";
        p.style.visibility = i === idx ? "visible" : "hidden";
      });
      if (cursorEl) cursorEl.style.opacity = "0";
      if (rippleEl) rippleEl.style.opacity = "0";
      const pane = panes[idx];
      if (!pane) return;
      if (idx === 0) {
        pane.querySelectorAll(".tc-placeholder").forEach((n) => (n.style.opacity = "0"));
        pane.querySelectorAll(".tc-line, .tc-card-foot").forEach((n) => {
          n.style.opacity = "1";
          n.style.transform = "none";
        });
      } else if (idx === 1) {
        const ring = pane.querySelector(".tc-ring-fill");
        if (ring) {
          ring.style.strokeDasharray = "106.81";
          ring.style.strokeDashoffset = "35.25";
        }
        const badge = pane.querySelector(".tc-done-badge");
        if (badge) badge.style.opacity = "1";
      } else if (idx === 2) {
        const txt = pane.querySelector(".tc-prompt-text");
        const toast = pane.querySelector(".tc-toast");
        if (txt) txt.style.opacity = "1";
        if (toast) toast.style.opacity = "1";
      }
    }

    function buildMasterTimeline() {
      if (prefersReduced || !window.gsap) {
        setStaticResolvedState(0);
        return;
      }

      const gsap = window.gsap;
      syncCanvasScale();

      const fills = stepBtns.map((b) => b.querySelector(".tut-step-fill"));
      const p0 = panes[0];
      const p1 = panes[1];
      const p2 = panes[2];

      const phA = p0.querySelector('[data-tut-ph="a"]');
      const phB = p0.querySelector('[data-tut-ph="b"]');
      const linesA = p0.querySelectorAll('[data-tut-lines="a"] .tc-line');
      const linesB = p0.querySelectorAll('[data-tut-lines="b"] .tc-line');
      const foots0 = p0.querySelectorAll(".tc-card-foot");
      const tA = getTargetCoords("paste-a", 342, 86);
      const tB = getTargetCoords("paste-b", 734, 86);

      const stats1 = p1.querySelectorAll(".tc-stat");
      const ring1 = p1.querySelector(".tc-ring-fill");
      const findings1 = p1.querySelectorAll(".tc-finding");
      const rowSiregar = p1.querySelector('[data-az="siregar"]');
      const rowSantoso = p1.querySelector('[data-az="santoso"]');
      const rowBi = p1.querySelector('[data-az="bi"]');
      const badge1 = p1.querySelector(".tc-done-badge");
      const tSort = getTargetCoords("sort", 718, 198);
      const stepH =
        rowSiregar && rowSantoso
          ? Math.max(36, rowSantoso.offsetTop - rowSiregar.offsetTop)
          : 48;
      const circ = 106.81;

      const promptBox = p2.querySelector(".tc-prompt-box");
      const promptText = p2.querySelector(".tc-prompt-text");
      const toast2 = p2.querySelector(".tc-toast");
      const tPrompt = getTargetCoords("prompt", 336, 134);
      const tCopy = getTargetCoords("copy", 718, 412);

      const tl = gsap.timeline({ repeat: -1 });
      masterTl = tl;

      // CHAPTER 0: TEMPEL (0.00s -> 5.00s)
      const T0 = 0;
      tl.addLabel("step0", T0);
      tl.call(() => activateStepUI(0), null, T0);
      tl.set(p0, { autoAlpha: 1 }, T0);
      tl.set([p1, p2], { autoAlpha: 0 }, T0);
      tl.set(fills, { width: "0%" }, T0);
      if (rippleEl) tl.set(rippleEl, { opacity: 0, scale: 0.25 }, T0);
      if (cursorEl) tl.set(cursorEl, { opacity: 1, scale: 1, x: 210, y: 215 }, T0);
      tl.set([phA, phB], { opacity: 1 }, T0);
      tl.set([linesA, linesB], { opacity: 0, y: 8 }, T0);
      tl.set(foots0, { opacity: 0, y: 4 }, T0);

      if (fills[0]) tl.to(fills[0], { width: "100%", duration: 5.0, ease: "none" }, T0);
      tl.to(cursorEl, { x: tA.x - 4, y: tA.y - 3, duration: 0.62, ease: "power2.inOut" }, T0 + 0.14);
      addClickPulse(tl, tA, T0 + 0.78);
      tl.to(phA, { opacity: 0, duration: 0.18, ease: "power1.out" }, T0 + 0.88);
      tl.to(linesA, { opacity: 1, y: 0, duration: 0.34, stagger: 0.11, ease: "power3.out" }, T0 + 0.94);
      if (foots0[0]) tl.to(foots0[0], { opacity: 1, y: 0, duration: 0.28 }, T0 + 1.24);

      tl.to(cursorEl, { x: tB.x - 4, y: tB.y - 3, duration: 0.68, ease: "power2.inOut" }, T0 + 1.72);
      addClickPulse(tl, tB, T0 + 2.42);
      tl.to(phB, { opacity: 0, duration: 0.18, ease: "power1.out" }, T0 + 2.52);
      tl.to(linesB, { opacity: 1, y: 0, duration: 0.34, stagger: 0.11, ease: "power3.out" }, T0 + 2.58);
      if (foots0[1]) tl.to(foots0[1], { opacity: 1, y: 0, duration: 0.28 }, T0 + 2.88);
      tl.to(cursorEl, { x: tB.x - 36, y: tB.y + 62, duration: 0.55, ease: "power2.out" }, T0 + 3.25);

      // CHAPTER 1: CEK & URUTKAN A-Z (5.00s -> 10.20s)
      const T1 = 5.0;
      tl.addLabel("step1", T1);
      tl.call(() => activateStepUI(1), null, T1);
      tl.set(p1, { autoAlpha: 1 }, T1);
      tl.set([p0, p2], { autoAlpha: 0 }, T1);
      tl.set(fills, { width: "0%" }, T1);
      if (cursorEl) tl.set(cursorEl, { x: 420, y: 275, scale: 1 }, T1);
      tl.set(stats1, { opacity: 0, y: 8 }, T1);
      if (ring1) tl.set(ring1, { strokeDasharray: circ, strokeDashoffset: circ }, T1);
      tl.set(findings1, { opacity: 0, x: -6 }, T1);
      tl.set([rowSiregar, rowSantoso, rowBi], { y: 0, scale: 1 }, T1);
      if (rowBi) {
        tl.set(rowBi, { backgroundColor: "#f7f9fc", borderColor: "rgba(23, 25, 28, 0.08)" }, T1);
      }
      if (badge1) tl.set(badge1, { opacity: 0, y: 6, scale: 0.96 }, T1);

      if (fills[1]) tl.to(fills[1], { width: "100%", duration: 5.2, ease: "none" }, T1);
      tl.to(stats1, { opacity: 1, y: 0, duration: 0.36, stagger: 0.08, ease: "power3.out" }, T1 + 0.08);
      if (ring1) {
        tl.to(ring1, { strokeDashoffset: circ * 0.33, duration: 0.75, ease: "power2.out" }, T1 + 0.16);
      }
      tl.to(findings1, { opacity: 1, x: 0, duration: 0.32, stagger: 0.09, ease: "power2.out" }, T1 + 0.34);

      tl.to(cursorEl, { x: tSort.x - 4, y: tSort.y - 3, duration: 0.66, ease: "power2.inOut" }, T1 + 1.12);
      addClickPulse(tl, tSort, T1 + 1.80);

      if (rowBi && rowSiregar && rowSantoso) {
        tl.to(rowBi, { y: -2 * stepH, duration: 0.58, ease: "power3.inOut" }, T1 + 1.94);
        tl.to(rowSiregar, { y: 2 * stepH, duration: 0.58, ease: "power3.inOut" }, T1 + 1.94);
        tl.to(
          rowSantoso,
          { scale: 1.015, duration: 0.28, yoyo: true, repeat: 1, ease: "sine.inOut" },
          T1 + 1.96
        );
        tl.to(
          rowBi,
          { backgroundColor: "#e8f5ef", borderColor: "rgba(15, 92, 67, 0.32)", duration: 0.25 },
          T1 + 2.46
        );
      }
      if (badge1) {
        tl.to(badge1, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.6)" }, T1 + 2.52);
      }
      tl.to(cursorEl, { x: tSort.x - 44, y: tSort.y + 72, duration: 0.55, ease: "power2.out" }, T1 + 2.75);

      // CHAPTER 2: MINTA BANTUAN AI (10.20s -> 15.40s)
      const T2 = 10.2;
      tl.addLabel("step2", T2);
      tl.call(() => activateStepUI(2), null, T2);
      tl.set(p2, { autoAlpha: 1 }, T2);
      tl.set([p0, p1], { autoAlpha: 0 }, T2);
      tl.set(fills, { width: "0%" }, T2);
      if (cursorEl) tl.set(cursorEl, { x: 195, y: 260, scale: 1 }, T2);
      if (promptText) tl.set(promptText, { opacity: 0, y: 8 }, T2);
      if (promptBox) {
        tl.set(promptBox, { backgroundColor: "#f8f9fc", borderColor: "rgba(23, 25, 28, 0.08)" }, T2);
      }
      if (toast2) tl.set(toast2, { opacity: 0, y: 12, scale: 0.96 }, T2);

      if (fills[2]) tl.to(fills[2], { width: "100%", duration: 5.2, ease: "none" }, T2);
      tl.to(cursorEl, { x: tPrompt.x - 4, y: tPrompt.y - 3, duration: 0.62, ease: "power2.inOut" }, T2 + 0.16);
      addClickPulse(tl, tPrompt, T2 + 0.80);
      if (promptBox) {
        tl.to(
          promptBox,
          { backgroundColor: "#fcfaff", borderColor: "rgba(81, 43, 120, 0.3)", duration: 0.25 },
          T2 + 0.92
        );
      }
      if (promptText) {
        tl.to(promptText, { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" }, T2 + 0.96);
      }

      tl.to(cursorEl, { x: tCopy.x - 4, y: tCopy.y - 3, duration: 0.72, ease: "power2.inOut" }, T2 + 1.88);
      addClickPulse(tl, tCopy, T2 + 2.62);
      if (toast2) {
        tl.to(toast2, { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "back.out(1.5)" }, T2 + 2.76);
      }
      tl.to(cursorEl, { x: tCopy.x - 118, y: tCopy.y - 46, duration: 0.52, ease: "power2.out" }, T2 + 3.05);
      tl.set({}, {}, 15.4);
    }

    function syncPlaybackState() {
      syncPlayStateUI();
      if (!masterTl) return;
      if (prefersReduced || pausedByWorkspace || !isVisible) {
        masterTl.pause();
      } else {
        masterTl.play();
      }
    }

    function setWorkspacePaused(paused) {
      if (pausedByWorkspace === paused) return;
      pausedByWorkspace = paused;
      syncPlaybackState();
    }

    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.tutStep) || 0;
        pausedByWorkspace = false;
        if (masterTl) {
          activateStepUI(idx);
          masterTl.play(`step${idx}`);
          syncPlayStateUI();
        } else {
          setStaticResolvedState(idx);
        }
      });
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          syncPlaybackState();
        },
        { threshold: 0.15 }
      );
      obs.observe(showcase);
    }

    const wsEl = el("workspace");
    if (wsEl && window.gsap && window.ScrollTrigger) {
      window.ScrollTrigger.create({
        trigger: wsEl,
        start: "top 45%",
        onEnter: () => {
          if (window.scrollY > 80) setWorkspacePaused(true);
        },
        onLeaveBack: () => setWorkspacePaused(false),
      });
    } else if (wsEl) {
      window.addEventListener(
        "scroll",
        () => {
          const rect = wsEl.getBoundingClientRect();
          setWorkspacePaused(window.scrollY > 80 && rect.top <= window.innerHeight * 0.45);
        },
        { passive: true }
      );
    }

    buildMasterTimeline();
    syncPlayStateUI();
  }

  function initLenisScroll() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !window.Lenis) return;

    lenisInstance = new window.Lenis({
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
    });

    if (window.gsap && window.ScrollTrigger) {
      lenisInstance.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          scrollToTarget(target);
        }
      });
    });
  }

  function splitElementWords(node) {
    const out = [];
    const childNodes = [...node.childNodes];
    childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            out.push(document.createTextNode(part));
          } else {
            const mask = document.createElement("span");
            mask.className = "word-mask";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.textContent = part;
            mask.appendChild(inner);
            out.push(mask);
          }
        });
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const clone = child.cloneNode(false);
        splitElementWords(child).forEach((sub) => clone.appendChild(sub));
        out.push(clone);
      }
    });
    return out;
  }

  function initWordReveal() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !window.gsap) return;
    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    document.querySelectorAll("[data-word-reveal]").forEach((heading) => {
      const fragments = splitElementWords(heading);
      heading.innerHTML = "";
      fragments.forEach((f) => heading.appendChild(f));

      const words = heading.querySelectorAll(".word-inner");
      if (words.length === 0) return;

      const isHero = Boolean(heading.closest(".hero-editorial"));
      if (isHero || !window.ScrollTrigger) {
        gsap.fromTo(
          words,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.65, stagger: 0.045, ease: "power3.out", delay: 0.08 }
        );
      } else {
        gsap.fromTo(
          words,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.045,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 98%",
              once: true,
            },
          }
        );
      }
    });
  }

  function initMotionCards() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !window.Motion) return;
    const { animate, inView, hover, stagger } = window.Motion;

    const entranceGroups = [
      { container: ".tut-steps-bar", items: ".tut-step-btn" },
      { container: ".editor-grid", items: ".field-card" },
      { container: ".pro-spotlight-band", items: ".kit-list > div, .band-action" },
      { container: ".faq-list", items: ".faq-item" },
      { container: ".prompt-grid", items: ".prompt-card" },
    ];

    entranceGroups.forEach(({ container, items }) => {
      const containerEl = document.querySelector(container);
      if (!containerEl) return;
      inView(
        containerEl,
        () => {
          const cards = containerEl.querySelectorAll(items);
          if (cards.length > 0) {
            animate(
              cards,
              { opacity: [0.82, 1], y: [12, 0] },
              { duration: 0.32, delay: stagger(0.035), ease: [0.22, 1, 0.36, 1] }
            );
          }
        },
        { amount: "some" }
      );
    });

    const hoverSelectors = [
      ".tut-step-btn",
      ".field-card",
      ".stat-cell.interactive",
      ".prompt-card",
      ".kit-list > div",
      ".faq-item",
      ".band-action",
    ].join(", ");

    hover(hoverSelectors, (element) => {
      animate(element, { y: -4 }, { duration: 0.2, ease: [0.22, 1, 0.36, 1] });
      return () => {
        animate(element, { y: 0 }, { duration: 0.22, ease: [0.22, 1, 0.36, 1] });
      };
    });
  }

  function initLiquidGlassNav() {
    const header = document.querySelector(".site-header");
    const inner = document.querySelector(".header-inner");
    const glint = document.querySelector(".glass-glint");
    if (!header || !inner) return;

    const syncScrollState = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 20);
    };
    window.addEventListener("scroll", syncScrollState, { passive: true });
    if (lenisInstance) {
      lenisInstance.on("scroll", syncScrollState);
    }
    syncScrollState();

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (glint && !prefersReduced) {
      inner.addEventListener("pointermove", (e) => {
        const rect = inner.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        glint.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        glint.style.opacity = "1";
      });
      inner.addEventListener("pointerleave", () => {
        glint.style.opacity = "0";
      });
    }
  }

  function init() {
    initTheme();
    initRulesDrawer();
    initDragDropTxt();
    initPromptHelper();
    initLenisScroll();
    initLiquidGlassNav();
    initWordReveal();
    initMotionCards();
    initTutorialAnimation();
    loadInitialText();

    const hashTab = window.location.hash.replace("#", "");
    if (["audit", "usia", "sampel", "prompt"].includes(hashTab)) {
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
        showToast(`Jumlah orang diatur ke ${Number(chip.dataset.n).toLocaleString("id-ID")}`);
      });
    });

    ["in-body", "in-bib", "cfg-year", "cfg-max-age", "cfg-min-pct"].forEach((id) => {
      el(id).addEventListener("input", renderAudit);
    });

    el("btn-paste-body").addEventListener("click", () => pasteIntoField("in-body", "tulisan"));
    el("btn-paste-bib").addEventListener("click", () => pasteIntoField("in-bib", "daftar pustaka"));

    el("btn-load-sample").addEventListener("click", loadSampleTexts);
    el("btn-empty-load-sample").addEventListener("click", loadSampleTexts);
    el("btn-hero-try-sample").addEventListener("click", () => {
      loadSampleTexts();
      switchTab("audit", true);
      scrollToTarget("#workspace");
    });

    el("btn-clear-text").addEventListener("click", () => {
      el("in-body").value = "";
      el("in-bib").value = "";
      renderAudit();
      showToast("Kotak teks dikosongkan");
    });

    el("input-txt-body").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        el("in-body").value = String(reader.result || "");
        renderAudit();
        showToast("File teks berhasil diunggah");
      };
      reader.readAsText(file);
    });

    el("btn-copy-audit").addEventListener("click", () => {
      if (!latestAudit) return;
      const s = latestAudit.summary;
      const lines = [
        "Laporan Pengecekan Sumber (SitasiCek)",
        `Tingkat kecocokan: ${s.syncScore}%`,
        `Lupa masuk daftar pustaka (${s.missingInBibCount}):`,
        ...latestAudit.missingInBib.map((c) => `- ${c.display}`),
        `Beda tahun (${s.yearMismatchCount}):`,
        ...latestAudit.yearMismatches.map((m) => `- ${m.citation.display} vs daftar pustaka (${m.bib.yearLabel})`),
        `Tidak dipakai di tulisan (${s.uncitedInBibCount}):`,
        ...latestAudit.uncitedInBib.map((b) => `- ${b.authorHeader} (${b.yearLabel})`),
      ];
      copyPlainText(lines.join("\n"), "Daftar perbaikan berhasil disalin");
    });

    el("btn-apply-sorted-bib").addEventListener("click", () => {
      if (!latestAudit || !latestAudit.sortedBibText) return;
      el("in-bib").value = latestAudit.sortedBibText;
      renderAudit();
      showToast("Daftar pustaka diurutkan A sampai Z");
    });

    el("btn-copy-sorted-bib").addEventListener("click", () => {
      if (!latestAudit || !latestAudit.sortedBibText) return;
      copyPlainText(latestAudit.sortedBibText, "Daftar pustaka terurut disalin");
    });

    ["slovin-n", "slovin-e", "lem-conf", "lem-p", "lem-d"].forEach((id) => {
      el(id).addEventListener("input", renderSampleCalculator);
    });

    el("btn-copy-sample").addEventListener("click", () => {
      if (!latestSampleNarasi) return;
      copyPlainText(latestSampleNarasi, "Paragraf Bab 3 disalin ke clipboard");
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
    el("btn-close-guide").addEventListener("click", closeGuideModal);
    el("btn-guide-ok").addEventListener("click", closeGuideModal);
    el("guide-modal").addEventListener("click", (e) => {
      if (e.target === el("guide-modal")) closeGuideModal();
    });
    el("btn-guide-try-sample").addEventListener("click", () => {
      loadSampleTexts();
      closeGuideModal();
      switchTab("audit", true);
      el("audit-results-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
