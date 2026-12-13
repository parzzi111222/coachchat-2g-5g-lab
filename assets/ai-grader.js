/* ==========================================================================
   CoachCHAT · Gemini AI Auto-Grader + Proxy Support (ai-grader.js)
   - Два режима: «Обычный режим (без API)» и «Gemini AI (автооценка 0–10 + автозачёт)»
   - Использует актуальный Gemini Interactions REST API (POST /v1/interactions)
     с гарантированным JSON Schema (response_format) и моделями Gemini 4 / 3.5.
   - Полная поддержка пользовательского Proxy Base URL (и доп. заголовка авторизации)
     для регионов, где generativelanguage.googleapis.com недоступен напрямую.
   - Ключ API хранится СТРОГО в localStorage браузера пользователя.
   ========================================================================== */

window.AIGrader = (() => {
  const CFG_KEY = "coachchat_gemini_cfg_v1";
  const DEFAULT_BASE = "https://generativelanguage.googleapis.com";

  const MODELS = [
    { id: "gemini-4-hydrogen", label: "gemini-4-hydrogen — Рекомендуемая (баланс качества и скорости)" },
    { id: "gemini-3.5-flash-lite", label: "gemini-3.5-flash-lite — Максимальная скорость и экономия квоты" },
    { id: "gemini-3.1-flash-lite", label: "gemini-3.1-flash-lite — Ультра-лёгкая быстрая проверка" },
    { id: "gemini-4-neon", label: "gemini-4-neon — Глубокий разбор сложных формул и схем" }
  ];

  const WORKER_TEMPLATE = `// Бесплатный прокси для Gemini API на Cloudflare Workers (100 000 запросов/день)
// Создай Worker на https://dash.cloudflare.com -> Workers & Pages -> Create -> Edit Code
export default {
  async fetch(request) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-goog-api-key, Api-Revision, Authorization",
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    const url = new URL(request.url);
    const upstream = "https://generativelanguage.googleapis.com" + url.pathname + url.search;
    const headers = new Headers();
    for (const h of ["content-type", "x-goog-api-key", "api-revision"]) {
      const v = request.headers.get(h);
      if (v) headers.set(h, v);
    }
    const res = await fetch(upstream, {
      method: request.method,
      headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    });
    const out = new Headers(res.headers);
    for (const [k, v] of Object.entries(cors)) out.set(k, v);
    return new Response(res.body, { status: res.status, headers: out });
  },
};`;

  const DEFAULT_CFG = {
    mode: "local",          // "local" | "gemini"
    apiKey: "",
    model: "gemini-4-hydrogen",
    customModel: "",
    proxyUrl: "",
    proxyAuthHeader: "",
    passThreshold: 7
  };

  let cfg = loadConfig();
  const listeners = new Set();

  function loadConfig() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return { ...DEFAULT_CFG };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_CFG,
        ...parsed,
        passThreshold: Math.max(5, Math.min(9, Number(parsed.passThreshold) || 7))
      };
    } catch (_) {
      return { ...DEFAULT_CFG };
    }
  }

  function saveConfig(patch) {
    cfg = {
      ...cfg,
      ...patch,
      passThreshold: Math.max(5, Math.min(9, Number(patch.passThreshold ?? cfg.passThreshold) || 7))
    };
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    } catch (_) {}
    listeners.forEach(fn => { try { fn(getConfig()); } catch (_) {} });
    return getConfig();
  }

  function getConfig() {
    return { ...cfg };
  }

  function getEffectiveModel(c = cfg) {
    if (c.model === "custom" && (c.customModel || "").trim()) {
      return c.customModel.trim();
    }
    return c.model && c.model !== "custom" ? c.model : "gemini-4-hydrogen";
  }

  function isAiActive(c = cfg) {
    return c.mode === "gemini" && (c.apiKey || "").trim().length > 0;
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  /* ------------------------------------------------------------------------
     НОРМАЛИЗАЦИЯ BASE URL / PROXY URL
     ------------------------------------------------------------------------ */
  function buildInteractionsEndpoint(proxyUrl) {
    let raw = (proxyUrl || "").trim();
    if (!raw) return `${DEFAULT_BASE}/v1/interactions`;

    if (!/^https?:\/\//i.test(raw)) {
      raw = `https://${raw}`;
    }
    let parsed;
    try {
      parsed = new URL(raw);
    } catch (_) {
      throw new Error("Некорректный формат Прокси-URL. Пример: https://my-gemini-proxy.workers.dev");
    }

    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    if (/\/interactions$/i.test(cleanPath)) {
      parsed.pathname = cleanPath;
      return parsed.toString();
    }
    if (/\/v1(beta)?$/i.test(cleanPath)) {
      parsed.pathname = `${cleanPath}/interactions`;
      return parsed.toString();
    }
    parsed.pathname = `${cleanPath}/v1/interactions`;
    return parsed.toString();
  }

  function buildHeaders(c) {
    const headers = {
      "Content-Type": "application/json",
      "x-goog-api-key": (c.apiKey || "").trim()
    };
    const extra = (c.proxyAuthHeader || "").trim();
    if (extra) {
      const colonIdx = extra.indexOf(":");
      if (colonIdx > 0 && !/^Bearer\s/i.test(extra) && !/^Basic\s/i.test(extra)) {
        const hName = extra.slice(0, colonIdx).trim();
        const hVal = extra.slice(colonIdx + 1).trim();
        if (hName && hVal) headers[hName] = hVal;
      } else {
        headers["Authorization"] = extra;
      }
    }
    return headers;
  }

  /* ------------------------------------------------------------------------
     ИЗВЛЕЧЕНИЕ ТЕКСТА ИЗ ОТВЕТА GEMINI INTERACTIONS API (v1 steps)
     ------------------------------------------------------------------------ */
  function extractInteractionText(data) {
    if (!data || typeof data !== "object") return "";
    if (typeof data.output_text === "string" && data.output_text.trim()) {
      return data.output_text.trim();
    }

    const parts = [];
    if (Array.isArray(data.steps)) {
      for (let i = data.steps.length - 1; i >= 0; i--) {
        const step = data.steps[i];
        if (step && step.type === "model_output" && Array.isArray(step.content)) {
          const texts = step.content
            .filter(item => item && item.type === "text" && typeof item.text === "string")
            .map(item => item.text);
          if (texts.length) {
            parts.unshift(texts.join(""));
            break;
          }
        }
      }
    }

    // Legacy fallback in case a custom proxy translates output arrays
    if (!parts.length && Array.isArray(data.outputs)) {
      data.outputs.forEach(o => {
        if (o && o.type === "text" && typeof o.text === "string") parts.push(o.text);
      });
    }

    return parts.join("").trim();
  }

  function parseJsonSafely(rawText) {
    if (!rawText) throw new Error("Пустой ответ от модели Gemini.");
    let cleaned = rawText.trim();
    const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) cleaned = fence[1].trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end > start) {
        return JSON.parse(cleaned.slice(start, end + 1));
      }
      throw new Error("Модель вернула некорректный JSON. Попробуй повторить запрос.");
    }
  }

  /* ------------------------------------------------------------------------
     ДИАГНОСТИКА ОШИБОК (ГЕО-БЛОК / КЛЮЧ / КВОТА / CORS ПРОКСИ)
     ------------------------------------------------------------------------ */
  function formatApiError(err, httpStatus, bodyText, usedProxy) {
    const low = `${err?.message || ""} ${bodyText || ""}`.toLowerCase();

    if (err?.name === "AbortError") {
      return usedProxy
        ? "Таймаут запроса (25 с) к прокси. Проверь, что твой прокси отвечает и пересылает POST /v1/interactions на generativelanguage.googleapis.com."
        : "Таймаут запроса (25 с). Скорее всего, прямой доступ к Gemini API ограничен в твоём регионе — укажи Прокси-URL в настройках AI.";
    }

    if (httpStatus === 400 || httpStatus === 403) {
      if (low.includes("location") || low.includes("region") || low.includes("country") || low.includes("failed_precondition")) {
        return "Gemini API недоступен напрямую в твоём регионе (geo-block). В настройках AI укажи Прокси-URL (там есть готовый Cloudflare Worker за 1 минуту) — или переключись на обычный режим.";
      }
      if (low.includes("api_key") || low.includes("api key") || low.includes("unauthenticated") || low.includes("permission")) {
        return "API-ключ отклонён Google AI Studio (401/403). Проверь, правильно ли скопирован ключ и нет ли у него ограничений по домену.";
      }
    }

    if (httpStatus === 401) {
      return usedProxy
        ? "Ошибка авторизации (401). Проверь Gemini API-ключ и (если задан) заголовок авторизации прокси."
        : "Неверный API-ключ (401). Проверь ключ из Google AI Studio.";
    }

    if (httpStatus === 404) {
      return usedProxy
        ? "Маршрут или модель не найдены (404). Проверь Прокси-URL (он должен проксировать путь /v1/interactions) и название модели."
        : "Выбранная модель не найдена (404). Попробуй модель gemini-4-hydrogen или gemini-3.5-flash-lite.";
    }

    if (httpStatus === 429) {
      return "Превышен бесплатный лимит запросов (429). Подожди 20–30 секунд или переключи модель на более лёгкую gemini-3.5-flash-lite.";
    }

    if (low.includes("failed to fetch") || low.includes("networkerror") || low.includes("load failed")) {
      return usedProxy
        ? "Не удалось подключиться к Прокси-URL (сеть или CORS). Убедись, что прокси возвращает заголовок Access-Control-Allow-Origin и разрешает x-goog-api-key (см. готовый код Cloudflare Worker в настройках)."
        : "Не удалось связаться с generativelanguage.googleapis.com. Если Gemini API заблокирован в твоём регионе, укажи Прокси-URL в настройках AI (или используй обычный режим).";
    }

    let detail = "";
    try {
      const parsed = JSON.parse(bodyText);
      detail = parsed?.error?.message || "";
    } catch (_) {
      detail = (bodyText || "").slice(0, 180);
    }
    return detail
      ? `Ошибка Gemini API${httpStatus ? ` (${httpStatus})` : ""}: ${detail}`
      : (err?.message || "Неизвестная ошибка при обращении к Gemini API.");
  }

  async function postInteraction(payload, overrideCfg = null) {
    const c = overrideCfg ? { ...cfg, ...overrideCfg } : cfg;
    const apiKey = (c.apiKey || "").trim();
    if (!apiKey) {
      throw new Error("Не указан Gemini API-ключ. Введи его в настройках AI или переключись в обычный режим.");
    }

    const usedProxy = !!(c.proxyUrl || "").trim();
    const endpoint = buildInteractionsEndpoint(c.proxyUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    let res;
    let text = "";
    try {
      res = await fetch(endpoint, {
        method: "POST",
        headers: buildHeaders(c),
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      text = await res.text();
    } catch (err) {
      clearTimeout(timer);
      throw new Error(formatApiError(err, 0, "", usedProxy));
    }
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(formatApiError(null, res.status, text, usedProxy));
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
      throw new Error("Прокси или сервер вернул не JSON. Проверь, что Прокси-URL ведёт к Gemini API.");
    }
    return data;
  }

  /* ------------------------------------------------------------------------
     ОЦЕНКА ОТВЕТА СТУДЕНТА ЧЕРЕЗ GEMINI (STRUCTURED OUTPUT JSON SCHEMA)
     ------------------------------------------------------------------------ */
  const GRADE_SCHEMA = {
    type: "object",
    properties: {
      score: {
        type: "integer",
        description: "Целая оценка ответа студента от 0 до 10."
      },
      verdict: {
        type: "string",
        enum: ["pass", "partial", "fail"],
        description: "pass — ответ засчитан (7..10), partial — частично верно, нужно дополнить (4..6), fail — неверно или пусто (0..3)."
      },
      summary: {
        type: "string",
        description: "Короткий (1–2 предложения) честный вердикт по сути ответа, на русском, дружелюбно на «ты»."
      },
      strengths: {
        type: "array",
        items: { type: "string" },
        description: "Что студент сформулировал верно, включая удачные аналогии своими словами (0–3 коротких пункта)."
      },
      missing: {
        type: "array",
        items: { type: "string" },
        description: "Какие ключевые понятия, формулы или смыслы из эталона не названы (0–4 коротких пункта)."
      },
      corrections: {
        type: "array",
        items: { type: "string" },
        description: "Фактические ошибки, неточности или опечатки в аббревиатурах/формулах (например EU вместо UE). Пустой массив, если ошибок нет."
      },
      tip: {
        type: "string",
        description: "1 короткое предложение: что именно дописать, чтобы получить 10/10."
      }
    },
    required: ["score", "verdict", "summary", "strengths", "missing", "corrections", "tip"]
  };

  async function gradeAnswer({ subject, question, referenceAnswer, keywords = [], studentAnswer }) {
    const trimmed = (studentAnswer || "").trim();
    if (!trimmed) {
      return {
        score: 0,
        verdict: "fail",
        passed: false,
        summary: "Ответ пустой — напиши хотя бы 1–2 предложения своими словами, чтобы Gemini смог его разобрать.",
        strengths: [],
        missing: keywords.length ? [`Ключевые смыслы: ${keywords.join(", ")}`] : ["Нет текста ответа"],
        corrections: [],
        tip: "Попробуй объяснить главную идею простыми словами и нажми проверку снова.",
        model: getEffectiveModel(),
        gradedAt: Date.now()
      };
    }

    const model = getEffectiveModel();
    const threshold = cfg.passThreshold || 7;

    const systemInstruction = [
      "Ты — опытный, справедливый и дружелюбный преподаватель инженерных дисциплин (мобильные сети 2G–5G и теория электрических цепей).",
      "Твоя задача — оценить ответ студента по СМЫСЛУ, а не по буквальному совпадению слов.",
      "Правила оценки:",
      "- Если студент объяснил суть своими словами или удачной бытовой аналогией — засчитывай смысл и хвали за понимание, но честно отмечай пропущенные технические детали.",
      "- Замечай опечатки в аббревиатурах и формулах (например, 'EU' вместо 'UE', перепутан знак фазы или 'jωC' вместо '1/(jωC)').",
      "- Шкала оценки 0..10: 9–10 = исчерпывающе и точно; 7–8 = суть верна, мелкие пробелы (зачёт); 4–6 = идея уловлена частично, но не хватает ключевых фактов (частично); 0–3 = неверно, мимо темы или отписка.",
      `- Порог автозачёта у студента: ${threshold}/10.`,
      "- Отвечай строго на русском языке, лаконично и по делу, обращаясь на «ты»."
    ].join("\n");

    const prompt = [
      `Предмет: ${subject || "Инженерный курс"}`,
      `Вопрос: ${question}`,
      `Эталонный ответ: ${referenceAnswer}`,
      keywords.length ? `Ключевые ориентиры (не обязательно дословно): ${keywords.join(", ")}` : "",
      `Ответ студента:\n"""\n${trimmed}\n"""`
    ].filter(Boolean).join("\n\n");

    const data = await postInteraction({
      model,
      store: false,
      system_instruction: systemInstruction,
      input: prompt,
      generation_config: {
        temperature: 0.2,
        max_output_tokens: 900
      },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: GRADE_SCHEMA
      }
    });

    const rawText = extractInteractionText(data);
    const parsed = parseJsonSafely(rawText);

    const score = Math.max(0, Math.min(10, Math.round(Number(parsed.score) || 0)));
    const passed = score >= threshold;
    const verdict = passed ? "pass" : (score >= 4 ? "partial" : "fail");

    return {
      score,
      verdict,
      passed,
      threshold,
      summary: String(parsed.summary || "").trim(),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.filter(Boolean).slice(0, 4) : [],
      missing: Array.isArray(parsed.missing) ? parsed.missing.filter(Boolean).slice(0, 5) : [],
      corrections: Array.isArray(parsed.corrections) ? parsed.corrections.filter(Boolean).slice(0, 4) : [],
      tip: String(parsed.tip || "").trim(),
      model,
      viaProxy: !!(cfg.proxyUrl || "").trim(),
      gradedAt: Date.now()
    };
  }

  /* ------------------------------------------------------------------------
     ТЕСТ СОЕДИНЕНИЯ С GEMINI / ПРОКСИ
     ------------------------------------------------------------------------ */
  async function testConnection(tempCfg) {
    const c = { ...cfg, ...tempCfg };
    const model = getEffectiveModel(c);
    const t0 = performance.now();
    const data = await postInteraction({
      model,
      store: false,
      input: "Ответь ровно одним словом: OK",
      generation_config: {
        temperature: 0,
        max_output_tokens: 32
      }
    }, c);
    const ms = Math.round(performance.now() - t0);
    const reply = extractInteractionText(data) || "OK";
    return {
      ok: true,
      ms,
      model,
      viaProxy: !!(c.proxyUrl || "").trim(),
      reply: reply.slice(0, 40)
    };
  }

  /* ------------------------------------------------------------------------
     УТИЛИТА РЕНДЕРА КАРТОЧКИ AI-РАЗБОРА (ИСПОЛЬЗУЕТСЯ В ОБОИХ КУРСАХ)
     ------------------------------------------------------------------------ */
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAiReviewHtml(review) {
    if (!review) return "";
    const cls = review.passed ? "is-pass" : (review.verdict === "partial" ? "is-partial" : "is-fail");
    const verdictLabel = review.passed
      ? "✓ Автозачтено Gemini"
      : (review.verdict === "partial" ? "◐ Частично — доработай" : "✕ Незачёт — попробуй ещё раз");

    return `
      <div class="ai-verdict-box ${cls}">
        <div class="ai-verdict-head">
          <div class="ai-score-group">
            <span class="ai-score-badge ${cls}">${review.score} / 10</span>
            <strong class="ai-verdict-title">${verdictLabel}</strong>
          </div>
          <span class="ai-model-tag">${esc(review.model || "gemini")}${review.viaProxy ? " · прокси" : ""}</span>
        </div>

        ${review.summary ? `<p class="ai-summary">${esc(review.summary)}</p>` : ""}

        <div class="ai-feedback-grid">
          ${review.strengths?.length ? `
            <div class="ai-fb-block is-ok">
              <span class="mono-kicker">✓ ЧТО ВЕРНО</span>
              <ul>${review.strengths.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
            </div>
          ` : ""}
          ${review.missing?.length ? `
            <div class="ai-fb-block is-warn">
              <span class="mono-kicker">△ ЧТО УПУЩЕНО</span>
              <ul>${review.missing.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
            </div>
          ` : ""}
          ${review.corrections?.length ? `
            <div class="ai-fb-block is-err">
              <span class="mono-kicker">✕ НЕТОЧНОСТИ И ОПЕЧАТКИ</span>
              <ul>${review.corrections.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
            </div>
          ` : ""}
        </div>

        ${review.tip ? `
          <div class="ai-tip-line">
            <span class="mono-kicker">СОВЕТ НА 10/10:</span> ${esc(review.tip)}
          </div>
        ` : ""}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     МОДАЛЬНОЕ ОКНО НАСТРОЕК GEMINI AI И ПРОКСИ + КНОПКА В ШАПКЕ
     ------------------------------------------------------------------------ */
  function updateTopbarIndicator() {
    const btn = document.getElementById("ai-open-btn");
    const txt = document.getElementById("ai-trigger-text");
    if (!btn || !txt) return;
    const active = isAiActive();
    btn.classList.toggle("is-ai-on", active);
    if (active) {
      const m = getEffectiveModel();
      txt.textContent = cfg.proxyUrl.trim() ? "Gemini · Прокси" : "Gemini AI";
      btn.title = `AI-автопроверка активна (${m}${cfg.proxyUrl.trim() ? ", через прокси" : ""}). Нажми для настройки.`;
    } else {
      txt.textContent = "AI-проверка";
      btn.title = "Обычный режим (без API). Нажми, чтобы подключить автопроверку через Gemini и прокси.";
    }
  }

  function openSettingsModal(showToast) {
    const modal = document.getElementById("ai-modal");
    const body = document.getElementById("ai-modal-body");
    if (!modal || !body) return;

    const c = getConfig();
    const isPreset = MODELS.some(m => m.id === c.model);
    const selectVal = isPreset ? c.model : "custom";

    body.innerHTML = `
      <div class="ai-settings-form">
        <div class="ai-field">
          <span class="mono-kicker">РЕЖИМ ПРОВЕРКИ ОТВЕТОВ</span>
          <div class="ai-mode-switch" role="radiogroup" aria-label="Режим проверки">
            <button type="button" class="ai-mode-opt ${c.mode === "local" ? "active" : ""}" data-ai-mode="local">
              <strong>Обычный режим</strong>
              <span>Без API-ключа · офлайн по ключевым словам + ручной зачёт</span>
            </button>
            <button type="button" class="ai-mode-opt ${c.mode === "gemini" ? "active" : ""}" data-ai-mode="gemini">
              <strong>✦ Gemini AI</strong>
              <span>Автооценка 0–10 по смыслу, разбор ошибок и автозачёт</span>
            </button>
          </div>
        </div>

        <div class="ai-api-fields ${c.mode === "local" ? "is-dimmed" : ""}" id="ai-api-fields">
          <div class="ai-field">
            <div class="ai-label-row">
              <label for="ai-key-input">Gemini API-ключ</label>
              <a class="ai-ext-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Получить бесплатный ключ в AI Studio ↗</a>
            </div>
            <div class="ai-input-group">
              <input type="password" id="ai-key-input" class="ai-input" placeholder="AIzaSy..." value="${esc(c.apiKey)}" autocomplete="off" spellcheck="false">
              <button type="button" class="btn-sm" id="ai-toggle-key-vis" title="Показать / скрыть ключ">👁</button>
            </div>
            <p class="ai-hint">Ключ сохраняется <strong>только в localStorage твоего браузера</strong> и никуда не публикуется. Сайт статический.</p>
          </div>

          <div class="ai-two-col">
            <div class="ai-field">
              <label for="ai-model-select">Модель Gemini</label>
              <select id="ai-model-select" class="ai-input">
                ${MODELS.map(m => `<option value="${m.id}" ${selectVal === m.id ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
                <option value="custom" ${selectVal === "custom" ? "selected" : ""}>Другая модель (ввести вручную)…</option>
              </select>
              <input type="text" id="ai-custom-model" class="ai-input" style="margin-top:8px; ${selectVal === "custom" ? "" : "display:none;"}" placeholder="Например: gemini-4-hydrogen" value="${esc(c.customModel || (!isPreset ? c.model : ""))}">
            </div>

            <div class="ai-field">
              <label for="ai-threshold-select">Порог автозачёта</label>
              <select id="ai-threshold-select" class="ai-input">
                <option value="6" ${c.passThreshold === 6 ? "selected" : ""}>6 / 10 (мягкий)</option>
                <option value="7" ${c.passThreshold === 7 ? "selected" : ""}>7 / 10 (рекомендуемый)</option>
                <option value="8" ${c.passThreshold === 8 ? "selected" : ""}>8 / 10 (строгий, к экзамену)</option>
              </select>
            </div>
          </div>

          <div class="ai-field ai-proxy-box">
            <div class="ai-label-row">
              <label for="ai-proxy-input">Прокси Base URL (если Gemini заблокирован в регионе)</label>
              <span class="badge">${c.proxyUrl.trim() ? "Прокси задан" : "Опционально"}</span>
            </div>
            <input type="url" id="ai-proxy-input" class="ai-input" placeholder="https://my-gemini-proxy.workers.dev (пусто = прямой Google API)" value="${esc(c.proxyUrl)}" autocomplete="off" spellcheck="false">
            <p class="ai-hint">Если оставить пустым, запросы идут напрямую на <code>https://generativelanguage.googleapis.com</code>. Если указать прокси, сайт отправит запрос на <code>&lt;Прокси-URL&gt;/v1/interactions</code>.</p>

            <details class="ai-proxy-extra">
              <summary>Доп. заголовок авторизации прокси (если твой прокси закрыт паролем)</summary>
              <div style="margin-top:8px;">
                <input type="password" id="ai-proxy-auth" class="ai-input" placeholder="Например: Bearer my-secret-token или X-Proxy-Key: 123" value="${esc(c.proxyAuthHeader)}" autocomplete="off">
              </div>
            </details>

            <details class="ai-proxy-extra">
              <summary>Как бесплатно поднять свой прокси за 1 минуту (Cloudflare Worker)</summary>
              <div class="ai-worker-guide">
                <ol>
                  <li>Открой <strong>dash.cloudflare.com → Workers &amp; Pages → Create Worker</strong> (бесплатно 100 000 запросов/день).</li>
                  <li>Вставь код ниже, нажми <strong>Deploy</strong> и скопируй выданный адрес <code>https://...workers.dev</code> в поле «Прокси Base URL» выше.</li>
                </ol>
                <pre class="ai-worker-code"><code>${esc(WORKER_TEMPLATE)}</code></pre>
                <button type="button" class="btn-sm" id="ai-copy-worker">Скопировать код Cloudflare Worker</button>
              </div>
            </details>
          </div>
        </div>

        <div id="ai-test-result" class="ai-test-result" hidden></div>

        <div class="ai-modal-actions">
          <button type="button" class="btn-sm" id="ai-test-btn">⚡ Проверить соединение</button>
          <div style="display:flex; gap:8px; margin-left:auto; flex-wrap:wrap;">
            ${c.apiKey ? `<button type="button" class="btn-sm danger" id="ai-clear-key-btn">Удалить ключ</button>` : ""}
            <button type="button" class="btn-sm btn-accent" id="ai-save-btn">Сохранить настройки</button>
          </div>
        </div>
      </div>
    `;

    let selectedMode = c.mode;
    const modeBtns = body.querySelectorAll("[data-ai-mode]");
    const apiFields = body.querySelector("#ai-api-fields");
    const keyInput = body.querySelector("#ai-key-input");
    const modelSel = body.querySelector("#ai-model-select");
    const customModelIn = body.querySelector("#ai-custom-model");
    const threshSel = body.querySelector("#ai-threshold-select");
    const proxyIn = body.querySelector("#ai-proxy-input");
    const proxyAuthIn = body.querySelector("#ai-proxy-auth");
    const testResEl = body.querySelector("#ai-test-result");

    function setModeUI(m) {
      selectedMode = m;
      modeBtns.forEach(b => b.classList.toggle("active", b.dataset.aiMode === m));
      apiFields.classList.toggle("is-dimmed", m === "local");
    }

    modeBtns.forEach(b => b.addEventListener("click", () => setModeUI(b.dataset.aiMode)));

    // Auto-switch to Gemini mode as soon as the user pastes/enters a key
    keyInput.addEventListener("input", () => {
      if (keyInput.value.trim().length > 8 && selectedMode === "local") {
        setModeUI("gemini");
      }
    });

    body.querySelector("#ai-toggle-key-vis").addEventListener("click", () => {
      keyInput.type = keyInput.type === "password" ? "text" : "password";
    });

    modelSel.addEventListener("change", () => {
      customModelIn.style.display = modelSel.value === "custom" ? "" : "none";
    });

    body.querySelector("#ai-copy-worker")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(WORKER_TEMPLATE);
        if (showToast) showToast("Код Cloudflare Worker скопирован!");
      } catch (_) {
        prompt("Скопируй код Worker:", WORKER_TEMPLATE);
      }
    });

    function collectForm() {
      return {
        mode: selectedMode,
        apiKey: keyInput.value.trim(),
        model: modelSel.value,
        customModel: customModelIn.value.trim(),
        proxyUrl: proxyIn.value.trim(),
        proxyAuthHeader: proxyAuthIn.value.trim(),
        passThreshold: Number(threshSel.value) || 7
      };
    }

    body.querySelector("#ai-test-btn").addEventListener("click", async () => {
      const temp = collectForm();
      if (!temp.apiKey) {
        testResEl.hidden = false;
        testResEl.className = "ai-test-result is-err";
        testResEl.textContent = "Сначала вставь Gemini API-ключ (получить можно бесплатно в Google AI Studio).";
        return;
      }
      const btn = body.querySelector("#ai-test-btn");
      btn.disabled = true;
      btn.textContent = "Проверка…";
      testResEl.hidden = false;
      testResEl.className = "ai-test-result is-loading";
      testResEl.textContent = `Отправляю тестовый запрос на ${getEffectiveModel(temp)}${temp.proxyUrl ? " через прокси" : ""}…`;

      try {
        const res = await testConnection(temp);
        testResEl.className = "ai-test-result is-ok";
        testResEl.textContent = `✓ Подключено к ${res.model} за ${res.ms} мс${res.viaProxy ? " (через прокси)" : " (напрямую)"}! Ответ: «${res.reply}». Нажми «Сохранить настройки».`;
      } catch (err) {
        testResEl.className = "ai-test-result is-err";
        testResEl.textContent = `✕ ${err.message}`;
      } finally {
        btn.disabled = false;
        btn.textContent = "⚡ Проверить соединение";
      }
    });

    body.querySelector("#ai-clear-key-btn")?.addEventListener("click", () => {
      saveConfig({ mode: "local", apiKey: "", proxyAuthHeader: "" });
      modal.hidden = true;
      if (showToast) showToast("Ключ удалён — включён обычный режим");
    });

    body.querySelector("#ai-save-btn").addEventListener("click", () => {
      const next = collectForm();
      if (next.mode === "gemini" && !next.apiKey) {
        testResEl.hidden = false;
        testResEl.className = "ai-test-result is-err";
        testResEl.textContent = "Для режима Gemini AI нужен API-ключ. Вставь ключ или выбери «Обычный режим».";
        return;
      }
      saveConfig(next);
      modal.hidden = true;
      if (showToast) {
        showToast(
          isAiActive()
            ? `✦ Gemini AI включён (${getEffectiveModel()}${next.proxyUrl ? " · прокси" : ""})`
            : "Включён обычный режим (локальная проверка без API)"
        );
      }
    });

    modal.hidden = false;
  }

  function initUI(showToast) {
    const openBtn = document.getElementById("ai-open-btn");
    const closeBtn = document.getElementById("ai-close-btn");
    const modal = document.getElementById("ai-modal");

    openBtn?.addEventListener("click", () => openSettingsModal(showToast));
    closeBtn?.addEventListener("click", () => { if (modal) modal.hidden = true; });
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.hidden) modal.hidden = true;
    });

    onChange(updateTopbarIndicator);
    updateTopbarIndicator();
  }

  return {
    MODELS,
    WORKER_TEMPLATE,
    getConfig,
    saveConfig,
    getEffectiveModel,
    isAiActive,
    onChange,
    buildInteractionsEndpoint,
    gradeAnswer,
    testConnection,
    renderAiReviewHtml,
    openSettingsModal,
    initUI
  };
})();
