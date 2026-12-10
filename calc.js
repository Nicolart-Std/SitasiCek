(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.SitasiCekCalc = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const NON_AUTHOR_WORDS = new Set([
    "tahun",
    "periode",
    "tabel",
    "gambar",
    "lampiran",
    "bab",
    "pasal",
    "ayat",
    "nomor",
    "no",
    "undang",
    "peraturan",
    "data",
    "survei",
    "survey",
    "laporan",
    "semester",
    "triwulan",
    "kuartal",
    "bulan",
    "januari",
    "februari",
    "maret",
    "april",
    "mei",
    "juni",
    "juli",
    "agustus",
    "september",
    "oktober",
    "november",
    "desember",
    "halaman",
    "hlm",
    "hal",
    "edisi",
    "volume",
    "vol",
    "angka",
    "poin",
    "versi",
  ]);

  const CONNECTOR_WORDS = new Set([
    "dan",
    "and",
    "et",
    "al",
    "dkk",
    "cs",
    "dalam",
    "in",
    "menurut",
    "oleh",
    "pada",
    "dari",
    "sebagaimana",
    "dikutip",
  ]);

  function cleanAuthorKey(raw) {
    return String(raw || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s'-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function extractAuthorCandidates(authorSegment) {
    let seg = String(authorSegment || "").trim();
    // If secondary citation ("Kotler, 2018 dalam Santoso" or "dalam Santoso"), keep primary source after "dalam" / "cited in"
    const dalamParts = seg.split(/\b(?:dalam|cited\s+in|as\s+cited\s+in)\b/i);
    if (dalamParts.length > 1) {
      seg = dalamParts[dalamParts.length - 1].trim();
    }

    // Strip leading Indonesian introducer words if present
    seg = seg
      .replace(
        /^(?:menurut|berdasarkan|sejalan\s+dengan|studi|penelitian|pendapat|hasil\s+riset|oleh|dari)\s+/i,
        ""
      )
      .trim();

    // Remove "et al.", "dkk.", "cs."
    seg = seg.replace(/\b(?:et\s+al\.?|dkk\.?|cs\.?)\b/gi, " ").trim();

    // Split multiple authors (& / dan / and / comma) to isolate the first author phrase
    const firstAuthorPhrase = seg.split(/\s*(?:&|\bdan\b|\band\b)\s*/i)[0].trim();

    // If comma-separated like "Santoso, Wijaya" vs "Kemenkes RI", take segment before first comma unless short
    const commaParts = firstAuthorPhrase
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const primaryPhrase = commaParts[0] || firstAuthorPhrase;

    const tokens = cleanAuthorKey(primaryPhrase)
      .split(" ")
      .filter((t) => t.length >= 2 && !CONNECTOR_WORDS.has(t));

    if (tokens.length === 0) return [];

    // Check stopword guard
    if (tokens.length === 1 && NON_AUTHOR_WORDS.has(tokens[0])) {
      return [];
    }
    if (NON_AUTHOR_WORDS.has(tokens[tokens.length - 1]) && tokens.length === 1) {
      return [];
    }

    // Candidate keys:
    // 1. Full joined phrase (for institutions like "bank indonesia", "kemenkes ri", "world bank", "bps")
    // 2. Last token (Western/APA surname when written "Budi Santoso")
    // 3. First token (when written "Santoso" or Indonesian single/first name)
    const keys = [];
    const full = tokens.join(" ");
    const last = tokens[tokens.length - 1];
    const first = tokens[0];

    if (!NON_AUTHOR_WORDS.has(last)) keys.push(last);
    if (first !== last && !NON_AUTHOR_WORDS.has(first)) keys.push(first);
    if (tokens.length > 1) keys.push(full);

    return Array.from(new Set(keys));
  }

  function extractInTextCitations(bodyText = "") {
    const text = String(bodyText || "");
    const found = new Map();

    function recordCitation(rawLabel, authorPart, yearStr, yearSuffix = "") {
      const year = Number(yearStr);
      if (!Number.isFinite(year) || year < 1900 || year > 2100) return;
      const keys = extractAuthorCandidates(authorPart);
      if (keys.length === 0) return;

      const normYear = `${year}${yearSuffix.toLowerCase()}`;
      const dedupeId = `${keys[0]}|${normYear}`;
      if (!found.has(dedupeId)) {
        found.set(dedupeId, {
          id: dedupeId,
          display: `${authorPart.trim().replace(/\s+/g, " ")} (${normYear})`,
          raw: rawLabel.trim(),
          keys,
          year,
          yearLabel: normYear,
          count: 1,
        });
      } else {
        found.get(dedupeId).count += 1;
      }
    }

    // 1. Parenthetical citations: e.g. (Santoso, 2022), (Pratama dkk., 2023; BPS, 2024: 15), (Kotler, 2018 dalam Santoso, 2022)
    const parenRegex = /\(([^()]{3,180})\)/g;
    let pMatch;
    while ((pMatch = parenRegex.exec(text)) !== null) {
      const inside = pMatch[1];
      if (!/\b(19\d{2}|20\d{2})[a-z]?\b/.test(inside)) continue;

      const clauses = inside.split(";");
      for (const clause of clauses) {
        let targetClause = clause.trim();
        // Handle "Kotler, 2018 dalam Santoso, 2022" -> check primary read source after "dalam"
        const dalamSplit = targetClause.split(/\b(?:dalam|as\s+cited\s+in|cited\s+in)\b/i);
        if (dalamSplit.length > 1) {
          targetClause = dalamSplit[dalamSplit.length - 1].trim();
        }

        const m = targetClause.match(
          /^([A-Z][A-Za-z0-9.'’&\s,-]{1,80}?)\s*,?\s*(19\d{2}|20\d{2})([a-z])?(?:\s*[:.,]\s*(?:hlm\.?\s*|hal\.?\s*|p\.?\s*|pp\.?\s*)?[\d–-]+)?$/
        );
        if (m) {
          const authorPart = m[1].replace(/,\s*$/, "").trim();
          recordCitation(`(${targetClause})`, authorPart, m[2], m[3] || "");
        }
      }
    }

    // 2. Narrative citations: e.g. Santoso (2022), Santoso dan Wijaya (2021: 12), Pratama dkk. (2023), BPS (2024)
    const narrativeRegex =
      /\b([A-Z][A-Za-z.'’-]+(?:\s+(?:&|dan|and)\s+[A-Z][A-Za-z.'’-]+|\s+[A-Z][A-Za-z.'’-]+){0,3}(?:\s*(?:,\s*)?(?:dkk\.?|et\s+al\.?))?)\s*\(\s*(19\d{2}|20\d{2})([a-z])?(?:\s*[:.,]\s*(?:hlm\.?\s*|hal\.?\s*|p\.?\s*|pp\.?\s*)?[\d–-]+)?\s*\)/g;
    let nMatch;
    while ((nMatch = narrativeRegex.exec(text)) !== null) {
      const authorPart = nMatch[1].trim();
      const firstWord = cleanAuthorKey(authorPart.split(/\s+/)[0]);
      if (NON_AUTHOR_WORDS.has(firstWord) && authorPart.split(/\s+/).length === 1) {
        continue;
      }
      recordCitation(nMatch[0], authorPart, nMatch[2], nMatch[3] || "");
    }

    return Array.from(found.values());
  }

  function parseBibliography(bibText = "") {
    const rawLines = String(bibText || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length >= 8 && !/^(?:daftar\s+pustaka|referensi|references|bibliography)$/i.test(l));

    const entries = [];
    rawLines.forEach((line, index) => {
      // Strip leading numbering or bullet like "1. " or "[1] " or "- "
      const cleaned = line.replace(/^(?:\[\d+\]|\d+\.|[-•*])\s+/, "").trim();

      // Extract year: prefer (2022) or (2022a), fallback to . 2022. or , 2022.
      let year = null;
      let yearSuffix = "";
      const parenYear = cleaned.match(/\(\s*(19\d{2}|20\d{2})([a-z])?(?:\s*,[^)]*)?\)/i);
      if (parenYear) {
        year = Number(parenYear[1]);
        yearSuffix = (parenYear[2] || "").toLowerCase();
      } else {
        const plainYear = cleaned.match(/(?:[.,\s])(19\d{2}|20\d{2})([a-z])?(?=[.,\s);]|$)/);
        if (plainYear) {
          year = Number(plainYear[1]);
          yearSuffix = (plainYear[2] || "").toLowerCase();
        }
      }

      // Extract author segment (text before year or before first period)
      let authorHeader = cleaned;
      if (parenYear && parenYear.index > 1) {
        authorHeader = cleaned.slice(0, parenYear.index).trim();
      } else {
        const dotIdx = cleaned.indexOf(".");
        if (dotIdx > 1) {
          authorHeader = cleaned.slice(0, dotIdx).trim();
        }
      }
      authorHeader = authorHeader.replace(/[.,:\s]+$/, "").trim();

      // Primary surname / org is before the first comma, plus full header tokens for matching
      const beforeComma = authorHeader.split(",")[0].trim();
      const primaryKey = cleanAuthorKey(beforeComma);
      const primaryTokens = primaryKey.split(" ").filter((t) => t.length >= 2);
      const allHeaderTokens = cleanAuthorKey(authorHeader)
        .split(" ")
        .filter((t) => t.length >= 2 && !CONNECTOR_WORDS.has(t));

      const matchKeys = new Set();
      if (primaryKey) matchKeys.add(primaryKey);
      primaryTokens.forEach((t) => matchKeys.add(t));
      if (allHeaderTokens.length > 0) matchKeys.add(allHeaderTokens[0]);

      const sortKey = cleanAuthorKey(cleaned);

      entries.push({
        index: index + 1,
        raw: cleaned,
        authorHeader: authorHeader || cleaned.slice(0, 40),
        primaryKey: primaryKey || sortKey.slice(0, 20),
        matchKeys: Array.from(matchKeys),
        year,
        yearLabel: year ? `${year}${yearSuffix}` : "t.t.",
        sortKey,
      });
    });

    return entries;
  }

  function auditThesis({
    bodyText = "",
    bibText = "",
    referenceYear = 2026,
    maxAgeYears = 5,
    minRecentPct = 80,
  } = {}) {
    const refYear = Number(referenceYear) || 2026;
    const maxAge = Math.max(1, Number(maxAgeYears) || 5);
    const targetPct = Math.max(0, Math.min(100, Number(minRecentPct) || 80));
    const cutoffYear = refYear - maxAge;

    const citations = extractInTextCitations(bodyText);
    const bibEntries = parseBibliography(bibText);

    const matchedBibIndices = new Set();
    const matchedCitations = [];
    const missingInBib = [];
    const yearMismatches = [];

    for (const cit of citations) {
      let exactEntry = null;
      let sameAuthorDiffYear = null;

      for (const bib of bibEntries) {
        const authorMatches = cit.keys.some((k) => bib.matchKeys.includes(k));
        if (!authorMatches) continue;

        if (bib.year === cit.year) {
          exactEntry = bib;
          break;
        } else if (!sameAuthorDiffYear) {
          sameAuthorDiffYear = bib;
        }
      }

      if (exactEntry) {
        matchedBibIndices.add(exactEntry.index);
        matchedCitations.push({
          citation: cit,
          bib: exactEntry,
        });
      } else if (sameAuthorDiffYear) {
        matchedBibIndices.add(sameAuthorDiffYear.index);
        yearMismatches.push({
          citation: cit,
          bib: sameAuthorDiffYear,
        });
      } else {
        missingInBib.push(cit);
      }
    }

    const uncitedInBib = bibEntries.filter((b) => !matchedBibIndices.has(b.index));

    // Age & alphabetical order check on bibliography
    let recentCount = 0;
    let outdatedCount = 0;
    let unknownYearCount = 0;
    const alphabetIssues = [];

    const enrichedBib = bibEntries.map((b, idx) => {
      let ageStatus = "tanpa_tahun";
      let ageYears = null;
      if (b.year) {
        ageYears = Math.max(0, refYear - b.year);
        if (b.year >= cutoffYear) {
          ageStatus = "mutakhir";
          recentCount += 1;
        } else {
          ageStatus = "lawas";
          outdatedCount += 1;
        }
      } else {
        unknownYearCount += 1;
      }

      let outOfOrder = false;
      if (idx > 0) {
        const prev = bibEntries[idx - 1];
        if (b.sortKey.localeCompare(prev.sortKey, "id") < 0) {
          outOfOrder = true;
          alphabetIssues.push({
            index: b.index,
            current: b.authorHeader,
            before: prev.authorHeader,
          });
        }
      }

      return {
        ...b,
        isCited: matchedBibIndices.has(b.index),
        ageYears,
        ageStatus,
        outOfOrder,
      };
    });

    const totalBib = bibEntries.length;
    const recentPct = totalBib > 0 ? Math.round((recentCount / totalBib) * 1000) / 10 : 0;
    const ageCompliant = totalBib > 0 && recentPct >= targetPct;

    const sortedBibText = [...bibEntries]
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey, "id"))
      .map((b) => b.raw)
      .join("\n");

    const totalChecks = citations.length + uncitedInBib.length;
    const syncScore =
      totalChecks > 0
        ? Math.max(0, Math.round((matchedCitations.length / totalChecks) * 100))
        : 0;

    return {
      summary: {
        totalCitationsInText: citations.length,
        matchedCount: matchedCitations.length,
        missingInBibCount: missingInBib.length,
        yearMismatchCount: yearMismatches.length,
        uncitedInBibCount: uncitedInBib.length,
        totalBibEntries: totalBib,
        recentCount,
        outdatedCount,
        unknownYearCount,
        recentPct,
        cutoffYear,
        targetPct,
        ageCompliant,
        alphabetOrderOk: alphabetIssues.length === 0,
        alphabetIssueCount: alphabetIssues.length,
        syncScore,
      },
      matchedCitations,
      missingInBib,
      yearMismatches,
      uncitedInBib,
      enrichedBib,
      alphabetIssues,
      sortedBibText,
    };
  }

  function calculateSlovin({ population = 1000, errorMargin = 0.05 } = {}) {
    const N = Math.max(1, Math.round(Number(population) || 0));
    const e = Math.min(0.5, Math.max(0.001, Number(errorMargin) || 0.05));
    const eSquared = e * e;
    const denominator = 1 + N * eSquared;
    const rawSample = N / denominator;
    const sampleSize = Math.ceil(rawSample);

    return {
      population: N,
      errorMargin: e,
      errorPct: Math.round(e * 1000) / 10,
      denominator: Math.round(denominator * 10000) / 10000,
      rawSample: Math.round(rawSample * 100) / 100,
      sampleSize,
    };
  }

  function calculateLemeshow({ confidenceLevel = "95", proportion = 0.5, errorMargin = 0.1 } = {}) {
    const zMap = { "90": 1.645, "95": 1.96, "99": 2.576 };
    const Z = zMap[String(confidenceLevel)] || 1.96;
    const p = Math.min(0.99, Math.max(0.01, Number(proportion) || 0.5));
    const q = Math.round((1 - p) * 10000) / 10000;
    const d = Math.min(0.5, Math.max(0.005, Number(errorMargin) || 0.1));

    const numerator = Z * Z * p * q;
    const denominator = d * d;
    const rawSample = numerator / denominator;
    const sampleSize = Math.ceil(rawSample);

    return {
      confidenceLevel: String(confidenceLevel),
      zScore: Z,
      proportion: p,
      complement: q,
      errorMargin: d,
      errorPct: Math.round(d * 1000) / 10,
      numerator: Math.round(numerator * 10000) / 10000,
      denominator: Math.round(denominator * 10000) / 10000,
      rawSample: Math.round(rawSample * 100) / 100,
      sampleSize,
    };
  }

  return {
    extractInTextCitations,
    parseBibliography,
    auditThesis,
    calculateSlovin,
    calculateLemeshow,
  };
});
