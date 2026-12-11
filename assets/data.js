/* ==========================================================================
   CoachCHAT · 2G–5G Interactive Study Site
   База данных: полные конспекты занятий 01 и 02, план курса,
   тесты с автопроверкой (MCQ + расчёты + кейсы), открытые вопросы,
   термины для карточек и мини-игры на сопоставление.
   ========================================================================== */

window.COURSE_DATA = {
  meta: {
    title: "Конспекты занятий",
    eyebrow: "CoachCHAT · учебные материалы",
    lede: "Интерактивный учебный портал по мобильным сетям 2G–5G: конспекты, живые радио-симуляторы, тесты с мгновенной проверкой и тренажёр терминов.",
    sprint: "15.12.2026",
    level: "L2–L3",
    updated: "11.12.2026",
    format: "конспект + симуляторы + тесты"
  },

  roadmap: [
    {
      id: "lesson-01",
      num: "01",
      title: "Карта сети 2G–5G",
      sub: "Этап 0 · Эволюция сотовых сетей · 09.12.2026",
      topicCode: "net-006",
      available: true,
      readTime: "15–20 мин",
      summary: "Каркас UE → RAN → Core → внешний мир, плоскости C/U-plane, эволюция 2G–5G, путь пакета и раскладка инструментов курса."
    },
    {
      id: "lesson-02",
      num: "02",
      title: "Сигналы и процессы",
      sub: "Этап F · Спектр, модуляция, OFDM, MIMO · 11.12.2026",
      topicCode: "rad-003",
      available: true,
      readTime: "25–35 мин",
      summary: "Частота и длина волны, спектр и PRB, QAM-созвездия, OFDM и нумерология 5G, MIMO, SINR/Шеннон и чтение логов RAN."
    },
    {
      id: "lesson-03",
      num: "03",
      title: "4G: EPC, eNB, путь пакета",
      sub: "Этап 1 · Архитектура LTE",
      available: false,
      preview: "Подробный разбор MME, SGW, PGW, HSS, интерфейсов S1-MME, S1-U, S5/S8 и процедуры Attach в LTE."
    },
    {
      id: "lesson-04",
      num: "04",
      title: "srsRAN 4G + Open5GS EPC",
      sub: "Этап 1 · Кто есть кто на стенде",
      available: false,
      preview: "Практика сборки стенда: конфиги srsENB/srsUE, подключение к Open5GS, анализ pcap в Wireshark."
    },
    {
      id: "lesson-05",
      num: "05",
      title: "IMS и VoLTE",
      sub: "Этап 2 · Голос в LTE",
      available: false,
      preview: "SIP-сигнализация, P-CSCF / I-CSCF / S-CSCF, выделенный QCI 1 bearer для голоса в IMS4G."
    },
    {
      id: "lesson-06",
      num: "06",
      title: "5G SA: OCUDU + Open5GS 5GC",
      sub: "Этап 3 · CU/DU и 5G Core",
      available: false,
      preview: "Service-Based Architecture (AMF, SMF, UPF), функциональное разделение gNB на CU и DU, PDU session."
    },
    {
      id: "lesson-07",
      num: "07",
      title: "QuaDRiGa, NTN, WiMAX",
      sub: "Этапы 4–6 · Радиоканал и смежные темы",
      available: false,
      preview: "Геометрическое стохастическое моделирование каналов в QuaDRiGa, спутниковые сети 5G NTN и архитектура WiMAX."
    }
  ],

  lessons: {
    "lesson-01": {
      id: "lesson-01",
      num: "01",
      title: "Карта сети 2G–5G",
      lede: "Каркас любой мобильной сети: устройство → радиосеть → ядро → внешний мир. Поколения меняют детали, но не саму схему.",
      chips: [
        { k: "Дата", v: "09.12.2026" },
        { k: "Редакция", v: "2" },
        { k: "Этап", v: "0" },
        { k: "Тема", v: "net-006" }
      ],
      memo: "Любая мобильная сеть — это три звена: устройство (UE), радиосеть (RAN) и ядро (Core), которое соединяет её с интернетом и телефонной сетью. Поколения 2G–5G меняют устройство этих звеньев, но каркас остаётся одним.",
      why: "На стенде и в работе ты будешь видеть команды, логи и конфиги srsRAN, Open5GS, OCUDU. Без каркаса они выглядят как случайный набор имён. Каркас даёт каждой команде место: это радио, ядро или выход во внешнюю сеть. Дальше все темы курса раскладываются по этой схеме.",
      toc: [
        { id: "framework", title: "Каркас" },
        { id: "generations", title: "Поколения" },
        { id: "packet-path", title: "Путь пакета за пять шагов" },
        { id: "topics", title: "Где сидят темы" },
        { id: "pitfalls", title: "Подводные камни" },
        { id: "terms", title: "Термины" },
        { id: "quiz", title: "Интерактивный мини-квиз" },
        { id: "summary", title: "Итог" }
      ],
      bodyHtml: `
        <h2 id="framework">Каркас</h2>
        <p>Смотри на любую мобильную сеть как на три звена и выход наружу. Всё остальное — детали внутри этих звеньев.</p>

        <div class="sim-box" data-sim="network-arch"></div>

        <ul>
          <li><strong>UE (User Equipment)</strong> — телефон, модем, модуль.</li>
          <li><strong>RAN (Radio Access Network)</strong> — радиоучасток: базовая станция и управление радиоресурсами.</li>
          <li><strong>Core (Core Network)</strong> — аутентификация по SIM, сессии, мобильность, выход во внешние сети.</li>
          <li><strong>Внешний мир</strong> — интернет и телефонная сеть (PSTN). IMS — голосовая надстройка над пакетной сетью, а не отдельное звено каркаса.</li>
        </ul>

        <p><strong>Интуиция.</strong> RAN — вахта и лифт: доводят до нужного этажа. Core — администрация: проверяет пропуск и соединяет с городом. UE — ты сам.</p>

        <h3>Две плоскости</h3>
        <table class="responsive">
          <thead>
            <tr><th>Плоскость</th><th>Что делает</th><th>Аналогия</th></tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Плоскость"><strong>Control plane</strong></td>
              <td data-label="Что делает">сигнализация: кто ты, можно ли тебе, куда подключиться, как переключиться</td>
              <td data-label="Аналогия">паспортный контроль</td>
            </tr>
            <tr>
              <td data-label="Плоскость"><strong>User plane</strong></td>
              <td data-label="Что делает">сам трафик: сайты, видео, голос</td>
              <td data-label="Аналогия">багаж</td>
            </tr>
          </tbody>
        </table>
        <p>Если не различать плоскости, логи и команды выглядят случайным набором.</p>

        <h2 id="generations">Поколения</h2>
        <table class="responsive table-gen">
          <thead>
            <tr><th>Поколение</th><th>Радио</th><th>Ядро</th><th>Услуги</th><th>Главная идея</th></tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Поколение"><strong>2G</strong></td>
              <td data-label="Радио">GSM, BTS + BSC</td>
              <td data-label="Ядро">CS + PS (GPRS/EDGE)</td>
              <td data-label="Услуги">голос, SMS, медленные данные</td>
              <td data-label="Главная идея">цифровой голос</td>
            </tr>
            <tr>
              <td data-label="Поколение"><strong>3G</strong></td>
              <td data-label="Радио">UMTS/WCDMA, NodeB + RNC</td>
              <td data-label="Ядро">CS + PS</td>
              <td data-label="Услуги">голос, мобильный интернет</td>
              <td data-label="Главная идея">данные для масс</td>
            </tr>
            <tr>
              <td data-label="Поколение"><strong>4G</strong></td>
              <td data-label="Радио">LTE, eNB</td>
              <td data-label="Ядро">EPC, all-IP</td>
              <td data-label="Услуги">данные, VoLTE через IMS</td>
              <td data-label="Главная идея">всё в IP</td>
            </tr>
            <tr>
              <td data-label="Поколение"><strong>5G</strong></td>
              <td data-label="Радио">NR, gNB (CU/DU)</td>
              <td data-label="Ядро">5GC, SBA</td>
              <td data-label="Услуги">данные, slicing, low latency, VoNR</td>
              <td data-label="Главная идея">сеть под разные типы трафика</td>
            </tr>
          </tbody>
        </table>
        <p><strong>Ключевая мысль:</strong> поколение — это не только «скорость». Меняются радио, ядро и услуги.</p>

        <h2 id="packet-path">Путь пакета за пять шагов</h2>
        <div class="sim-box" data-sim="packet-flow"></div>

        <ol class="steps">
          <li><b>UE находит соту</b> и устанавливает радио-соединение.</li>
          <li><b>Core аутентифицирует SIM.</b></li>
          <li><b>Создаётся сессия:</b> bearer в 4G или PDU session в 5G.</li>
          <li><b>Трафик идёт по user plane:</b> UE → RAN → транспорт → core → интернет.</li>
          <li><b>Handover:</b> при переходе между сотами RAN и core переводят UE, сессия сохраняется.</li>
        </ol>

        <p><strong>Практика.</strong> Открываешь сайт: DNS и HTTP идут по user plane; control plane параллельно может решать, что ты переехал в другую соту.</p>
        <p><strong>Голос.</strong> 2G/3G — отдельный CS-канал; 4G — VoLTE через IMS; 5G SA — VoNR. В 5G NSA голос обычно идёт через VoLTE на LTE-якоре. IMS (в лаборатории — IMS4G) — голосовая надстройка над пакетной сетью, а не отдельная сеть.</p>

        <h2 id="topics">Где сидят темы</h2>
        <div class="filter-bar" data-topic-filter>
          <button type="button" class="filter-chip active" data-layer="all">Все слои</button>
          <button type="button" class="filter-chip" data-layer="RAN">RAN</button>
          <button type="button" class="filter-chip" data-layer="Core">Core</button>
          <button type="button" class="filter-chip" data-layer="IMS">IMS</button>
          <button type="button" class="filter-chip" data-layer="Радио">Радио</button>
        </div>
        <table class="responsive" id="topics-table">
          <thead>
            <tr><th>Тема</th><th>Слой</th><th>Что это</th></tr>
          </thead>
          <tbody>
            <tr data-layer-tags="RAN UE">
              <td data-label="Тема"><strong>srsRAN 4G</strong></td>
              <td data-label="Слой"><span class="tag">RAN + UE</span></td>
              <td data-label="Что это">открытый 4G-стек: srsENB, srsUE, srsEPC</td>
            </tr>
            <tr data-layer-tags="Core">
              <td data-label="Тема"><strong>Open5GS</strong></td>
              <td data-label="Слой"><span class="tag">Core</span></td>
              <td data-label="Что это">открытое ядро: EPC для 4G, 5GC для 5G</td>
            </tr>
            <tr data-layer-tags="IMS">
              <td data-label="Тема"><strong>IMS4G / VoLTE</strong></td>
              <td data-label="Слой"><span class="tag">IMS</span></td>
              <td data-label="Что это">голосовая надстройка</td>
            </tr>
            <tr data-layer-tags="RAN">
              <td data-label="Тема"><strong>OCUDU</strong></td>
              <td data-label="Слой"><span class="tag">RAN</span></td>
              <td data-label="Что это">5G CU/DU, преемник srsRAN Project</td>
            </tr>
            <tr data-layer-tags="RAN">
              <td data-label="Тема"><strong>WiMAX</strong></td>
              <td data-label="Слой"><span class="tag">RAN</span></td>
              <td data-label="Что это">альтернативный радиостандарт</td>
            </tr>
            <tr data-layer-tags="Радио">
              <td data-label="Тема"><strong>QuaDRiGa</strong></td>
              <td data-label="Слой"><span class="tag">Радио</span></td>
              <td data-label="Что это">модель радиоканала</td>
            </tr>
            <tr data-layer-tags="RAN Радио">
              <td data-label="Тема"><strong>5G NTN</strong></td>
              <td data-label="Слой"><span class="tag">RAN + спутник</span></td>
              <td data-label="Что это">неземная сеть</td>
            </tr>
          </tbody>
        </table>
        <p>Список не случайный: он раскладывается по каркасу. Сначала каркас, потом каждый компонент на своё место.</p>

        <h2 id="pitfalls">Подводные камни</h2>
        <div class="pitfall-grid">
          <div class="pitfall-card">
            <span class="pitfall-num">01</span>
            <strong>«2G — нет интернета» — упрощение.</strong>
            <p>Пакетные данные были: GPRS, потом EDGE. Медленно, но не «ноль».</p>
          </div>
          <div class="pitfall-card">
            <span class="pitfall-num">02</span>
            <strong>RAN ≠ Core.</strong>
            <p>srsRAN 4G/OCUDU и Open5GS — разные звенья. Их соединяют, а не сравнивают «что лучше».</p>
          </div>
          <div class="pitfall-card">
            <span class="pitfall-num">03</span>
            <strong>5G NSA vs SA.</strong>
            <p>NSA — 5G-радио с опорой на 4G-ядро; SA — отдельное 5GC. Для лаборатории это критично.</p>
          </div>
          <div class="pitfall-card">
            <span class="pitfall-num">04</span>
            <strong>Control plane vs user plane.</strong>
            <p>Без этого различия логи и команды выглядят случайным набором.</p>
          </div>
        </div>

        <h2 id="terms">Термины</h2>
        <table class="responsive">
          <thead>
            <tr><th>Термин</th><th>Оригинал</th><th>Смысл</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Термин"><strong>UE</strong></td><td data-label="Оригинал">User Equipment</td><td data-label="Смысл">устройство</td></tr>
            <tr><td data-label="Термин"><strong>RAN</strong></td><td data-label="Оригинал">Radio Access Network</td><td data-label="Смысл">радиоучасток</td></tr>
            <tr><td data-label="Термин"><strong>Core</strong></td><td data-label="Оригинал">Core Network</td><td data-label="Смысл">ядро</td></tr>
            <tr><td data-label="Термин"><strong>eNB / gNB</strong></td><td data-label="Оригинал">evolved NodeB / next-gen NodeB</td><td data-label="Смысл">базовая станция 4G / 5G</td></tr>
            <tr><td data-label="Термин"><strong>EPC / 5GC</strong></td><td data-label="Оригинал">Evolved Packet Core / 5G Core</td><td data-label="Смысл">ядро 4G / 5G</td></tr>
            <tr><td data-label="Термин"><strong>CS / PS</strong></td><td data-label="Оригинал">Circuit Switched / Packet Switched</td><td data-label="Смысл">коммутация каналов / пакетов</td></tr>
            <tr><td data-label="Термин"><strong>Bearer / PDU session</strong></td><td data-label="Оригинал">—</td><td data-label="Смысл">сессия трафика в 4G / 5G</td></tr>
            <tr><td data-label="Термин"><strong>C-plane / U-plane</strong></td><td data-label="Оригинал">Control / User plane</td><td data-label="Смысл">сигнализация / трафик</td></tr>
          </tbody>
        </table>

        <h2 id="quiz">Интерактивный мини-квиз</h2>
        <div class="lesson-quiz-slot" data-lesson-quiz="lesson-01"></div>

        <h2 id="summary">Итог</h2>
        <ul>
          <li>Каркас: <strong>UE → RAN → Core → внешний мир</strong>.</li>
          <li>Поколения меняют радио, ядро и услуги, но не отменяют каркас.</li>
          <li>Все темы курса раскладываются по каркасу; дальше идём по слоям.</li>
        </ul>

        <div class="callout warn">
          <p class="label">Источники</p>
          <p>Материалы Тихвинского В. О. — со слов пользователя; условия использования и коммерция уточняются. Проверенные первоисточники: <a href="https://docs.srsran.com/projects/4g" target="_blank" rel="noopener">srsRAN 4G</a>, <a href="https://open5gs.org/open5gs/docs/" target="_blank" rel="noopener">Open5GS</a>, <a href="https://github.com/ocudu/ocudu" target="_blank" rel="noopener">OCUDU</a>. Ссылки на 3GPP добавляются после проверки.</p>
        </div>
      `,
      openQuestions: [
        {
          id: "l1-open-1",
          q: "Чем RAN отличается от Core? Одно предложение.",
          hint: "Раздели доступ к сети и управление сетью.",
          answer: "RAN доводит радио до устройства и управляет радиоресурсами. Core проверяет SIM, держит сессии и мобильность, выпускает трафик во внешние сети. RAN — доступ, Core — управление и выход."
        },
        {
          id: "l1-open-2",
          q: "Где в цепочке стоит Open5GS, а где srsRAN 4G? Что с чем соединяется?",
          hint: "Одно звено — радио, другое — ядро.",
          answer: "Open5GS — это Core: EPC для 4G, 5GC для 5G. srsRAN 4G — это 4G-стек: srsENB (RAN) и srsUE (сторона UE); его srsEPC в связке с Open5GS не нужен. srsENB соединяется с MME по S1-MME и с SGW по S1-U; PGW стоит за SGW и соединяется по S5/S8."
        },
        {
          id: "l1-open-3",
          q: "Почему «2G — нет интернета» — упрощение? Что там было вместо «нет»?",
          hint: "Вспомни GPRS и EDGE.",
          answer: "GPRS и EDGE давали пакетные данные: WAP, почту, медленный веб. «Нет интернета» — бытовое упрощение: не было привычного быстрого интернета, а не передачи данных вообще."
        }
      ],
      nextLesson: { id: "lesson-02", label: "Дальше: Занятие 02 «Сигналы и процессы» →" }
    },

    "lesson-02": {
      id: "lesson-02",
      num: "02",
      title: "Сигналы и процессы",
      lede: "Как биты превращаются в радиоволну: частота, модуляция, OFDM, MIMO — и почему без этого логи RAN читаются как шум.",
      chips: [
        { k: "Дата", v: "11.12.2026" },
        { k: "Редакция", v: "1" },
        { k: "Этап", v: "F" },
        { k: "Тема", v: "rad-003" }
      ],
      memo: "Сигнал — колебание во времени; спектр — оно же по частотам. Модуляция превращает биты в изменения несущей. OFDM режет широкий канал на много узких поднесущих, чтобы пережить многолучевость. MIMO добавляет антенны и пространственные слои. Шум, помехи и замирания решают, какая модуляция и какой MCS выживут.",
      why: "В логах srsRAN и OCUDU ты увидишь <code>PRB</code>, <code>MCS</code>, <code>rank</code>, <code>RSRP</code>, <code>SINR</code>, <code>SCS</code>, <code>bandwidth</code>. Без этой базы числа выглядят случайными: «почему скорость упала», «почему станция выбрала QPSK», «почему 5G в этом диапазоне работает иначе». Сигналы — фундамент для 4G/5G RAN: дальше эти же слова будут в конфигах и логах.",
      toc: [
        { id: "signal", title: "Сигнал: время и частота" },
        { id: "spectrum", title: "Спектр и полоса" },
        { id: "modulation", title: "Модуляция: биты на несущей" },
        { id: "ofdm", title: "OFDM: много поднесущих" },
        { id: "mimo", title: "MIMO: несколько антенн" },
        { id: "noise", title: "Шум, SINR и замирания" },
        { id: "ran", title: "Как это видно в RAN" },
        { id: "terms", title: "Термины" },
        { id: "quiz", title: "Интерактивный мини-квиз" },
        { id: "summary", title: "Итог" }
      ],
      bodyHtml: `
        <h2 id="signal">Сигнал: время и частота</h2>
        <p><strong>Сигнал</strong> — физическая величина, которая меняется во времени: напряжение на антенне, напряжённость электрического поля. Простейший сигнал — синусоида. У неё три параметра:</p>
        <ul>
          <li><strong>амплитуда</strong> — «высота» колебания;</li>
          <li><strong>частота</strong> <code>f</code> — сколько периодов в секунду, герцы;</li>
          <li><strong>фаза</strong> — с какого места начинается колебание.</li>
        </ul>

        <p>Период и частота связаны:</p>
        <pre><code>T = 1 / f</code></pre>
        <p>Если частота 100 МГц, период — 10 нс. Если 1 ГГц — 1 нс. Это масштаб, в котором работает радио: наносекунды.</p>

        <p>Длина волны:</p>
        <pre><code>λ = c / f,   c ≈ 3·10⁸ м/с</code></pre>

        <div class="sim-box" data-sim="wave-lab"></div>

        <table class="responsive">
          <thead>
            <tr><th>Частота</th><th>Длина волны</th><th>Бытовой ориентир</th></tr>
          </thead>
          <tbody>
            <tr>
              <td data-label="Частота"><strong>700 МГц</strong></td>
              <td data-label="Длина волны">≈ 43 см</td>
              <td data-label="Ориентир">низкий диапазон, лучше проходит сквозь стены</td>
            </tr>
            <tr>
              <td data-label="Частота"><strong>2,6 ГГц</strong></td>
              <td data-label="Длина волны">≈ 11,5 см</td>
              <td data-label="Ориентир">средний диапазон 4G/5G</td>
            </tr>
            <tr>
              <td data-label="Частота"><strong>3,5 ГГц</strong></td>
              <td data-label="Длина волны">≈ 8,6 см</td>
              <td data-label="Ориентир">основной 5G-диапазон в РФ и Европе</td>
            </tr>
            <tr>
              <td data-label="Частота"><strong>28 ГГц</strong></td>
              <td data-label="Длина волны">≈ 1,1 см</td>
              <td data-label="Ориентир">миллиметровый диапазон: много полосы, мало дальности</td>
            </tr>
          </tbody>
        </table>

        <p><strong>Интуиция.</strong> Низкая частота лучше огибает препятствия и дальше идёт, но для неё нужны большие антенны и обычно меньше свободной полосы. Высокая частота даёт широкие каналы и маленькие антенны, но быстрее затухает и хуже проходит через стены.</p>
        <p>Один и тот же сигнал можно смотреть двумя способами: <strong>во времени</strong> (осциллограмма) и <strong>по частотам</strong> (спектр). Это не два разных сигнала, а два представления одного.</p>

        <h2 id="spectrum">Спектр и полоса</h2>
        <p><strong>Спектр</strong> показывает, какие частоты есть в сигнале и с какой амплитудой. Чистая синусоида — одна узкая линия. Реальный модулированный сигнал занимает <strong>полосу</strong> — диапазон частот вокруг несущей.</p>
        <ul>
          <li><strong>Несущая</strong> <code>f_c</code> — центральная частота, на которую «садится» информация.</li>
          <li><strong>Полоса канала</strong> <code>B</code> — сколько частот отведено сигналу.</li>
          <li><strong>Гард-интервалы</strong> — пустые края полосы, чтобы не мешать соседним каналам.</li>
        </ul>
        <p>Чем шире полоса, тем больше данных можно передать за секунду — но тем больше шума попадает в приёмник и тем сложнее радио.</p>

        <table class="responsive">
          <thead>
            <tr><th>Система</th><th>Типичная полоса одного канала</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Система"><strong>LTE</strong></td><td data-label="Полоса">1,4 / 3 / 5 / 10 / 15 / 20 МГц</td></tr>
            <tr><td data-label="Система"><strong>5G NR, FR1</strong></td><td data-label="Полоса">до 100 МГц на несущую</td></tr>
            <tr><td data-label="Система"><strong>5G NR, FR2</strong></td><td data-label="Полоса">до 400 МГц на несущую</td></tr>
          </tbody>
        </table>

        <p><strong>PRB (Physical Resource Block)</strong> — минимальная «плитка» частоты и времени, которую планировщик выдаёт пользователю. В одном PRB 12 поднесущих. В LTE PRB занимает 180 кГц (12 × 15 кГц) и 0,5 мс. В 5G размер по частоте тот же — 12 поднесущих, а по времени зависит от нумерологии.</p>
        <p>В логе <code>PRB</code> — это не «скорость», а сколько частотных плиток выделено. Скорость ещё зависит от модуляции, кодирования, MIMO и числа пользователей.</p>

        <h2 id="modulation">Модуляция: биты на несущей</h2>
        <p><strong>Модуляция</strong> — способ наложить информацию на несущую. Менять можно амплитуду, частоту или фазу:</p>
        <ul>
          <li><strong>AM / FM</strong> — аналоговая модуляция: амплитуда или частота;</li>
          <li><strong>ASK / FSK / PSK</strong> — цифровые аналоги;</li>
          <li><strong>QAM</strong> — амплитуда и фаза одновременно. Именно QAM используют LTE и 5G для данных.</li>
        </ul>

        <p>QAM удобно рисовать <strong>созвездием</strong>: точки на плоскости, каждая точка — одно состояние сигнала (символ). Чем больше точек, тем больше бит в одном символе:</p>

        <div class="sim-box" data-sim="qam-lab"></div>

        <table class="responsive">
          <thead>
            <tr><th>Модуляция</th><th>Биты на символ</th><th>Точек</th><th>Когда выбирают</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Модуляция"><strong>QPSK</strong></td><td data-label="Биты">2</td><td data-label="Точек">4</td><td data-label="Когда">плохой SNR, дальняя граница соты</td></tr>
            <tr><td data-label="Модуляция"><strong>16-QAM</strong></td><td data-label="Биты">4</td><td data-label="Точек">16</td><td data-label="Когда">средний SNR</td></tr>
            <tr><td data-label="Модуляция"><strong>64-QAM</strong></td><td data-label="Биты">6</td><td data-label="Точек">64</td><td data-label="Когда">хороший SNR</td></tr>
            <tr><td data-label="Модуляция"><strong>256-QAM</strong></td><td data-label="Биты">8</td><td data-label="Точек">256</td><td data-label="Когда">очень хороший SNR, близко к станции</td></tr>
          </tbody>
        </table>

        <p>Формула скорости:</p>
        <pre><code>R_b = R_s · log₂(M)</code></pre>
        <p>где <code>R_s</code> — символьная скорость, <code>M</code> — число точек созвездия. Пример: 20 млн символов в секунду и 64-QAM дают 20 × 6 = 120 Мбит/с «сырых» бит. После кодирования и служебных данных полезная скорость будет ниже.</p>

        <div class="callout memo">
          <p class="label">Главный компромисс</p>
          <p>Чем выше порядок QAM, тем больше бит в символе, но тем плотнее точки и тем меньше расстояние между ними. Шум и помехи «смазывают» точки — при плохом SNR 256-QAM просто не декодируется. Поэтому станция не ставит максимальную модуляцию всегда: она подбирает <strong>MCS</strong> — modulation and coding scheme, комбинацию модуляции и скорости кода.</p>
        </div>

        <table class="responsive">
          <thead>
            <tr><th>Ситуация</th><th>Что выберет RAN</th><th>Почему</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Ситуация">SINR низкий, далеко от станции</td><td data-label="Выбор">QPSK, низкая кодовая скорость</td><td data-label="Почему">нужно выжить, а не ускориться</td></tr>
            <tr><td data-label="Ситуация">SINR средний</td><td data-label="Выбор">16-QAM или 64-QAM</td><td data-label="Почему">компромисс скорости и надёжности</td></tr>
            <tr><td data-label="Ситуация">SINR высокий, близко</td><td data-label="Выбор">256-QAM, высокая кодовая скорость</td><td data-label="Почему">можно передавать много бит</td></tr>
          </tbody>
        </table>

        <p>В LTE используют QPSK, 16-QAM и 64-QAM; в поздних версиях LTE появился 256-QAM вниз. В 5G NR вниз доступен 256-QAM, вверх — обычно 64-QAM, 256-QAM опционально. Точный набор зависит от возможностей UE и конфигурации.</p>

        <h2 id="ofdm">OFDM: много поднесущих</h2>
        <p>Представь один широкий канал с очень высокой символьной скоростью. В городе сигнал приходит к приёмнику несколькими путями: прямо, от дома, от машины. Копии опаздывают друг относительно друга — возникает <strong>межсимвольная интерференция (ISI)</strong>. Чем короче символ, тем сильнее его «съедает» эхо.</p>
        <p><strong>OFDM (Orthogonal Frequency-Division Multiplexing)</strong> решает это так:</p>
        <ol class="steps">
          <li><b>Делит широкий канал на много узких поднесущих.</b> Каждая несёт небольшую часть данных.</li>
          <li><b>Замедляет символ.</b> На одной поднесущей символ длиннее задержек многолучевости.</li>
          <li><b>Держит ортогональность.</b> При правильном разносе поднесущие не мешают друг другу.</li>
          <li><b>Выравнивает каждый подканал.</b> На приёме достаточно простого коэффициента-эквалайзера.</li>
        </ol>

        <p>Условие ортогональности:</p>
        <pre><code>Δf = 1 / T_u</code></pre>
        <p>где <code>Δf</code> — разнос поднесущих, <code>T_u</code> — полезная длительность символа. Если разнос меньше или больше, поднесущие «просочатся» друг в друга (ICI).</p>

        <p><strong>Циклический префикс (CP)</strong> — копия конца символа, добавленная в начало. Она принимает на себя хвост предыдущего символа от многолучевости. CP увеличивает длительность символа и съедает часть скорости, но без него OFDM в городе разваливается. В LTE нормальный CP — около 4,7 мкс, расширенный — 16,7 мкс; в 5G длительность зависит от нумерологии.</p>

        <h3>LTE и 5G в цифрах</h3>
        <table class="responsive">
          <thead>
            <tr><th>Параметр</th><th>LTE</th><th>5G NR</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Параметр">Разнос поднесущих</td><td data-label="LTE">15 кГц</td><td data-label="5G">15 · 2^μ кГц, μ = 0…4</td></tr>
            <tr><td data-label="Параметр">Полоса</td><td data-label="LTE">до 20 МГц</td><td data-label="5G">FR1 до 100 МГц, FR2 до 400 МГц</td></tr>
            <tr><td data-label="Параметр">Слот</td><td data-label="LTE">0,5 мс (RB)</td><td data-label="5G">1 / 2^μ мс</td></tr>
            <tr><td data-label="Параметр">PRB</td><td data-label="LTE">12 поднесущих × 0,5 мс</td><td data-label="5G">12 поднесущих × слот</td></tr>
          </tbody>
        </table>

        <div class="sim-box" data-sim="numerology-lab"></div>

        <p>Нумерология 5G:</p>
        <table class="responsive table-gen">
          <thead>
            <tr><th>μ</th><th>Разнос</th><th>Слот</th><th>Где используют</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="μ"><strong>0</strong></td><td data-label="Разнос">15 кГц</td><td data-label="Слот">1 мс</td><td data-label="Где">FR1, совместимость с LTE</td></tr>
            <tr><td data-label="μ"><strong>1</strong></td><td data-label="Разнос">30 кГц</td><td data-label="Слот">0,5 мс</td><td data-label="Где">FR1, типовой 5G</td></tr>
            <tr><td data-label="μ"><strong>2</strong></td><td data-label="Разнос">60 кГц</td><td data-label="Слот">0,25 мс</td><td data-label="Где">FR1/FR2</td></tr>
            <tr><td data-label="μ"><strong>3</strong></td><td data-label="Разнос">120 кГц</td><td data-label="Слот">0,125 мс</td><td data-label="Где">FR2</td></tr>
            <tr><td data-label="μ"><strong>4</strong></td><td data-label="Разнос">240 кГц</td><td data-label="Слот">0,0625 мс</td><td data-label="Где">FR2, широкие полосы</td></tr>
          </tbody>
        </table>

        <p>В LTE 20 МГц — это 100 PRB, то есть 1200 поднесущих и примерно 18 МГц занятой полосы; остальное — гард-интервалы и служебные сигналы.</p>
        <p><strong>Обратная сторона OFDM:</strong> высокий PAPR (пик-фактор), чувствительность к частотной ошибке и расход на CP. В 5G на восходящем канале можно использовать DFT-s-OFDM — вариант с меньшим PAPR, чтобы UE экономил энергию и дальше «дотягивался» до станции.</p>

        <h2 id="mimo">MIMO: несколько антенн</h2>
        <p><strong>MIMO (Multiple-Input Multiple-Output)</strong> — несколько антенн на передаче и приёме. Это не просто «больше антенн = больше скорость». Есть три разных выигрыша:</p>

        <table class="responsive">
          <thead>
            <tr><th>Техника</th><th>Что даёт</th><th>Чем платим</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Техника"><strong>Diversity</strong></td><td data-label="Что даёт">надёжность: одна и та же информация идёт разными путями</td><td data-label="Плата">нужны антенны и обработка</td></tr>
            <tr><td data-label="Техника"><strong>Spatial multiplexing</strong></td><td data-label="Что даёт">скорость: несколько независимых потоков в одной полосе</td><td data-label="Плата">нужен хороший канал и высокий SNR</td></tr>
            <tr><td data-label="Техника"><strong>Beamforming</strong></td><td data-label="Что даёт">дальность и качество: энергия фокусируется на UE</td><td data-label="Плата">нужны антенны и управление лучом</td></tr>
          </tbody>
        </table>

        <p>В MIMO появляется <strong>rank</strong> — число независимых пространственных слоёв. Для 2×2 максимум два слоя, но реально rank 2 получается не всегда: нужен достаточно богатый многолучёвостью канал и хороший SNR. Поэтому 2×2 MIMO не гарантирует двукратную скорость.</p>
        <p>В 5G используют <strong>massive MIMO</strong>: десятки антенн на станции, узкие лучи, управление лучом. В логах появляются <code>rank</code>, <code>layers</code>, <code>PMI</code>, <code>RI</code>, <code>CQI</code> — это всё про то, сколько потоков и какой канал увидела станция.</p>

        <h2 id="noise">Шум, SINR и замирания</h2>
        <p>На приёмник действуют:</p>
        <ul>
          <li><strong>тепловой шум</strong> — случайные колебания электронов;</li>
          <li><strong>помехи</strong> — соседние соты, другие пользователи;</li>
          <li><strong>замирания</strong> — сигнал то усиливается, то проваливается.</li>
        </ul>

        <p><strong>SNR</strong> — отношение сигнала к шуму. <strong>SINR</strong> — сигнал к шуму плюс помехи; в сотовой сети именно SINR ближе к реальности.</p>
        <p>Теоретический предел скорости:</p>
        <pre><code>C = B · log₂(1 + SINR)</code></pre>
        <p>Ёмкость растёт с полосой линейно, а с SINR — логарифмически. Поэтому удвоить полосу проще, чем бесконечно поднимать мощность.</p>

        <div class="sim-box" data-sim="shannon-lab"></div>

        <table class="responsive">
          <thead>
            <tr><th>Что происходит</th><th>Как проявляется</th><th>Что делает RAN</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Явление"><strong>Path loss</strong></td><td data-label="Проявление">сигнал слабеет с расстоянием</td><td data-label="Реакция">повышает мощность, меняет луч, готовит handover</td></tr>
            <tr><td data-label="Явление"><strong>Shadowing</strong></td><td data-label="Проявление">здание «закрыло» соту</td><td data-label="Реакция">выбирает другую соту или луч</td></tr>
            <tr><td data-label="Явление"><strong>Multipath fading</strong></td><td data-label="Проявление">быстрые провалы при движении</td><td data-label="Реакция">MIMO, HARQ, адаптация MCS</td></tr>
            <tr><td data-label="Явление"><strong>Interference</strong></td><td data-label="Проявление">соседняя сота даёт помеху</td><td data-label="Реакция">меняет частоту, луч, мощность</td></tr>
          </tbody>
        </table>

        <p><strong>Link adaptation.</strong> Станция измеряет качество канала (CQI/SINR) и выбирает MCS. Упал SINR — MCS снижается, модуляция становится грубее, но связь не рвётся. Вырос SINR — можно вернуть 256-QAM и высокую скорость.</p>
        <div class="callout warn">
          <p class="label">Не путать</p>
          <p><code>RSRP</code> — это мощность принятого опорного сигнала, а <code>SINR</code> — качество. Высокий RSRP при плохом SINR не даёт скорости: ты можешь быть близко к станции, но тонуть в помехах.</p>
        </div>

        <h2 id="ran">Как это видно в RAN</h2>
        <p>Вот цепочка, которую описывают эти термины:</p>
        <div class="flow" role="img" aria-label="Цепочка передачи: биты проходят кодирование, модуляцию QAM, OFDM, антенну и радиоканал, затем приём">
          <div class="node"><b>Биты</b><span>0 и 1</span></div>
          <div class="link"><span>код</span></div>
          <div class="node"><b>Модуляция</b><span>QAM</span></div>
          <div class="link"><span>символы</span></div>
          <div class="node"><b>OFDM</b><span>поднесущие</span></div>
          <div class="link"><span>радио</span></div>
          <div class="node"><b>Антенна</b><span>TX / RX</span></div>
          <div class="link"><span>канал</span></div>
          <div class="node"><b>Приём</b><span>шум · эхо</span></div>
        </div>

        <div class="sim-box" data-sim="ran-log-lab"></div>

        <table class="responsive">
          <thead>
            <tr><th>Метрика в логе</th><th>Что означает</th><th>На что смотреть</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Метрика"><code>bandwidth</code></td><td data-label="Смысл">ширина канала</td><td data-label="Взгляд">сколько полосы реально выделено</td></tr>
            <tr><td data-label="Метрика"><code>PRB</code></td><td data-label="Смысл">число ресурсных блоков</td><td data-label="Взгляд">сколько частотных плиток дали пользователю</td></tr>
            <tr><td data-label="Метрика"><code>SCS</code></td><td data-label="Смысл">разнос поднесущих</td><td data-label="Взгляд">какая нумерология: 15/30/60 кГц</td></tr>
            <tr><td data-label="Метрика"><code>MCS</code></td><td data-label="Смысл">модуляция + код</td><td data-label="Взгляд">насколько агрессивно станция передаёт</td></tr>
            <tr><td data-label="Метрика"><code>rank</code> / <code>layers</code></td><td data-label="Смысл">число MIMO-слоёв</td><td data-label="Взгляд">сколько независимых потоков идёт</td></tr>
            <tr><td data-label="Метрика"><code>RSRP</code></td><td data-label="Смысл">мощность опорного сигнала</td><td data-label="Взгляд">насколько громко слышно станцию</td></tr>
            <tr><td data-label="Метрика"><code>SINR</code></td><td data-label="Смысл">сигнал / (шум + помехи)</td><td data-label="Взгляд">насколько чистый канал</td></tr>
            <tr><td data-label="Метрика"><code>BLER</code></td><td data-label="Смысл">доля ошибочных блоков</td><td data-label="Взгляд">как часто срабатывает HARQ</td></tr>
          </tbody>
        </table>

        <p><strong>Сценарий.</strong> В логе было <code>SINR 20 дБ, MCS 27, rank 2</code>. Потом стало <code>SINR 2 дБ, MCS 9, rank 1</code>. Это не «сломался 5G»: ухудшился канал, станция перешла на более устойчивую модуляцию и один слой. Если SINR восстановится, MCS и rank вернутся.</p>

        <h2 id="terms">Термины</h2>
        <table class="responsive">
          <thead>
            <tr><th>Термин</th><th>Оригинал</th><th>Смысл</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Термин"><strong>Сигнал</strong></td><td data-label="Оригинал">signal</td><td data-label="Смысл">изменение величины во времени</td></tr>
            <tr><td data-label="Термин"><strong>Спектр</strong></td><td data-label="Оригинал">spectrum</td><td data-label="Смысл">разложение сигнала по частотам</td></tr>
            <tr><td data-label="Термин"><strong>Полоса</strong></td><td data-label="Оригинал">bandwidth</td><td data-label="Смысл">диапазон частот канала</td></tr>
            <tr><td data-label="Термин"><strong>Несущая</strong></td><td data-label="Оригинал">carrier</td><td data-label="Смысл">центральная частота модуляции</td></tr>
            <tr><td data-label="Термин"><strong>Модуляция</strong></td><td data-label="Оригинал">modulation</td><td data-label="Смысл">перенос бит на несущую</td></tr>
            <tr><td data-label="Термин"><strong>Созвездие</strong></td><td data-label="Оригинал">constellation</td><td data-label="Смысл">точки-состояния QAM</td></tr>
            <tr><td data-label="Термин"><strong>OFDM</strong></td><td data-label="Оригинал">Orthogonal Frequency-Division Multiplexing</td><td data-label="Смысл">много ортогональных поднесущих</td></tr>
            <tr><td data-label="Термин"><strong>Поднесущая</strong></td><td data-label="Оригинал">subcarrier</td><td data-label="Смысл">узкий частотный канал внутри OFDM</td></tr>
            <tr><td data-label="Термин"><strong>CP</strong></td><td data-label="Оригинал">cyclic prefix</td><td data-label="Смысл">защитная копия конца символа</td></tr>
            <tr><td data-label="Термин"><strong>MIMO</strong></td><td data-label="Оригинал">Multiple-Input Multiple-Output</td><td data-label="Смысл">несколько антенн на TX и RX</td></tr>
            <tr><td data-label="Термин"><strong>SNR / SINR</strong></td><td data-label="Оригинал">signal-to-noise / signal-to-interference-plus-noise ratio</td><td data-label="Смысл">качество канала</td></tr>
            <tr><td data-label="Термин"><strong>Замирания</strong></td><td data-label="Оригинал">fading</td><td data-label="Смысл">случайные провалы сигнала</td></tr>
            <tr><td data-label="Термин"><strong>MCS</strong></td><td data-label="Оригинал">modulation and coding scheme</td><td data-label="Смысл">модуляция + скорость кода</td></tr>
            <tr><td data-label="Термин"><strong>PRB</strong></td><td data-label="Оригинал">physical resource block</td><td data-label="Смысл">плитка частоты и времени</td></tr>
          </tbody>
        </table>

        <h2 id="quiz">Интерактивный мини-квиз</h2>
        <div class="lesson-quiz-slot" data-lesson-quiz="lesson-02"></div>

        <h2 id="summary">Итог</h2>
        <ul>
          <li>Сигнал можно смотреть во времени и в частотной области; полоса — это ресурс.</li>
          <li>Модуляция превращает биты в символы; QAM даёт больше бит, но требует лучшего SNR.</li>
          <li>OFDM борется с многолучевостью за счёт многих медленных поднесущих и CP.</li>
          <li>MIMO добавляет надёжность, скорость или дальность — но не бесплатно.</li>
          <li><code>SINR</code>, <code>MCS</code> и <code>rank</code> в логах — одна история: канал, адаптация и компромисс.</li>
          <li>Дальше эти понятия понадобятся в srsRAN 4G, OCUDU и QuaDRiGa.</li>
        </ul>

        <div class="callout warn">
          <p class="label">Источники</p>
          <p>3GPP TS 36.211 (LTE, physical channels and modulation), 3GPP TS 38.211 (NR, physical channels and modulation), <a href="https://docs.srsran.com/" target="_blank" rel="noopener">srsRAN Project documentation</a>, <a href="https://open5gs.org/open5gs/docs/" target="_blank" rel="noopener">Open5GS documentation</a>. Базовые определения сигналов, спектра и модуляции — стандартный курс цифровой связи (например, Proakis, «Digital Communications»); конкретные страницы уточняются. Точные значения CP, полос и MCS зависят от конфигурации и релиза.</p>
        </div>
      `,
      openQuestions: [
        {
          id: "l2-open-1",
          q: "Сигнал имеет частоту 100 МГц. Чему равен период? Одно число.",
          hint: "Используй T = 1 / f и переведи МГц в герцы.",
          answer: "T = 1 / f = 1 / (100·10⁶) = 10⁻⁸ с = 10 нс."
        },
        {
          id: "l2-open-2",
          q: "Почему 256-QAM требует лучшего SNR, чем QPSK? Объясни через созвездие.",
          hint: "Сравни расстояние между соседними точками.",
          answer: "У 256-QAM 256 точек, они стоят плотнее; расстояние между соседними точками меньше. Шум быстро «сдвигает» точку в чужую — нужен более высокий SNR."
        },
        {
          id: "l2-open-3",
          q: "Зачем OFDM делит широкий канал на много поднесущих? Назови две причины.",
          hint: "Одна причина — длина символа, вторая — сложность приёма.",
          answer: "Во-первых, символ на каждой поднесущей длиннее, поэтому многолучевость не съедает его так сильно. Во-вторых, каждый подканал можно выровнять простым эквалайзером. Ортогональность не даёт поднесущим мешать друг другу."
        },
        {
          id: "l2-open-4",
          q: "Что делает циклический префикс и чем за него платят?",
          hint: "Это копия конца символа в начале.",
          answer: "CP — копия конца символа в начале. Он принимает на себя задержанные копии от многолучевости и сохраняет ортогональность. Плата — дополнительная длительность, то есть потеря скорости."
        },
        {
          id: "l2-open-5",
          q: "2×2 MIMO всегда удваивает скорость? Почему да или нет?",
          hint: "Вспомни rank и качество канала.",
          answer: "Нет. Нужен канал с достаточным rank (два независимых пути), хороший SNR и корректная обработка. Иначе второй слой не отделится, и выигрыша не будет."
        },
        {
          id: "l2-open-6",
          q: "В логе SINR упал, MCS снизился. Это обрыв связи? Что произошло?",
          hint: "Станция подстраивается под канал.",
          answer: "Нет, это link adaptation: станция увидела ухудшение канала и выбрала более устойчивую модуляцию/кодирование. Связь может продолжать работать, просто медленнее."
        },
        {
          id: "l2-open-7",
          q: "Станция работает на 3,5 ГГц. Какая примерно длина волны? Проверь формулу.",
          hint: "c ≈ 3·10⁸ м/с.",
          answer: "λ = c / f = 3·10⁸ / 3,5·10⁹ ≈ 0,086 м ≈ 8,6 см."
        }
      ],
      prevLesson: { id: "lesson-01", label: "← Занятие 01 «Карта сети 2G–5G»" }
    }
  },

  /* ========================================================================
     ИНТЕРАКТИВНЫЕ ТЕСТЫ (MCQ + Расчёты + Диагностика логов)
     ======================================================================== */
  quizzes: {
    "lesson-01": {
      id: "lesson-01",
      title: "Тест · Занятие 01: Карта сети 2G–5G",
      desc: "Проверка понимания каркаса мобильной сети, плоскостей C/U-plane, поколений 2G–5G и роли srsRAN / Open5GS / OCUDU / IMS.",
      questions: [
        {
          id: "q1-1",
          type: "mcq",
          q: "Какой правильный порядок звеньев в каркасе любой мобильной сети?",
          options: [
            "UE → Core → RAN → Внешний мир",
            "UE → RAN → Core → Внешний мир",
            "UE → IMS → RAN → Core",
            "RAN → UE → Core → PSTN"
          ],
          correct: 1,
          explanation: "Каркас неизменен для 2G–5G: устройство (UE) по радио подключается к радиосети (RAN), далее по транспорту к ядру (Core), а ядро выпускает трафик во внешний мир (интернет/PSTN)."
        },
        {
          id: "q1-2",
          type: "mcq",
          q: "За что отвечает RAN, а за что Core?",
          options: [
            "RAN аутентифицирует SIM, а Core управляет радиоресурсами",
            "RAN и Core выполняют одинаковые функции, но на разных частотах",
            "RAN — это радиодоступ и радиоресурсы, а Core — SIM-аутентификация, сессии, мобильность и выход наружу",
            "RAN отвечает только за голос, а Core — только за интернет"
          ],
          correct: 2,
          explanation: "RAN — «вахта и лифт» (радиоучасток и базовая станция), Core — «администрация» (проверка пропуска/SIM, сессии и соединение с внешними сетями)."
        },
        {
          id: "q1-3",
          type: "mcq",
          q: "Ты открываешь сайт в браузере, и в этот момент едешь на машине и переключаешься на другую соту. Какие плоскости задействованы?",
          options: [
            "И сайт, и переключение идут по User plane",
            "Сайт (DNS/HTTP) идёт по User plane, а решение о переключении (handover) — по Control plane",
            "DNS идёт по Control plane, а HTTP и handover — по User plane",
            "Всё идёт по Control plane, пока не завершится handover"
          ],
          correct: 1,
          explanation: "User plane («багаж») переносит сам пользовательский трафик (DNS, HTTP, видео), а Control plane («паспортный контроль») ведёт сигнализацию и управляет переключением между сотами."
        },
        {
          id: "q1-4",
          type: "mcq",
          q: "Как называются базовая станция и ядро в 4G LTE и в 5G SA соответственно?",
          options: [
            "4G: NodeB + EPC · 5G: eNB + 5GC",
            "4G: BTS + CS/PS · 5G: gNB + EPC",
            "4G: eNB + EPC · 5G: gNB + 5GC",
            "4G: eNB + SBA · 5G: RNC + 5GC"
          ],
          correct: 2,
          explanation: "В 4G: радио — eNB (evolved NodeB), ядро — EPC (all-IP). В 5G: радио — gNB (часто разделённый на CU/DU), ядро — 5GC (Service-Based Architecture)."
        },
        {
          id: "q1-5",
          type: "mcq",
          q: "Чем отличается 5G NSA от 5G SA?",
          options: [
            "NSA работает только со спутниками, а SA — на земле",
            "NSA использует 5G-радио с опорой на 4G-ядро (EPC), а SA имеет собственное 5G-ядро (5GC)",
            "NSA поддерживает только голос, а SA — только данные",
            "NSA — это старое название LTE, а SA — полноценный 4G"
          ],
          correct: 1,
          explanation: "Non-Standalone (NSA) опирается на 4G-якорь и EPC (голос обычно идёт через VoLTE). Standalone (SA) использует полноценное ядро 5GC (SBA) и голос VoNR."
        },
        {
          id: "q1-6",
          type: "mcq",
          q: "Как правильно связать srsRAN 4G и Open5GS на учебном стенде?",
          options: [
            "Сравнить их и выбрать что-то одно, потому что они дублируют друг друга",
            "Использовать Open5GS как ядро (EPC), а из srsRAN 4G взять srsENB (RAN) и srsUE; встроенный srsEPC при этом не нужен",
            "Использовать Open5GS как радиосеть, а srsRAN 4G как ядро",
            "Соединить srsUE напрямую с PGW, минуя srsENB и MME"
          ],
          correct: 1,
          explanation: "RAN ≠ Core. Open5GS выступает ядром (EPC), а srsRAN 4G даёт базовую станцию srsENB и клиент srsUE. srsENB подключается к MME (S1-MME) и SGW (S1-U)."
        },
        {
          id: "q1-7",
          type: "mcq",
          q: "Что такое IMS в архитектуре мобильной сети?",
          options: [
            "Отдельное обязательное звено между UE и RAN",
            "Замена ядра 5GC для работы интернета",
            "Голосовая надстройка над пакетной сетью (VoLTE / VoNR), а не отдельное базовое звено каркаса",
            "Модель расчёта радиоканала в помещениях"
          ],
          correct: 2,
          explanation: "В 4G и 5G нет отдельного CS-канала для голоса — голос передаётся пакетами через надстройку IMS (в лаборатории — IMS4G)."
        },
        {
          id: "q1-8",
          type: "mcq",
          q: "Почему утверждение «в 2G не было интернета» считается упрощением?",
          options: [
            "В 2G уже работал полноценный LTE",
            "В 2G были технологии пакетной передачи данных GPRS и EDGE (WAP, почта, медленный веб)",
            "В 2G интернет работал через WiMAX",
            "В 2G данные передавались со скоростью 100 Мбит/с"
          ],
          correct: 1,
          explanation: "Ядро 2G включало CS + PS (GPRS/EDGE). Не было привычного быстрого мобильного интернета, но пакетная передача данных существовала."
        },
        {
          id: "q1-9",
          type: "mcq",
          q: "Как называется пользовательская сессия трафика, которая создаётся на шаге 3 пути пакета?",
          options: [
            "В 4G — bearer, в 5G — PDU session",
            "В 4G — PDU session, в 5G — CS-канал",
            "В обоих поколениях — только SMS-туннель",
            "В 4G — handover, в 5G — slicing"
          ],
          correct: 0,
          explanation: "После установления радиосоединения и аутентификации SIM создаётся сессия: bearer в 4G EPC или PDU session в 5G 5GC."
        },
        {
          id: "q1-10",
          type: "mcq",
          q: "Какое утверждение верно для инструментов курса OCUDU и QuaDRiGa?",
          options: [
            "Оба инструмента — это открытые ядра Core Network",
            "OCUDU — 5G RAN (CU/DU, преемник srsRAN Project), а QuaDRiGa — модель радиоканала",
            "OCUDU — голосовая надстройка IMS, а QuaDRiGa — базовые станции 2G",
            "Оба инструмента используются только для 2G GSM"
          ],
          correct: 1,
          explanation: "OCUDU сидит в слое RAN (5G CU/DU), а QuaDRiGa — на физическом уровне радиоканала (моделирование распространения волн)."
        }
      ]
    },

    "lesson-02": {
      id: "lesson-02",
      title: "Тест · Занятие 02: Сигналы и процессы",
      desc: "Частота, длина волны, PRB, QAM-созвездия, OFDM, циклический префикс, нумерология 5G, MIMO и формула Шеннона.",
      questions: [
        {
          id: "q2-1",
          type: "numeric",
          q: "Сигнал имеет частоту f = 100 МГц. Чему равен период T в наносекундах (нс)? Введи одно число.",
          placeholder: "Введи число…",
          unit: "нс",
          answer: 10,
          tolerance: 0.05,
          explanation: "T = 1 / f = 1 / (100 · 10⁶ Гц) = 10⁻⁸ с = 10 нс."
        },
        {
          id: "q2-2",
          type: "numeric",
          q: "Базовая станция 5G работает на частоте 3,5 ГГц. Чему примерно равна длина волны λ в сантиметрах (см)? (c ≈ 3·10⁸ м/с, округли до десятых)",
          placeholder: "Введи число…",
          unit: "см",
          answer: 8.6,
          tolerance: 0.15,
          explanation: "λ = c / f = 3·10⁸ / (3,5·10⁹) ≈ 0,0857 м ≈ 8,6 см."
        },
        {
          id: "q2-3",
          type: "mcq",
          q: "Какой диапазон лучше проходит сквозь бетонные стены и дальше «бьёт», но даёт меньше свободной полосы?",
          options: [
            "28 ГГц (mmWave, λ ≈ 1,1 см)",
            "3,5 ГГц (C-band, λ ≈ 8,6 см)",
            "700 МГц (низкий диапазон, λ ≈ 43 см)",
            "Все частоты проходят стены одинаково"
          ],
          correct: 2,
          explanation: "Чем ниже частота (длиннее волна), тем лучше радиоволна огибает препятствия и проникает через стены, но тем крупнее антенны и уже доступная полоса."
        },
        {
          id: "q2-4",
          type: "mcq",
          q: "Сколько бит несёт один символ в 64-QAM и сколько «сырых» Мбит/с получится при символьной скорости 20 млн символов/с?",
          options: [
            "4 бита/символ → 80 Мбит/с",
            "6 бит/символ → 120 Мбит/с",
            "8 бит/символ → 160 Мбит/с",
            "64 бита/символ → 1280 Мбит/с"
          ],
          correct: 1,
          explanation: "log₂(64) = 6 бит на символ. По формуле R_b = R_s · log₂(M) получаем 20 · 6 = 120 Мбит/с сырых бит (до учёта кодирования и служебных данных)."
        },
        {
          id: "q2-5",
          type: "mcq",
          q: "Почему станция не использует 256-QAM постоянно для всех абонентов?",
          options: [
            "256-QAM запрещён в 5G NR",
            "Точки в созвездии 256-QAM расположены очень плотно — при низком SINR шум «смазывает» их в соседние состояния, и приёмник не может декодировать данные",
            "256-QAM работает только на частоте 700 МГц",
            "256-QAM тратит слишком много PRB"
          ],
          correct: 1,
          explanation: "Главный компромисс: выше порядок QAM → больше бит на символ, но меньше расстояние между точками созвездия → выше требования к SINR."
        },
        {
          id: "q2-6",
          type: "mcq",
          q: "Что такое PRB (Physical Resource Block) в LTE и 5G?",
          options: [
            "Показатель мощности сигнала в дБм",
            "Минимальная «плитка» частоты и времени (12 поднесущих по частоте), которую планировщик выделяет пользователю",
            "Максимальная скорость интернета в Мбит/с",
            "Защитная копия конца OFDM-символа"
          ],
          correct: 1,
          explanation: "PRB — это 12 поднесущих по частоте (в LTE: 12 × 15 кГц = 180 кГц и 0,5 мс по времени). В логе PRB показывает объём выделенного ресурса, а не саму скорость."
        },
        {
          id: "q2-7",
          type: "mcq",
          q: "Как именно OFDM борется с многолучевостью и межсимвольной интерференцией (ISI)?",
          options: [
            "Уменьшает длительность символа до 1 нс",
            "Делит широкий канал на множество узких ортогональных поднесущих, делая символ длиннее задержек эха, и добавляет циклический префикс (CP)",
            "Отключает все антенны, кроме одной",
            "Переводит передачу в аналоговый режим FM"
          ],
          correct: 1,
          explanation: "Узкие поднесущие замедляют символ (он становится длиннее эха многолучевости), CP поглощает хвост предыдущего символа, а условие Δf = 1/T_u сохраняет ортогональность."
        },
        {
          id: "q2-8",
          type: "mcq",
          q: "Чем мы платим за добавление циклического префикса (CP) в OFDM?",
          options: [
            "Потерей ортогональности поднесущих",
            "Увеличением длительности символа, то есть частью полезной скорости передачи",
            "Невозможностью использовать QAM",
            "Снижением мощности антенны вдвое"
          ],
          correct: 1,
          explanation: "CP — это копия конца символа в начале. Он тратит эфирное время на защиту от многолучевости, слегка снижая скорость, но без него OFDM в городе разваливается."
        },
        {
          id: "q2-9",
          type: "mcq",
          q: "В 5G NR выбрана типовая нумерология μ = 1 (FR1). Чему равны разнос поднесущих (SCS) и длительность слота?",
          options: [
            "SCS = 15 кГц, слот = 1 мс",
            "SCS = 30 кГц, слот = 0,5 мс",
            "SCS = 60 кГц, слот = 0,25 мс",
            "SCS = 120 кГц, слот = 0,125 мс"
          ],
          correct: 1,
          explanation: "SCS = 15 · 2^μ кГц = 15 · 2 = 30 кГц; длительность слота = 1 / 2^μ мс = 0,5 мс."
        },
        {
          id: "q2-10",
          type: "mcq",
          q: "Зачем в 5G на восходящем канале (uplink) иногда используют DFT-s-OFDM вместо обычного OFDM?",
          options: [
            "Чтобы увеличить число поднесущих до миллиона",
            "Чтобы снизить пик-фактор (PAPR), экономить батарею UE и увеличить дальность до базовой станции",
            "Потому что обычный OFDM не работает на приём на базовой станции",
            "Чтобы убрать необходимость в антеннах"
          ],
          correct: 1,
          explanation: "У классического OFDM высокий PAPR, что нагружает усилитель телефона. DFT-s-OFDM снижает PAPR, помогая UE экономить энергию и дальше «дотягиваться» до БС."
        },
        {
          id: "q2-11",
          type: "mcq",
          q: "Всегда ли система 2×2 MIMO удваивает скорость передачи?",
          options: [
            "Да, две антенны всегда строго умножают скорость на 2",
            "Нет: для rank 2 нужен канал с достаточной многолучевостью (два независимых пути) и хороший SNR",
            "Да, но только при использовании QPSK",
            "Нет, 2×2 MIMO вообще не увеличивает скорость, а только дальность"
          ],
          correct: 1,
          explanation: "Spatial multiplexing даёт выигрыш в скорости только при хорошем SNR и достаточном rank (независимых путях). В плохих условиях система падает на rank 1 или diversity."
        },
        {
          id: "q2-12",
          type: "mcq",
          q: "Согласно формуле Шеннона C = B · log₂(1 + SINR), что эффективнее для резкого роста пропускной способности?",
          options: [
            "Увеличивать полосу B (рост линейный), чем бесконечно поднимать мощность передатчика (рост от SINR логарифмический)",
            "Увеличивать мощность передатчика, потому что от SINR скорость растёт квадратично",
            "Сужать полосу B, чтобы уменьшить число PRB",
            "Полоса B вообще не влияет на предел Шеннона"
          ],
          correct: 0,
          explanation: "Удвоение полосы B напрямую удваивает предел C, тогда как рост SINR даёт всё меньший прирост из-за логарифма."
        }
      ]
    },

    "cases": {
      id: "cases",
      title: "Кейсы · Диагностика логов RAN и стенда",
      desc: "Практические инженерные задачи: читай реальные метрики из логов srsRAN / OCUDU / Open5GS и определяй, что происходит в сети.",
      questions: [
        {
          id: "qc-1",
          type: "mcq",
          q: "Лог gNB: раньше было `SINR 20 дБ, MCS 27, rank 2`, а через 3 секунды стало `SINR 2 дБ, MCS 9, rank 1`. Что произошло?",
          options: [
            "Сломался 5G-модем или упало ядро Open5GS",
            "Сработала нормальная адаптация канала (link adaptation): из-за ухудшения SINR станция снизила MCS и перешла на 1 MIMO-слой, чтобы не разорвать связь",
            "Кончился баланс на SIM-карте",
            "Устройство переключилось в 2G GSM"
          ],
          correct: 1,
          explanation: "Это классическая работа link adaptation: при падении SINR станция жертвует скоростью (ниже MCS, 1 слой), чтобы удержать BLER под контролем и сохранить соединение."
        },
        {
          id: "qc-2",
          type: "mcq",
          q: "На стенде телефон лежит в 5 метрах от базовой станции. В логе `RSRP = -68 дБм` (отличная мощность!), но `SINR = -1 дБ` и скорость мизерная. В чём причина?",
          options: [
            "Слишком маленькая длина волны",
            "Высокий RSRP показывает громкость сигнала, но низкий SINR говорит о сильных помехах (интерференции) от соседней соты или другого источника на той же частоте",
            "RSRP всегда должен быть положительным числом",
            "Это означает, что включён режим 256-QAM"
          ],
          correct: 1,
          explanation: "RSRP ≠ SINR! Можно стоять прямо под вышкой с громким сигналом, но «тонуть в помехах» — тогда SINR низкий, и скорость падает."
        },
        {
          id: "qc-3",
          type: "mcq",
          q: "Инженер поднимает 4G-стенд: Open5GS + srsRAN 4G. Он запустил `open5gs-mmed`, `sgw`, `pgw`, а ещё заодно запустил `srsepc` из srsRAN 4G — и всё конфликтует. Что он сделал не так?",
          options: [
            "Нужно было запускать только srsepc и не запускать srsENB",
            "Он запустил два ядра (EPC) одновременно: в связке с Open5GS встроенный srsEPC не нужен, от srsRAN 4G берут srsENB и srsUE",
            "Open5GS не поддерживает 4G, только 5G",
            "srsENB не умеет работать с MME по S1-MME"
          ],
          correct: 1,
          explanation: "Open5GS уже реализует EPC (ядро 4G). От srsRAN 4G в такой связке используют srsENB (RAN) и srsUE (UE), подключая srsENB к Open5GS MME по S1-MME и SGW по S1-U."
        },
        {
          id: "qc-4",
          type: "mcq",
          q: "В логе выросла метрика `BLER` (доля ошибочных блоков) до 35%. Какой механизм первым начнёт активно срабатывать на радиоучастке?",
          options: [
            "Переаутентификация SIM-карты в Core",
            "Повторные передачи HARQ и последующее снижение MCS со стороны планировщика",
            "Переход с IPv4 на PSTN",
            "Отключение циклического префикса CP"
          ],
          correct: 1,
          explanation: "BLER напрямую показывает долю ошибочных транспортных блоков и то, как часто срабатывает HARQ. При высоком BLER станция также понизит MCS."
        },
        {
          id: "qc-5",
          type: "mcq",
          q: "Абонент в сети 5G NSA пытается позвонить голосом, но на стенде поднят только 5G-радиоучасток без IMS на LTE-якоре. Почему звонок не проходит?",
          options: [
            "В 5G вообще не бывает голосовой связи",
            "В 5G NSA голос обычно идёт через VoLTE (IMS) на LTE-якоре; без IMS (или CSFB) голосовой вызов некуда маршрутизировать",
            "Для голоса в 5G обязательно нужен GPRS",
            "Голос требует нумерологию μ = 4"
          ],
          correct: 1,
          explanation: "В 5G SA используется VoNR через IMS, а в 5G NSA — обычно VoLTE через IMS на LTE-якоре."
        },
        {
          id: "qc-6",
          type: "mcq",
          q: "В логе LTE 20 МГц ты видишь `PRB = 100`, но скорость всё равно невысокая. Почему так может быть?",
          options: [
            "100 PRB — это минимально возможное значение, нужно 1000 PRB",
            "PRB показывает только количество выделенных частотных плиток; итоговая скорость также зависит от MCS (модуляции и кода) и MIMO rank",
            "В полосе 20 МГц LTE не бывает 100 PRB",
            "PRB отвечает только за Control plane"
          ],
          correct: 1,
          explanation: "В LTE 20 МГц максимум — 100 PRB (1200 поднесущих ≈ 18 МГц). Если выделены все 100 PRB, но из-за плохого SINR стоит QPSK (низкий MCS) и rank 1, скорость будет небольшой."
        }
      ]
    }
  },

  /* ========================================================================
     МИНИ-ИГРЫ НА СОПОСТАВЛЕНИЕ
     ======================================================================== */
  matchingGames: [
    {
      id: "match-stack",
      title: "Раскладка по каркасу",
      desc: "Определи, к какому слою архитектуры относится каждый инструмент или технология курса.",
      categories: ["RAN", "Core", "IMS", "Радио"],
      items: [
        { label: "Open5GS", target: "Core", hint: "Открытое ядро: EPC для 4G, 5GC для 5G" },
        { label: "OCUDU", target: "RAN", hint: "5G CU/DU, преемник srsRAN Project" },
        { label: "IMS4G / VoLTE", target: "IMS", hint: "Голосовая надстройка над пакетной сетью" },
        { label: "QuaDRiGa", target: "Радио", hint: "Модель распространения радиоканала" },
        { label: "WiMAX", target: "RAN", hint: "Альтернативный радиостандарт доступа" },
        { label: "srsENB (srsRAN 4G)", target: "RAN", hint: "Базовая станция 4G LTE" },
        { label: "5GC (SBA)", target: "Core", hint: "Сервис-ориентированное ядро 5G" }
      ]
    },
    {
      id: "match-gen",
      title: "Поколения 2G–5G",
      desc: "Соотнеси термины и ключевые компоненты с их поколением мобильной связи.",
      categories: ["2G", "3G", "4G", "5G"],
      items: [
        { label: "BTS + BSC, GPRS/EDGE", target: "2G", hint: "GSM: цифровой голос и первые пакетные данные" },
        { label: "NodeB + RNC (UMTS/WCDMA)", target: "3G", hint: "CS + PS, мобильный интернет для масс" },
        { label: "eNB + EPC (all-IP), VoLTE", target: "4G", hint: "LTE: всё перешло в IP" },
        { label: "gNB (CU/DU) + 5GC (SBA), VoNR", target: "5G", hint: "NR: slicing, low latency, разные типы трафика" },
        { label: "Bearer + 15 кГц фиксированный SCS", target: "4G", hint: "Сессия трафика и фиксированная сетка LTE" },
        { label: "PDU session + нумерология μ = 0…4", target: "5G", hint: "Гибкая сетка поднесущих и сессия 5G" }
      ]
    }
  ],

  /* ========================================================================
     ГЛОССАРИЙ И КАРТОЧКИ (FLASHCARDS)
     ======================================================================== */
  glossary: [
    // Занятие 01
    { id: "t-ue", term: "UE", orig: "User Equipment", meaning: "Абонентское устройство: телефон, модем, радиомодуль.", lesson: "01", tag: "Каркас" },
    { id: "t-ran", term: "RAN", orig: "Radio Access Network", meaning: "Радиоучасток: базовая станция и управление радиоресурсами.", lesson: "01", tag: "Каркас" },
    { id: "t-core", term: "Core", orig: "Core Network", meaning: "Ядро сети: аутентификация SIM, сессии, мобильность, выход во внешние сети.", lesson: "01", tag: "Каркас" },
    { id: "t-enb-gnb", term: "eNB / gNB", orig: "evolved NodeB / next-gen NodeB", meaning: "Базовая станция 4G LTE / базовая станция 5G NR (часто делится на CU/DU).", lesson: "01", tag: "Поколения" },
    { id: "t-epc-5gc", term: "EPC / 5GC", orig: "Evolved Packet Core / 5G Core", meaning: "Пакетное ядро 4G (all-IP) / сервис-ориентированное ядро 5G (SBA).", lesson: "01", tag: "Поколения" },
    { id: "t-cs-ps", term: "CS / PS", orig: "Circuit Switched / Packet Switched", meaning: "Коммутация каналов (классический голос 2G/3G) / коммутация пакетов (данные).", lesson: "01", tag: "Поколения" },
    { id: "t-bearer", term: "Bearer / PDU session", orig: "—", meaning: "Логический канал / сессия передачи трафика в 4G (bearer) и 5G (PDU session).", lesson: "01", tag: "Сессии" },
    { id: "t-planes", term: "C-plane / U-plane", orig: "Control / User plane", meaning: "Плоскость управления (сигнализация, «паспортный контроль») и плоскость данных (трафик, «багаж»).", lesson: "01", tag: "Каркас" },
    { id: "t-ims", term: "IMS / VoLTE / VoNR", orig: "IP Multimedia Subsystem", meaning: "Голосовая надстройка над пакетной сетью для звонков в 4G (VoLTE) и 5G SA (VoNR).", lesson: "01", tag: "Услуги" },
    { id: "t-nsasa", term: "5G NSA / SA", orig: "Non-Standalone / Standalone", meaning: "NSA — 5G-радио с опорой на 4G-ядро EPC; SA — самостоятельная сеть с ядром 5GC.", lesson: "01", tag: "Поколения" },

    // Занятие 02
    { id: "t-signal", term: "Сигнал", orig: "signal", meaning: "Физическая величина, меняющаяся во времени (напряжение на антенне, поле).", lesson: "02", tag: "Физика" },
    { id: "t-spectrum", term: "Спектр", orig: "spectrum", meaning: "Разложение сигнала по частотам: какие частоты присутствуют и с какой амплитудой.", lesson: "02", tag: "Физика" },
    { id: "t-bw", term: "Полоса (bandwidth)", orig: "bandwidth", meaning: "Диапазон частот канала вокруг несущей. Шире полоса → линейно выше ёмкость.", lesson: "02", tag: "Спектр" },
    { id: "t-carrier", term: "Несущая (f_c)", orig: "carrier", meaning: "Центральная частота, на которую «садится» модулированная информация.", lesson: "02", tag: "Спектр" },
    { id: "t-mod", term: "Модуляция", orig: "modulation", meaning: "Перенос бит на несущую через изменение амплитуды, частоты или фазы (в 4G/5G — QAM).", lesson: "02", tag: "Модуляция" },
    { id: "t-const", term: "Созвездие", orig: "constellation", meaning: "Диаграмма точек-состояний QAM на I/Q плоскости (4, 16, 64 или 256 точек).", lesson: "02", tag: "Модуляция" },
    { id: "t-ofdm", term: "OFDM", orig: "Orthogonal Frequency-Division Multiplexing", meaning: "Деление широкого канала на много узких ортогональных поднесущих для борьбы с многолучевостью.", lesson: "02", tag: "OFDM" },
    { id: "t-subc", term: "Поднесущая (SCS)", orig: "subcarrier / subcarrier spacing", meaning: "Узкий частотный канал внутри OFDM. Разнос Δf = 1/T_u (15 кГц в LTE, 15·2^μ в 5G).", lesson: "02", tag: "OFDM" },
    { id: "t-cp", term: "CP", orig: "cyclic prefix", meaning: "Защитная копия конца OFDM-символа в его начале; гасит эхо многолучевости ценой части скорости.", lesson: "02", tag: "OFDM" },
    { id: "t-mimo", term: "MIMO", orig: "Multiple-Input Multiple-Output", meaning: "Несколько антенн на TX и RX: даёт diversity (надёжность), spatial multiplexing (скорость) или beamforming (дальность).", lesson: "02", tag: "MIMO" },
    { id: "t-rank", term: "Rank / layers", orig: "MIMO rank", meaning: "Число независимых пространственных потоков MIMO в текущем канале.", lesson: "02", tag: "MIMO" },
    { id: "t-sinr", term: "SNR / SINR", orig: "Signal-to-(Interference+Noise) Ratio", meaning: "Качество радиоканала: отношение полезного сигнала к шуму (и помехам от соседних сот).", lesson: "02", tag: "Логи RAN" },
    { id: "t-rsrp", term: "RSRP", orig: "Reference Signal Received Power", meaning: "Мощность принятого опорного сигнала («насколько громко слышно станцию»). Не путать с SINR!", lesson: "02", tag: "Логи RAN" },
    { id: "t-fading", term: "Замирания", orig: "fading", meaning: "Случайные провалы уровня сигнала из-за многолучевого сложения волн при движении.", lesson: "02", tag: "Канал" },
    { id: "t-mcs", term: "MCS", orig: "Modulation and Coding Scheme", meaning: "Индекс комбинации модуляции (QPSK…256-QAM) и скорости кодирования; подбирается при link adaptation.", lesson: "02", tag: "Логи RAN" },
    { id: "t-prb", term: "PRB", orig: "Physical Resource Block", meaning: "Минимальная «плитка» частоты и времени (12 поднесущих × слот), которую планировщик выдаёт UE.", lesson: "02", tag: "Логи RAN" },
    { id: "t-bler", term: "BLER / HARQ", orig: "Block Error Rate / Hybrid ARQ", meaning: "Доля ошибочных транспортных блоков и механизм быстрых повторных передач на радиоучастке.", lesson: "02", tag: "Логи RAN" }
  ]
};
