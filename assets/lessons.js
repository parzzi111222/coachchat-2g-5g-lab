/* ==========================================================================
   CoachCHAT 2.0 · Full Lessons 01–07 (lessons.js)
   Все 7 занятий курса на основе оригинальных конспектов 01–02
   и канонических карточек тем из базы знаний (srsRAN, Open5GS,
   IMS/VoLTE, OCUDU, QuaDRiGa, 5G NTN, WiMAX).
   ========================================================================== */

window.COURSE_DATA.lessons = {
  /* ========================================================================
     ЗАНЯТИЕ 01 · КАРТА СЕТИ 2G–5G
     ======================================================================== */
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
        <thead><tr><th>Плоскость</th><th>Что делает</th><th>Аналогия</th></tr></thead>
        <tbody>
          <tr><td data-label="Плоскость"><strong>Control plane</strong></td><td data-label="Что делает">сигнализация: кто ты, можно ли тебе, куда подключиться, как переключиться</td><td data-label="Аналогия">паспортный контроль</td></tr>
          <tr><td data-label="Плоскость"><strong>User plane</strong></td><td data-label="Что делает">сам трафик: сайты, видео, голос</td><td data-label="Аналогия">багаж</td></tr>
        </tbody>
      </table>
      <p>Если не различать плоскости, логи и команды выглядят случайным набором.</p>

      <h2 id="generations">Поколения</h2>
      <table class="responsive table-gen">
        <thead><tr><th>Поколение</th><th>Радио</th><th>Ядро</th><th>Услуги</th><th>Главная идея</th></tr></thead>
        <tbody>
          <tr><td data-label="Поколение"><strong>2G</strong></td><td data-label="Радио">GSM, BTS + BSC</td><td data-label="Ядро">CS + PS (GPRS/EDGE)</td><td data-label="Услуги">голос, SMS, медленные данные</td><td data-label="Главная идея">цифровой голос</td></tr>
          <tr><td data-label="Поколение"><strong>3G</strong></td><td data-label="Радио">UMTS/WCDMA, NodeB + RNC</td><td data-label="Ядро">CS + PS</td><td data-label="Услуги">голос, мобильный интернет</td><td data-label="Главная идея">данные для масс</td></tr>
          <tr><td data-label="Поколение"><strong>4G</strong></td><td data-label="Радио">LTE, eNB</td><td data-label="Ядро">EPC, all-IP</td><td data-label="Услуги">данные, VoLTE через IMS</td><td data-label="Главная идея">всё в IP</td></tr>
          <tr><td data-label="Поколение"><strong>5G</strong></td><td data-label="Радио">NR, gNB (CU/DU)</td><td data-label="Ядро">5GC, SBA</td><td data-label="Услуги">данные, slicing, low latency, VoNR</td><td data-label="Главная идея">сеть под разные типы трафика</td></tr>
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
        <thead><tr><th>Тема</th><th>Слой</th><th>Что это</th></tr></thead>
        <tbody>
          <tr data-layer-tags="RAN UE"><td data-label="Тема"><a href="#lesson-04"><strong>srsRAN 4G</strong></a></td><td data-label="Слой"><span class="tag">RAN + UE</span></td><td data-label="Что это">открытый 4G-стек: srsENB, srsUE, srsEPC</td></tr>
          <tr data-layer-tags="Core"><td data-label="Тема"><a href="#lesson-03"><strong>Open5GS</strong></a></td><td data-label="Слой"><span class="tag">Core</span></td><td data-label="Что это">открытое ядро: EPC для 4G, 5GC для 5G</td></tr>
          <tr data-layer-tags="IMS"><td data-label="Тема"><a href="#lesson-05"><strong>IMS4G / VoLTE</strong></a></td><td data-label="Слой"><span class="tag">IMS</span></td><td data-label="Что это">голосовая надстройка</td></tr>
          <tr data-layer-tags="RAN"><td data-label="Тема"><a href="#lesson-06"><strong>OCUDU</strong></a></td><td data-label="Слой"><span class="tag">RAN</span></td><td data-label="Что это">5G CU/DU, преемник srsRAN Project</td></tr>
          <tr data-layer-tags="RAN"><td data-label="Тема"><a href="#lesson-07"><strong>WiMAX</strong></a></td><td data-label="Слой"><span class="tag">RAN</span></td><td data-label="Что это">альтернативный радиостандарт</td></tr>
          <tr data-layer-tags="Радио"><td data-label="Тема"><a href="#lesson-07"><strong>QuaDRiGa</strong></a></td><td data-label="Слой"><span class="tag">Радио</span></td><td data-label="Что это">модель радиоканала</td></tr>
          <tr data-layer-tags="RAN Радио"><td data-label="Тема"><a href="#lesson-07"><strong>5G NTN</strong></a></td><td data-label="Слой"><span class="tag">RAN + спутник</span></td><td data-label="Что это">неземная сеть</td></tr>
        </tbody>
      </table>
      <p>Список не случайный: он раскладывается по каркасу. Сначала каркас, потом каждый компонент на своё место.</p>

      <h2 id="pitfalls">Подводные камни</h2>
      <div class="pitfall-grid">
        <div class="pitfall-card"><span class="pitfall-num">01</span><strong>«2G — нет интернета» — упрощение.</strong><p>Пакетные данные были: GPRS, потом EDGE. Медленно, но не «ноль».</p></div>
        <div class="pitfall-card"><span class="pitfall-num">02</span><strong>RAN ≠ Core.</strong><p>srsRAN 4G/OCUDU и Open5GS — разные звенья. Их соединяют, а не сравнивают «что лучше».</p></div>
        <div class="pitfall-card"><span class="pitfall-num">03</span><strong>5G NSA vs SA.</strong><p>NSA — 5G-радио с опорой на 4G-ядро; SA — отдельное 5GC. Для лаборатории это критично.</p></div>
        <div class="pitfall-card"><span class="pitfall-num">04</span><strong>Control plane vs user plane.</strong><p>Без этого различия логи и команды выглядят случайным набором.</p></div>
      </div>

      <h2 id="terms">Термины</h2>
      <table class="responsive">
        <thead><tr><th>Термин</th><th>Оригинал</th><th>Смысл</th></tr></thead>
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
        <p>Базовый курс (материалы Тихвинского В. О.); проверенные первоисточники: <a href="https://docs.srsran.com/projects/4g" target="_blank" rel="noopener">srsRAN 4G</a>, <a href="https://open5gs.org/open5gs/docs/" target="_blank" rel="noopener">Open5GS</a>, <a href="https://github.com/ocudu/ocudu" target="_blank" rel="noopener">OCUDU</a>, 3GPP TS 23.002 / 23.401 / 23.501.</p>
      </div>
    `,
    openQuestions: [
      {
        id: "l1-open-1",
        topic: "ran-core",
        keywords: ["радио", "доступ", "sim", "сесс", "выход"],
        q: "Чем RAN отличается от Core? Одно предложение.",
        hint: "Раздели доступ к сети и управление сетью.",
        answer: "RAN доводит радио до устройства и управляет радиоресурсами. Core проверяет SIM, держит сессии и мобильность, выпускает трафик во внешние сети. RAN — доступ, Core — управление и выход."
      },
      {
        id: "l1-open-2",
        topic: "stand",
        keywords: ["open5gs", "core", "epc", "srsenb", "s1"],
        q: "Где в цепочке стоит Open5GS, а где srsRAN 4G? Что с чем соединяется?",
        hint: "Одно звено — радио, другое — ядро.",
        answer: "Open5GS — это Core: EPC для 4G, 5GC для 5G. srsRAN 4G — это 4G-стек: srsENB (RAN) и srsUE (сторона UE); его srsEPC в связке с Open5GS не нужен. srsENB соединяется с MME по S1-MME и с SGW по S1-U; PGW стоит за SGW и соединяется по S5/S8."
      },
      {
        id: "l1-open-3",
        topic: "generations",
        keywords: ["gprs", "edge", "пакет"],
        q: "Почему «2G — нет интернета» — упрощение? Что там было вместо «нет»?",
        hint: "Вспомни GPRS и EDGE.",
        answer: "GPRS и EDGE давали пакетные данные: WAP, почту, медленный веб. «Нет интернета» — бытовое упрощение: не было привычного быстрого интернета, а не передачи данных вообще."
      }
    ],
    nextLesson: { id: "lesson-02", label: "Занятие 02 «Сигналы и процессы» →" }
  },

  /* ========================================================================
     ЗАНЯТИЕ 02 · СИГНАЛЫ И ПРОЦЕССЫ
     ======================================================================== */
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
    why: "В логах srsRAN и OCUDU ты увидишь <code>PRB</code>, <code>MCS</code>, <code>rank</code>, <code>RSRP</code>, <code>SINR</code>, <code>SCS</code>, <code>bandwidth</code>. Без этой базы числа выглядят случайными: «почему скорость упала», «почему станция выбрала QPSK», «почему 5G в этом диапазоне работает иначе». Сигналы — фундамент для 4G/5G RAN.",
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
        <thead><tr><th>Частота</th><th>Длина волны</th><th>Бытовой ориентир</th></tr></thead>
        <tbody>
          <tr><td data-label="Частота"><strong>700 МГц</strong></td><td data-label="Длина волны">≈ 43 см</td><td data-label="Ориентир">низкий диапазон, лучше проходит сквозь стены</td></tr>
          <tr><td data-label="Частота"><strong>2,6 ГГц</strong></td><td data-label="Длина волны">≈ 11,5 см</td><td data-label="Ориентир">средний диапазон 4G/5G</td></tr>
          <tr><td data-label="Частота"><strong>3,5 ГГц</strong></td><td data-label="Длина волны">≈ 8,6 см</td><td data-label="Ориентир">основной 5G-диапазон в РФ и Европе</td></tr>
          <tr><td data-label="Частота"><strong>28 ГГц</strong></td><td data-label="Длина волны">≈ 1,1 см</td><td data-label="Ориентир">миллиметровый диапазон: много полосы, мало дальности</td></tr>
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
        <thead><tr><th>Система</th><th>Типичная полоса одного канала</th></tr></thead>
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
        <thead><tr><th>Модуляция</th><th>Биты на символ</th><th>Точек</th><th>Когда выбирают</th></tr></thead>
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
        <thead><tr><th>Ситуация</th><th>Что выберет RAN</th><th>Почему</th></tr></thead>
        <tbody>
          <tr><td data-label="Ситуация">SINR низкий, далеко от станции</td><td data-label="Выбор">QPSK, низкая кодовая скорость</td><td data-label="Почему">нужно выжить, а не ускориться</td></tr>
          <tr><td data-label="Ситуация">SINR средний</td><td data-label="Выбор">16-QAM или 64-QAM</td><td data-label="Почему">компромисс скорости и надёжности</td></tr>
          <tr><td data-label="Ситуация">SINR высокий, близко</td><td data-label="Выбор">256-QAM, высокая кодовая скорость</td><td data-label="Почему">можно передавать много бит</td></tr>
        </tbody>
      </table>
      <p>В LTE используют QPSK, 16-QAM и 64-QAM; в поздних версиях LTE появился 256-QAM вниз. В 5G NR вниз доступен 256-QAM, вверх — обычно 64-QAM, 256-QAM опционально.</p>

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
        <thead><tr><th>Параметр</th><th>LTE</th><th>5G NR</th></tr></thead>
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
        <thead><tr><th>μ</th><th>Разнос</th><th>Слот</th><th>Где используют</th></tr></thead>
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
      <p><strong>MIMO (Multiple-Input Multiple-Output)</strong> — несколько антенн на передаче и приёме. Есть три разных выигрыша:</p>
      <table class="responsive">
        <thead><tr><th>Техника</th><th>Что даёт</th><th>Чем платим</th></tr></thead>
        <tbody>
          <tr><td data-label="Техника"><strong>Diversity</strong></td><td data-label="Что даёт">надёжность: одна и та же информация идёт разными путями</td><td data-label="Плата">нужны антенны и обработка</td></tr>
          <tr><td data-label="Техника"><strong>Spatial multiplexing</strong></td><td data-label="Что даёт">скорость: несколько независимых потоков в одной полосе</td><td data-label="Плата">нужен хороший канал и высокий SNR</td></tr>
          <tr><td data-label="Техника"><strong>Beamforming</strong></td><td data-label="Что даёт">дальность и качество: энергия фокусируется на UE</td><td data-label="Плата">нужны антенны и управление лучом</td></tr>
        </tbody>
      </table>
      <p>В MIMO появляется <strong>rank</strong> — число независимых пространственных слоёв. Для 2×2 максимум два слоя, но реально rank 2 получается не всегда: нужен достаточно богатый многолучёвостью канал и хороший SNR. Поэтому 2×2 MIMO не гарантирует двукратную скорость.</p>
      <p>В 5G используют <strong>massive MIMO</strong>: десятки антенн на станции, узкие лучи, управление лучом. В логах появляются <code>rank</code>, <code>layers</code>, <code>PMI</code>, <code>RI</code>, <code>CQI</code>.</p>

      <h2 id="noise">Шум, SINR и замирания</h2>
      <p>На приёмник действуют: <strong>тепловой шум</strong>, <strong>помехи</strong> (соседние соты) и <strong>замирания</strong> (случайные провалы при движении).</p>
      <p><strong>SNR</strong> — отношение сигнала к шуму. <strong>SINR</strong> — сигнал к шуму плюс помехи; в сотовой сети именно SINR ближе к реальности.</p>
      <pre><code>C = B · log₂(1 + SINR)</code></pre>
      <p>Ёмкость растёт с полосой линейно, а с SINR — логарифмически. Поэтому удвоить полосу проще, чем бесконечно поднимать мощность.</p>

      <div class="sim-box" data-sim="shannon-lab"></div>

      <table class="responsive">
        <thead><tr><th>Что происходит</th><th>Как проявляется</th><th>Что делает RAN</th></tr></thead>
        <tbody>
          <tr><td data-label="Явление"><strong>Path loss</strong></td><td data-label="Проявление">сигнал слабеет с расстоянием</td><td data-label="Реакция">повышает мощность, меняет луч, готовит handover</td></tr>
          <tr><td data-label="Явление"><strong>Shadowing</strong></td><td data-label="Проявление">здание «закрыло» соту</td><td data-label="Реакция">выбирает другую соту или луч</td></tr>
          <tr><td data-label="Явление"><strong>Multipath fading</strong></td><td data-label="Проявление">быстрые провалы при движении</td><td data-label="Реакция">MIMO, HARQ, адаптация MCS</td></tr>
          <tr><td data-label="Явление"><strong>Interference</strong></td><td data-label="Проявление">соседняя сота даёт помеху</td><td data-label="Реакция">меняет частоту, луч, мощность</td></tr>
        </tbody>
      </table>
      <p><strong>Link adaptation.</strong> Станция измеряет качество канала (CQI/SINR) и выбирает MCS. Упал SINR — MCS снижается, модуляция становится грубее, но связь не рвётся.</p>
      <div class="callout warn">
        <p class="label">Не путать</p>
        <p><code>RSRP</code> — это мощность принятого опорного сигнала, а <code>SINR</code> — качество. Высокий RSRP при плохом SINR не даёт скорости: ты можешь быть близко к станции, но тонуть в помехах.</p>
      </div>

      <h2 id="ran">Как это видно в RAN</h2>
      <div class="flow" role="img" aria-label="Цепочка передачи: биты, модуляция QAM, OFDM, антенна, приём">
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
        <thead><tr><th>Метрика в логе</th><th>Что означает</th><th>На что смотреть</th></tr></thead>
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
      <p><strong>Сценарий.</strong> В логе было <code>SINR 20 дБ, MCS 27, rank 2</code>. Потом стало <code>SINR 2 дБ, MCS 9, rank 1</code>. Это не «сломался 5G»: ухудшился канал, станция перешла на более устойчивую модуляцию и один слой.</p>

      <h2 id="terms">Термины</h2>
      <p>Все 14 терминов этого занятия доступны в <a href="#glossary">карточках интервального повторения</a> с фильтрацией по «Занятию 02».</p>

      <h2 id="quiz">Интерактивный мини-квиз</h2>
      <div class="lesson-quiz-slot" data-lesson-quiz="lesson-02"></div>

      <h2 id="summary">Итог</h2>
      <ul>
        <li>Сигнал можно смотреть во времени и в частотной области; полоса — это ресурс.</li>
        <li>Модуляция превращает биты в символы; QAM даёт больше бит, но требует лучшего SNR.</li>
        <li>OFDM борется с многолучевостью за счёт многих медленных поднесущих и CP.</li>
        <li>MIMO добавляет надёжность, скорость или дальность — но не бесплатно.</li>
        <li><code>SINR</code>, <code>MCS</code> и <code>rank</code> в логах — одна история: канал, адаптация и компромисс.</li>
      </ul>

      <div class="callout warn">
        <p class="label">Источники</p>
        <p>3GPP TS 36.211 (LTE PHY), 3GPP TS 38.211 (NR PHY), <a href="https://docs.srsran.com/" target="_blank" rel="noopener">srsRAN docs</a>, <a href="https://open5gs.org/open5gs/docs/" target="_blank" rel="noopener">Open5GS docs</a>, Proakis «Digital Communications».</p>
      </div>
    `,
    openQuestions: [
      { id: "l2-open-1", topic: "wave", keywords: ["10", "нс"], q: "Сигнал имеет частоту 100 МГц. Чему равен период? Одно число.", hint: "Используй T = 1 / f и переведи МГц в герцы.", answer: "T = 1 / f = 1 / (100·10⁶) = 10⁻⁸ с = 10 нс." },
      { id: "l2-open-2", topic: "qam", keywords: ["плотн", "расстоян", "шум", "точк"], q: "Почему 256-QAM требует лучшего SNR, чем QPSK? Объясни через созвездие.", hint: "Сравни расстояние между соседними точками.", answer: "У 256-QAM 256 точек, они стоят плотнее; расстояние между соседними точками меньше. Шум быстро «сдвигает» точку в чужую — нужен более высокий SNR." },
      { id: "l2-open-3", topic: "ofdm", keywords: ["длин", "многолуч", "эквалайзер", "ортогон"], q: "Зачем OFDM делит широкий канал на много поднесущих? Назови две причины.", hint: "Одна причина — длина символа, вторая — сложность приёма.", answer: "Во-первых, символ на каждой поднесущей длиннее, поэтому многолучевость не съедает его так сильно. Во-вторых, каждый подканал можно выровнять простым эквалайзером. Ортогональность не даёт поднесущим мешать друг другу." },
      { id: "l2-open-4", topic: "ofdm", keywords: ["копи", "многолуч", "скорост"], q: "Что делает циклический префикс и чем за него платят?", hint: "Это копия конца символа в начале.", answer: "CP — копия конца символа в начале. Он принимает на себя задержанные копии от многолучевости и сохраняет ортогональность. Плата — дополнительная длительность, то есть потеря скорости." },
      { id: "l2-open-5", topic: "mimo", keywords: ["нет", "rank", "snr", "пути"], q: "2×2 MIMO всегда удваивает скорость? Почему да или нет?", hint: "Вспомни rank и качество канала.", answer: "Нет. Нужен канал с достаточным rank (два независимых пути), хороший SNR и корректная обработка. Иначе второй слой не отделится, и выигрыша не будет." },
      { id: "l2-open-6", topic: "sinr", keywords: ["link adaptation", "адаптац", "модуляц", "устойч"], q: "В логе SINR упал, MCS снизился. Это обрыв связи? Что произошло?", hint: "Станция подстраивается под канал.", answer: "Нет, это link adaptation: станция увидела ухудшение канала и выбрала более устойчивую модуляцию/кодирование. Связь может продолжать работать, просто медленнее." },
      { id: "l2-open-7", topic: "wave", keywords: ["8,6", "8.6", "см"], q: "Станция работает на 3,5 ГГц. Какая примерно длина волны? Проверь формулу.", hint: "c ≈ 3·10⁸ м/с.", answer: "λ = c / f = 3·10⁸ / 3,5·10⁹ ≈ 0,086 м ≈ 8,6 см." }
    ],
    prevLesson: { id: "lesson-01", label: "← Занятие 01 «Карта сети 2G–5G»" },
    nextLesson: { id: "lesson-03", label: "Занятие 03 «4G: EPC, eNB и путь пакета» →" }
  },

  /* ========================================================================
     ЗАНЯТИЕ 03 · 4G: EPC, eNB И ПУТЬ ПАКЕТА
     ======================================================================== */
  "lesson-03": {
    id: "lesson-03",
    num: "03",
    title: "4G: EPC, eNB и путь пакета",
    lede: "Разбираем чёрный ящик 4G Core: что делают MME, HSS, SGW и PGW, зачем два интерфейса S1 и как проходит LTE Attach.",
    chips: [
      { k: "Этап", v: "1" },
      { k: "Темы", v: "net-001 / net-002" },
      { k: "Слой", v: "4G EPC + eNB" }
    ],
    memo: "Ядро 4G (EPC — Evolved Packet Core) полностью пакетное (all-IP) и состоит из четырёх главных ролей: MME управляет сигнализацией, HSS хранит профили SIM, SGW возит трафик от вышки, а PGW выдаёт IP и выпускает в интернет. Мнемоника: «MME думает, SGW везёт, PGW выпускает, HSS помнит».",
    why: "Когда ты поднимешь Open5GS и подключишь к нему srsENB, в терминале одновременно посыпятся логи от mmed, hssd, sgwcd, sgwud, smfd/pgw. Без карты узлов EPC непонятно, где искать причину, если телефон не получает IP или не проходит аутентификацию.",
    toc: [
      { id: "epc-nodes", title: "Четыре главных узла EPC" },
      { id: "epc-interfaces", title: "Интерфейсы и разделение плоскостей" },
      { id: "lte-attach", title: "Процедура LTE Attach по шагам" },
      { id: "gtpu-bearer", title: "GTP-U туннель и EPS Bearer" },
      { id: "pitfalls", title: "Подводные камни 4G" },
      { id: "quiz", title: "Интерактивный мини-квиз" },
      { id: "summary", title: "Итог" }
    ],
    bodyHtml: `
      <h2 id="epc-nodes">Четыре главных узла EPC</h2>
      <p>В 4G LTE отказались от старой коммутации каналов (CS) и контроллера базовых станций (BSC/RNC). Вся логика радиоучастка переехала в <strong>eNB (evolved NodeB)</strong>, а ядро <strong>EPC</strong> разделилось на чёткие роли:</p>

      <table class="responsive">
        <thead><tr><th>Узел</th><th>Плоскость</th><th>Главная задача</th><th>Мнемоника</th></tr></thead>
        <tbody>
          <tr><td data-label="Узел"><strong>MME</strong><br><span class="small">Mobility Management Entity</span></td><td data-label="Плоскость"><span class="tag">Control plane</span></td><td data-label="Задача">Сигнализация: Attach, аутентификация, paging, handover, создание bearer</td><td data-label="Мнемоника"><strong>MME думает</strong></td></tr>
          <tr><td data-label="Узел"><strong>HSS</strong><br><span class="small">Home Subscriber Server</span></td><td data-label="Плоскость"><span class="tag">База данных</span></td><td data-label="Задача">Хранит IMSI, секретные ключи SIM (Ki, OPc), разрешённые APN и профили QoS</td><td data-label="Мнемоника"><strong>HSS помнит</strong></td></tr>
          <tr><td data-label="Узел"><strong>SGW</strong><br><span class="small">Serving Gateway</span></td><td data-label="Плоскость"><span class="tag">User plane</span></td><td data-label="Задача">Якорь пользовательского трафика при переездах (handover) между разными eNB</td><td data-label="Мнемоника"><strong>SGW везёт</strong></td></tr>
          <tr><td data-label="Узел"><strong>PGW</strong><br><span class="small">PDN Gateway</span></td><td data-label="Плоскость"><span class="tag">User plane + шлюз</span></td><td data-label="Задача">Выдаёт UE IP-адрес, применяет политики QoS/тарификации, выпускает в интернет и IMS</td><td data-label="Мнемоника"><strong>PGW выпускает</strong></td></tr>
        </tbody>
      </table>

      <div class="callout memo">
        <p class="label">Запомнить намертво</p>
        <p><strong>«MME думает, SGW везёт, PGW выпускает, HSS помнит».</strong> В современных реализациях (например, Open5GS) SGW и PGW дополнительно разделены по CUPS (Control/User Plane Separation) на <code>SGW-C / SGW-U</code> и <code>SMF / UPF</code>.</p>
      </div>

      <h2 id="epc-interfaces">Интерфейсы и разделение плоскостей</h2>
      <p>На стенде и в дампах Wireshark связи между узлами обозначаются стандартными 3GPP-именами. По имени интерфейса сразу ясно, какая это плоскость и какой протокол:</p>
      <table class="responsive">
        <thead><tr><th>Интерфейс</th><th>Что соединяет</th><th>Протокол / порт</th><th>Плоскость</th></tr></thead>
        <tbody>
          <tr><td data-label="Интерфейс"><code>Uu</code></td><td data-label="Связь">UE ↔ eNB</td><td data-label="Протокол">LTE радио (OFDMA / SC-FDMA)</td><td data-label="Плоскость">C + U</td></tr>
          <tr><td data-label="Интерфейс"><code>S1-MME</code></td><td data-label="Связь">eNB ↔ MME</td><td data-label="Протокол">S1AP поверх SCTP (порт 36412)</td><td data-label="Плоскость">Control plane</td></tr>
          <tr><td data-label="Интерфейс"><code>S1-U</code></td><td data-label="Связь">eNB ↔ SGW</td><td data-label="Протокол">GTP-U поверх UDP (порт 2152)</td><td data-label="Плоскость">User plane</td></tr>
          <tr><td data-label="Интерфейс"><code>S6a</code></td><td data-label="Связь">MME ↔ HSS</td><td data-label="Протокол">Diameter (проверка SIM-ключей)</td><td data-label="Плоскость">Control plane</td></tr>
          <tr><td data-label="Интерфейс"><code>S5 / S8</code></td><td data-label="Связь">SGW ↔ PGW</td><td data-label="Протокол">GTP-C (управление) + GTP-U (трафик)</td><td data-label="Плоскость">C + U</td></tr>
          <tr><td data-label="Интерфейс"><code>SGi</code></td><td data-label="Связь">PGW ↔ Интернет / IMS</td><td data-label="Протокол">Обычный IPv4 / IPv6 (на стенде — <code>ogstun</code>)</td><td data-label="Плоскость">User plane</td></tr>
        </tbody>
      </table>

      <div class="sim-box" data-sim="epc-5gc-lab"></div>

      <h2 id="lte-attach">Процедура LTE Attach по шагам</h2>
      <p>Что происходит в первые 1–2 секунды после того, как ты выключил «Авиарежим»:</p>
      <ol class="steps">
        <li><b>Поиск соты и RRC:</b> UE ловит синхросигналы PSS/SSS от eNB, делает RACH и поднимает радиоканал RRC.</li>
        <li><b>Attach Request (NAS → MME):</b> UE передаёт свой IMSI/GUTI. eNB не читает содержимое NAS, а прозрачно пересылает его в MME по <code>S1-MME</code>.</li>
        <li><b>Аутентификация (MME ↔ HSS по S6a):</b> MME запрашивает у HSS векторы аутентификации (AKA), проверяет, что SIM подлинная, и включает шифрование.</li>
        <li><b>Создание сессии (MME → SGW → PGW):</b> MME просит SGW и PGW поднять <strong>Default EPS Bearer</strong>. PGW выделяет телефону IP-адрес (например, <code>10.45.0.2</code>).</li>
        <li><b>Туннели готовы:</b> eNB и SGW обмениваются идентификаторами GTP-U туннеля (TEID). По <code>S1-U → S5 → SGi</code> пошёл интернет!</li>
      </ol>

      <h2 id="gtpu-bearer">GTP-U туннель и EPS Bearer</h2>
      <p><strong>Зачем нужен GTP-U?</strong> IP-адрес телефона (<code>10.45.0.2</code>) ничего не значит для транспортных маршрутизаторов между вышками. Поэтому eNB заворачивает исходный IP-пакет абонента в «конверт» <strong>GTP-U (UDP 2152)</strong> с номером туннеля <code>TEID</code> и отправляет на IP-адрес SGW, а тот — на PGW. PGW снимает конверт и выпускает чистый IP-пакет в интернет.</p>
      <p><strong>EPS Bearer</strong> — это виртуальная «труба» от UE до PGW с заданным классом качества <strong>QCI (QoS Class Identifier)</strong>. Обычный интернет идёт по Default Bearer (например, QCI 9), а голос VoLTE получит отдельный приоритетный Dedicated Bearer (QCI 1).</p>

      <h2 id="pitfalls">Подводные камни 4G</h2>
      <div class="pitfall-grid">
        <div class="pitfall-card"><span class="pitfall-num">01</span><strong>MME не возит интернет-трафик.</strong><p>Если на стенде <code>S1-MME</code> поднялся и UE зарегистрировался, но сайты не открываются — проблема в <code>S1-U / GTP-U</code> или NAT на <code>ogstun</code>, а не в MME.</p></div>
        <div class="pitfall-card"><span class="pitfall-num">02</span><strong>Несовпадение ключей Ki / OPc.</strong><p>Даже одна ошибка в символе IMSI, Ki или OPc в HSS приводит к <code>Authentication Reject</code> на шаге S6a.</p></div>
      </div>

      <h2 id="quiz">Интерактивный мини-квиз</h2>
      <div class="lesson-quiz-slot" data-lesson-quiz="lesson-03"></div>

      <h2 id="summary">Итог</h2>
      <ul>
        <li>EPC = <strong>MME</strong> (думает) + <strong>HSS</strong> (помнит) + <strong>SGW</strong> (везёт) + <strong>PGW</strong> (выпускает).</li>
        <li>От eNB к ядру всегда идут два разных канала: <code>S1-MME</code> (SCTP, сигнализация) и <code>S1-U</code> (GTP-U/UDP 2152, данные).</li>
        <li>Результат успешного LTE Attach — выданный PGW IP-адрес и открытый Default EPS Bearer.</li>
      </ul>

      <div class="callout warn">
        <p class="label">Источники</p>
        <p>3GPP TS 23.401 (E-UTRAN / EPC architecture), <a href="https://open5gs.org/open5gs/docs/" target="_blank" rel="noopener">Open5GS documentation</a>, материалы курса.</p>
      </div>
    `,
    openQuestions: [
      { id: "l3-open-1", topic: "epc", keywords: ["mme", "sgw", "pgw", "hss"], q: "Назови 4 главных узла 4G EPC и одним глаголом роль каждого.", hint: "Вспомни мнемонику про «думает, везёт, выпускает, помнит».", answer: "MME думает (сигнализация, Attach, мобильность), SGW везёт (якорь User plane), PGW выпускает (IP-адрес и выход в интернет), HSS помнит (база SIM-ключей и абонентов)." },
      { id: "l3-open-2", topic: "epc", keywords: ["s1-mme", "s1-u", "сигнализац", "трафик"], q: "В чём разница между интерфейсами S1-MME и S1-U?", hint: "Один идёт в MME, другой в SGW; вспомни плоскости.", answer: "S1-MME (SCTP) — Control plane между eNB и MME (сигнализация, регистрация). S1-U (GTP-U, UDP 2152) — User plane между eNB и SGW (пользовательский трафик)." }
    ],
    prevLesson: { id: "lesson-02", label: "← Занятие 02 «Сигналы и процессы»" },
    nextLesson: { id: "lesson-04", label: "Занятие 04 «srsRAN 4G + Open5GS на стенде» →" }
  },

  /* ========================================================================
     ЗАНЯТИЕ 04 · srsRAN 4G + Open5GS EPC НА СТЕНДЕ
     ======================================================================== */
  "lesson-04": {
    id: "lesson-04",
    num: "04",
    title: "srsRAN 4G + Open5GS EPC на стенде",
    lede: "Кто есть кто в открытой 4G-лаборатории: состав srsRAN 4G, стыковка с Open5GS, режимы SDR/ZMQ, чек-лист запуска и лицензии.",
    chips: [
      { k: "Этап", v: "1" },
      { k: "Темы", v: "net-001 + net-002" },
      { k: "Лицензия", v: "AGPL-3.0" }
    ],
    memo: "srsRAN 4G — открытый 4G-стек (srsUE + srsENB + srsEPC). На стенде его обычно соединяют с Open5GS EPC (тогда встроенный srsEPC не запускают). Важно не путать поколения: srsRAN 4G — это 4G; а 5G-ветка srsRAN Project перешла в OCUDU.",
    why: "Это главный практический узел этапа 1. Нужно чётко понимать, какой процесс за какое звено отвечает, какие порты и конфиги проверить до запуска, и какие юридические рамки задаёт лицензия AGPL-3.0.",
    toc: [
      { id: "srsran-parts", title: "Из чего состоит srsRAN 4G" },
      { id: "not-confuse", title: "4G и 5G: не путать проекты" },
      { id: "stand-map", title: "Карта стенда: srsRAN 4G + Open5GS" },
      { id: "commands", title: "Команды и диагностика" },
      { id: "licenses", title: "Лицензия AGPL-3.0 и коммерция" },
      { id: "quiz", title: "Интерактивный мини-квиз" },
      { id: "summary", title: "Итог" }
    ],
    bodyHtml: `
      <h2 id="srsran-parts">Из чего состоит srsRAN 4G</h2>
      <p>На уровне L1 <strong>srsRAN 4G</strong> — это набор программ, которые из обычного Linux-компьютера с SDR (или виртуальным каналом ZMQ) делают работающий кусочек 4G-сети:</p>
      <table class="responsive">
        <thead><tr><th>Компонент</th><th>Звено каркаса</th><th>Роль на стенде</th></tr></thead>
        <tbody>
          <tr><td data-label="Компонент"><code>srsUE</code></td><td data-label="Звено"><span class="tag">UE</span></td><td data-label="Роль">Полный программный 4G-модем («телефон» на ПК с SDR или ZMQ)</td></tr>
          <tr><td data-label="Компонент"><code>srsENB</code></td><td data-label="Звено"><span class="tag">RAN</span></td><td data-label="Роль">Базовая станция 4G LTE (eNodeB, «вышка»)</td></tr>
          <tr><td data-label="Компонент"><code>srsEPC</code></td><td data-label="Звено"><span class="tag">Core</span></td><td data-label="Роль">Лёгкое встроенное 4G-ядро (MME, HSS, S/P-GW). При работе с Open5GS <strong>не запускается</strong></td></tr>
        </tbody>
      </table>
      <p><strong>SDR vs ZMQ:</strong> для реального эфира нужны SDR-платы (USRP B210/B200, BladeRF), антенны и синхронизация. Но учиться и отлаживать сигнализацию можно на одном ноутбуке без радиожелеза — через виртуальный RF-брокер <strong>ZeroMQ (ZMQ)</strong>, который гоняет IQ-отсчёты между <code>srsENB</code> и <code>srsUE</code> по локальному TCP.</p>

      <h2 id="not-confuse">4G и 5G: не путать проекты</h2>
      <p>Частая ошибка новичков — думать, что «srsRAN Project» и «srsRAN 4G» одно и то же. В реальности это разные ветки с разными лицензиями:</p>
      <table class="responsive">
        <thead><tr><th>Проект</th><th>Поколение</th><th>Что это</th><th>Лицензия</th><th>Статус</th></tr></thead>
        <tbody>
          <tr><td data-label="Проект"><strong>srsRAN 4G</strong></td><td data-label="Поколение">4G</td><td data-label="Что это">srsUE + srsENB + srsEPC</td><td data-label="Лицензия">AGPL-3.0</td><td data-label="Статус">активен</td></tr>
          <tr><td data-label="Проект"><strong>srsRAN Project</strong></td><td data-label="Поколение">5G</td><td data-label="Что это">O-RAN CU/DU</td><td data-label="Лицензия">AGPL-3.0</td><td data-label="Статус">архив с июня 2026 → OCUDU</td></tr>
          <tr><td data-label="Проект"><strong>OCUDU</strong></td><td data-label="Поколение">5G</td><td data-label="Что это">преемник srsRAN Project (Linux Foundation)</td><td data-label="Лицензия">BSD 3-Clause Open MPI</td><td data-label="Статус">активен</td></tr>
        </tbody>
      </table>

      <h2 id="stand-map">Карта стенда: srsRAN 4G + Open5GS</h2>
      <div class="flow" role="img" aria-label="Схема стенда: srsUE -> srsENB -> Open5GS EPC -> ogstun/NAT">
        <div class="node"><b>srsUE / Телефон</b><span>IMSI · Ki · OPc</span></div>
        <div class="link"><span>SDR / ZMQ</span></div>
        <div class="node"><b>srsENB</b><span>eNB (enb.conf)</span></div>
        <div class="link"><span>S1-MME / S1-U</span></div>
        <div class="node"><b>Open5GS EPC</b><span>MME · HSS · SGW · PGW</span></div>
        <div class="link"><span>ogstun + NAT</span></div>
        <div class="node"><b>Интернет</b><span>10.45.0.0/16</span></div>
      </div>

      <p><strong>Что проверить перед стартом стенда:</strong> полный интерактивный чек-лист подготовки и шпаргалка команд с объяснениями вынесены в раздел <a href="#cheatsheet">«Шпаргалка → Стенд и команды»</a>.</p>

      <h2 id="commands">Команды и диагностика</h2>
      <p>Ключевой принцип: не копируй команды вслепую — всегда знай, какое звено ты проверяешь:</p>
      <pre><code># 1. Ядро (Open5GS): проверить MME и шлюзы
systemctl status open5gs-mmed open5gs-sgwcd open5gs-sgwud open5gs-smfd open5gs-upfd

# 2. Выход во внешний мир: интерфейс ogstun и форвардинг Linux
ip addr show ogstun
sudo sysctl -w net.ipv4.ip_forward=1

# 3. Радиосеть (RAN): запуск базовой станции
sudo srsenb enb.conf    # ищи в логе: S1 Setup Response

# 4. Перехват С-plane (SCTP) и U-plane (GTP-U 2152)
sudo tshark -i lo -f "sctp or port 2152"</code></pre>

      <h2 id="licenses">Лицензия AGPL-3.0 и коммерция</h2>
      <div class="callout warn">
        <p class="label">Юридическая гигиена</p>
        <p>И <strong>srsRAN 4G</strong>, и <strong>Open5GS</strong> распространяются под <strong>AGPL-3.0</strong>. Для внутренней учёбы без распространения обязательств нет (<code>OK с условиями</code>). Но если даёшь сетевой доступ к модифицированной версии — AGPL требует раскрыть исходники. Для закрытых коммерческих продуктов у Open5GS есть коммерческая лицензия (NewPlane), а <strong>AGPL-код srsRAN нельзя смешивать с BSD-кодом OCUDU</strong> в одном продукте без юрпроверки.</p>
      </div>

      <h2 id="quiz">Интерактивный мини-квиз</h2>
      <div class="lesson-quiz-slot" data-lesson-quiz="lesson-04"></div>

      <h2 id="summary">Итог</h2>
      <ul>
        <li>Связка 4G-стенда: <code>srsUE</code> + <code>srsENB</code> (RAN) + <code>Open5GS EPC</code> (Core).</li>
        <li><code>srsRAN 4G</code> — про LTE; 5G-ветка переехала из архивного <code>srsRAN Project</code> в <code>OCUDU</code>.</li>
        <li>Для отладки без SDR-железа работает режим ZMQ; для анализа пакетов смотри SCTP (C-plane) и UDP 2152 (U-plane).</li>
      </ul>

      <div class="callout warn">
        <p class="label">Источники</p>
        <p><a href="https://github.com/srsran/srsRAN_4G" target="_blank" rel="noopener">srsRAN_4G GitHub</a>, <a href="https://docs.srsran.com/projects/4g" target="_blank" rel="noopener">srsRAN 4G docs</a>, <a href="https://github.com/open5gs/open5gs" target="_blank" rel="noopener">Open5GS GitHub</a>.</p>
      </div>
    `,
    openQuestions: [
      { id: "l4-open-1", topic: "stand", keywords: ["4g", "5g", "ocudu", "архив"], q: "В чём разница между srsRAN 4G, srsRAN Project и OCUDU?", hint: "Раздели поколения и преемственность.", answer: "srsRAN 4G — активный 4G-стек (srsUE/srsENB/srsEPC, AGPL-3.0). srsRAN Project был 5G CU/DU-проектом (архивирован), его разработка перешла в OCUDU (5G CU/DU под Linux Foundation, лицензия BSD 3-Clause)." },
      { id: "l4-open-2", topic: "stand", keywords: ["srsepc", "open5gs", "agpl"], q: "Почему при запуске Open5GS EPC нельзя параллельно запускать srsEPC, и какое главное ограничение лицензии AGPL-3.0?", hint: "Два ядра конфликтуют; AGPL важна при сетевом доступе.", answer: "srsEPC и Open5GS EPC выполняют одну и ту же роль ядра 4G и конфликтуют за порты/управление. AGPL-3.0 для внутренней учёбы свободна, но при предоставлении сетевого доступа к изменённой версии требует раскрытия исходников." }
    ],
    prevLesson: { id: "lesson-03", label: "← Занятие 03 «4G: EPC, eNB и путь пакета»" },
    nextLesson: { id: "lesson-05", label: "Занятие 05 «IMS и VoLTE» →" }
  },

  /* ========================================================================
     ЗАНЯТИЕ 05 · IMS И VoLTE: ГОЛОС В LTE
     ======================================================================== */
  "lesson-05": {
    id: "lesson-05",
    num: "05",
    title: "IMS и VoLTE: голос в LTE",
    lede: "Как работает обычный телефонный звонок в полностью пакетной сети 4G/5G: SIP, три CSCF-узла, QCI 5 / QCI 1 и стек IMS4G.",
    chips: [
      { k: "Этап", v: "2" },
      { k: "Тема", v: "net-004" },
      { k: "Слой", v: "IMS (надстройка)" }
    ],
    memo: "В 4G EPC нет выделенного голосового CS-канала, как в 2G/3G. Голос передаётся IP-пакетами через надстройку IMS (IP Multimedia Subsystem): в 4G это VoLTE, в 5G SA — VoNR. За установку звонка отвечает протокол SIP и узлы P/I/S-CSCF, а качество голоса гарантирует выделенный bearer QCI 1.",
    why: "Без понимания IMS кажется, что VoLTE — это «просто Skype/Telegram от оператора». На самом деле оператору нужно гарантировать задержку < 100 мс даже в загруженной соте, поэтому IMS плотно взаимодействует с ядром (EPC/5GC) для выделения приоритетных каналов.",
    toc: [
      { id: "why-ims", title: "Почему в LTE понадобился IMS" },
      { id: "ims-nodes", title: "Узлы IMS: P-CSCF, I-CSCF, S-CSCF" },
      { id: "volte-flow", title: "Установление VoLTE-вызова по шагам" },
      { id: "lab-stack", title: "Типовой лабораторный стек (IMS4G)" },
      { id: "pitfalls", title: "Подводные камни" },
      { id: "quiz", title: "Интерактивный мини-квиз" },
      { id: "summary", title: "Итог" }
    ],
    bodyHtml: `
      <h2 id="why-ims">Почему в LTE понадобился IMS</h2>
      <p>В 2G и 3G голос шёл по отдельной инфраструктуре с коммутацией каналов (CS). В 4G ядро EPC стало <strong>all-IP</strong> — CS-части больше нет. Есть два выхода:</p>
      <ul>
        <li><strong>CSFB (Circuit Switched Fallback)</strong> — костыль раннего 4G: на время звонка телефон сбрасывает сеть в 3G/2G, а после разговора возвращается в LTE.</li>
        <li><strong>VoLTE (Voice over LTE)</strong> — полноценный голос поверх IP-сети через надстройку <strong>IMS</strong>. Звонок соединяется за 1–2 секунды, интернет 4G не пропадает, а качество речи выше (HD Voice / AMR-WB).</li>
      </ul>
      <p><strong>Интуиция:</strong> IMS — это «надстройка», а не отдельный «этаж» каркаса. Он стоит за PGW (или UPF в 5G), точно так же как внешний интернет, но имеет спецдоступ к управлению качеством связи (QoS) внутри ядра.</p>

      <h2 id="ims-nodes">Узлы IMS: P-CSCF, I-CSCF, S-CSCF</h2>
      <p>Управление вызовами в IMS строится на протоколе <strong>SIP (Session Initiation Protocol)</strong> и тройке серверов <strong>CSCF (Call Session Control Function)</strong>:</p>
      <table class="responsive">
        <thead><tr><th>Узел</th><th>Расшифровка</th><th>Роль в звонке</th><th>Аналогия</th></tr></thead>
        <tbody>
          <tr><td data-label="Узел"><strong>P-CSCF</strong></td><td data-label="Расшифровка">Proxy CSCF</td><td data-label="Роль">Первая точка контакта UE в IMS: шифрует SIP (IPsec), сжимает заголовки и просит ядро (PCRF/PCF) выделить QoS</td><td data-label="Аналогия">Приёмная на входе</td></tr>
          <tr><td data-label="Узел"><strong>I-CSCF</strong></td><td data-label="Расшифровка">Interrogating CSCF</td><td data-label="Роль">Спрашивает у HSS, какой именно S-CSCF обслуживает нужного абонента, и перенаправляет вызов</td><td data-label="Аналогия">Справочная</td></tr>
          <tr><td data-label="Узел"><strong>S-CSCF</strong></td><td data-label="Расшифровка">Serving CSCF</td><td data-label="Роль">Главный «мозг» IMS: регистрирует абонента, проверяет ключи через HSS, маршрутизирует SIP INVITE</td><td data-label="Аналогия">Главный диспетчер</td></tr>
        </tbody>
      </table>

      <h2 id="volte-flow">Установление VoLTE-вызова по шагам</h2>
      <ol class="steps">
        <li><b>Подключение к APN <code>ims</code> (QCI 5):</b> при регистрации в LTE телефон поднимает отдельный bearer с высоким приоритетом <strong>QCI 5</strong> специально для SIP-сигнализации.</li>
        <li><b>SIP REGISTER:</b> UE регистрируется в S-CSCF через P-CSCF и I-CSCF — теперь сеть знает, как до него дозвониться.</li>
        <li><b>SIP INVITE:</b> абонент А жмёт «Позвонить». Через P-CSCF → S-CSCF запрос уходит абоненту Б, согласуются аудиокодеки (SDP).</li>
        <li><b>Выделение QCI 1 Dedicated Bearer:</b> P-CSCF сообщает политике ядра (PCRF → PGW → SGW → eNB): «идёт голосовой звонок!». Ядро создаёт <strong>Dedicated Bearer QCI 1</strong> с гарантированной пропускной способностью (GBR) и минимальной задержкой.</li>
        <li><b>Разговор (RTP) и завершение (SIP BYE):</b> голос летит RTP-пакетами по QCI 1; после нажатия «Отбой» <code>QCI 1</code> сразу удаляется, а <code>QCI 5</code> остаётся дежурить.</li>
      </ol>

      <h2 id="lab-stack">Типовой лабораторный стек (IMS4G)</h2>
      <p>На учебном стенде 4G/VoLTE обычно используют связку:</p>
      <ul>
        <li><strong>Open5GS</strong> (EPC: MME, HSS, SGW, PGW, PCRF) — лицензия <code>AGPL-3.0</code>;</li>
        <li><strong>Kamailio IMS</strong> (реализует P-CSCF, I-CSCF, S-CSCF) — лицензия <code>GPLv2</code>;</li>
        <li><strong>FHoSS / PyHSS</strong> (база IMS-профилей) — состав и версии конкретной сборки <code>ims4g</code> уточняются под стенд.</li>
      </ul>

      <h2 id="pitfalls">Подводные камни</h2>
      <div class="pitfall-grid">
        <div class="pitfall-card"><span class="pitfall-num">01</span><strong>IMS ≠ отдельное звено каркаса.</strong><p>Трафик VoLTE всё равно проходит UE → RAN → Core (SGW/PGW) и только за ядром попадает в IMS.</p></div>
        <div class="pitfall-card"><span class="pitfall-num">02</span><strong>Голос в 5G NSA vs 5G SA.</strong><p>В 5G SA голос идёт как <strong>VoNR</strong> поверх 5GC+IMS. А в 5G NSA — обычно через <strong>VoLTE</strong> на LTE-якоре (или EPS Fallback).</p></div>
      </div>

      <h2 id="quiz">Интерактивный мини-квиз</h2>
      <div class="lesson-quiz-slot" data-lesson-quiz="lesson-05"></div>

      <h2 id="summary">Итог</h2>
      <ul>
        <li>VoLTE = голос по IP поверх LTE с гарантированным качеством через надстройку <strong>IMS</strong>.</li>
        <li>Сигнализация звонка — <strong>SIP</strong> (QCI 5) через тройку <strong>P-CSCF / I-CSCF / S-CSCF</strong>; сам голос — <strong>RTP</strong> по выделенному <strong>QCI 1</strong>.</li>
        <li>Типовой открытый стек: <code>srsRAN 4G + Open5GS + Kamailio IMS</code>.</li>
      </ul>

      <div class="callout warn">
        <p class="label">Источники</p>
        <p><a href="https://open5gs.org/open5gs/docs/tutorial/02-VoLTE-setup/" target="_blank" rel="noopener">Open5GS VoLTE Tutorial</a>, 3GPP TS 23.228 (IMS), материалы курса.</p>
      </div>
    `,
    openQuestions: [
      { id: "l5-open-1", topic: "ims", keywords: ["qci 5", "qci 1", "sip", "голос"], q: "Зачем при VoLTE-звонке нужны два разных канала: QCI 5 и QCI 1?", hint: "Один для сигнализации, другой для самой речи.", answer: "QCI 5 — постоянный высокоприоритетный bearer для SIP-сигнализации (регистрация, вызов). QCI 1 — выделенный bearer с гарантированной задержкой (GBR), который создаётся на время самого разговора для передачи голосовых RTP-пакетов." },
      { id: "l5-open-2", topic: "ims", keywords: ["p-cscf", "i-cscf", "s-cscf", "вход", "регистр"], q: "В чём разница между P-CSCF, I-CSCF и S-CSCF?", hint: "Вспомни аналогию: приёмная, справочная, главный диспетчер.", answer: "P-CSCF — входная точка для UE и запрос QoS; I-CSCF — находит через HSS нужный S-CSCF; S-CSCF — основной сервер, который регистрирует абонента и управляет маршрутизацией вызова." }
    ],
    prevLesson: { id: "lesson-04", label: "← Занятие 04 «srsRAN 4G + Open5GS на стенде»" },
    nextLesson: { id: "lesson-06", label: "Занятие 06 «5G SA: OCUDU + Open5GS 5GC» →" }
  },

  /* ========================================================================
     ЗАНЯТИЕ 06 · 5G SA: OCUDU + Open5GS 5GC
     ======================================================================== */
  "lesson-06": {
    id: "lesson-06",
    num: "06",
    title: "5G SA: OCUDU + Open5GS 5GC",
    lede: "Как устроена настоящая 5G Standalone сеть: расщепление gNB на CU/DU/RU (OCUDU) и сервис-ориентированное ядро 5GC (SBA).",
    chips: [
      { k: "Этап", v: "3" },
      { k: "Темы", v: "net-003 + net-002" },
      { k: "Лицензия OCUDU", v: "BSD 3-Clause" }
    ],
    memo: "5G SA (Standalone) не опирается на 4G: базовая станция gNB (на стенде — OCUDU, преемник srsRAN Project под Linux Foundation) подключается напрямую к сервис-ориентированному ядру 5GC (Open5GS). Внутри gNB функции делятся на CU («мозг») и DU («радио в реальном времени»), а в 5GC место MME/SGW/PGW занимают микросервисы AMF, SMF и UPF.",
    why: "Это целевая архитектура современной связи и лабораторий 5G. Понимание CU/DU и соответствия EPC ↔ 5GC позволяет сразу читать конфиги OCUDU и логи Open5GS 5GC без путаницы с 4G.",
    toc: [
      { id: "ocudu-story", title: "OCUDU: преемник srsRAN Project" },
      { id: "cudu-split", title: "Зачем gNB делят на CU, DU и RU" },
      { id: "5gc-sba", title: "Ядро 5GC (SBA) и сравнение с EPC" },
      { id: "slicing", title: "PDU Session и Network Slicing" },
      { id: "license-ocudu", title: "Лицензия BSD 3-Clause и 3GPP SEP" },
      { id: "quiz", title: "Интерактивный мини-квиз" },
      { id: "summary", title: "Итог" }
    ],
    bodyHtml: `
      <h2 id="ocudu-story">OCUDU: преемник srsRAN Project</h2>
      <p><strong>OCUDU</strong> — открытый 5G (и beyond) CU/DU-проект под управлением <strong>Linux Foundation</strong>. С декабря 2025 разработка <code>srsRAN Project</code> перешла в OCUDU, а старый репозиторий <code>srsran/srsRAN_Project</code> переведён в архив (июнь 2026).</p>
      <ul>
        <li><strong>Не альтернатива 4G:</strong> для 4G-стенда остаётся <code>srsRAN 4G + Open5GS EPC</code>; для 5G SA — <code>OCUDU + Open5GS 5GC</code>.</li>
        <li><strong>Репозитории:</strong> <code>gitlab.com/ocudu/ocudu</code>, зеркало <code>github.com/ocudu/ocudu</code>, документация <code>docs.ocudu.org</code>.</li>
      </ul>

      <h2 id="cudu-split">Зачем gNB делят на CU, DU и RU</h2>
      <p>В 4G вся базовая станция eNB чаще всего была одной монолитной коробкой. В 5G NR / O-RAN базовую станцию <strong>gNB</strong> расщепили на три логических блока:</p>
      <div class="flow" role="img" aria-label="Разделение gNB: RU у антенны -> Fronthaul -> DU -> F1 -> CU -> N2/N3 -> 5GC">
        <div class="node"><b>RU (Radio Unit)</b><span>антенны, RF, low-PHY</span></div>
        <div class="link"><span>Fronthaul</span></div>
        <div class="node"><b>DU (Distributed)</b><span>RLC, MAC, high-PHY (RT)</span></div>
        <div class="link"><span>F1</span></div>
        <div class="node"><b>CU (Central)</b><span>RRC, PDCP, SDAP</span></div>
        <div class="link"><span>N2 / N3</span></div>
        <div class="node"><b>5GC (Open5GS)</b><span>AMF · SMF · UPF</span></div>
      </div>
      <ul>
        <li><strong>CU (Central Unit) — «мозг»:</strong> не требует жёсткого реального времени (RRC, PDCP), делится на <code>CU-CP</code> (управление) и <code>CU-UP</code> (данные). Один CU может обслуживать сразу много DU.</li>
        <li><strong>DU (Distributed Unit) — «рефлексы»:</strong> работает в жёстком реальном времени (планировщик MAC, HARQ, RLC, верхняя часть PHY).</li>
        <li><strong>RU (Radio Unit) — «антенна и радио»:</strong> цифро-аналоговое преобразование, усиление, антенны.</li>
      </ul>

      <h2 id="5gc-sba">Ядро 5GC (SBA) и сравнение с EPC</h2>
      <p>Вместо жёстких «точка-точка» связей ядро 5G построено по принципу <strong>SBA (Service-Based Architecture)</strong>: сетевые функции (NF) регистрируются в каталоге <strong>NRF</strong> и общаются друг с другом через REST API поверх HTTP/2 — как обычные облачные микросервисы.</p>

      <table class="responsive">
        <thead><tr><th>Функция</th><th>В 4G EPC</th><th>В 5G 5GC (SBA)</th><th>Что изменилось</th></tr></thead>
        <tbody>
          <tr><td data-label="Функция">Доступ и мобильность</td><td data-label="4G EPC">MME</td><td data-label="5G 5GC"><strong>AMF</strong> (интерфейс <code>N2</code>)</td><td data-label="Изменение">MME разделили на доступ (AMF) и сессии (SMF)</td></tr>
          <tr><td data-label="Функция">Управление сессиями</td><td data-label="4G EPC">MME + SGW-C/PGW-C</td><td data-label="5G 5GC"><strong>SMF</strong></td><td data-label="Изменение">Отдельный контроллер PDU-сессий и IP-адресов</td></tr>
          <tr><td data-label="Функция">Пользовательский трафик</td><td data-label="4G EPC">SGW + PGW (<code>S1-U → SGi</code>)</td><td data-label="5G 5GC"><strong>UPF</strong> (<code>N3 → N6</code>)</td><td data-label="Изменение">Чистая быстрая плоскость данных, можно ставить близко к краю (Edge)</td></tr>
          <tr><td data-label="Функция">Абоненты и SIM</td><td data-label="4G EPC">HSS (<code>S6a</code>)</td><td data-label="5G 5GC"><strong>UDM + AUSF</strong></td><td data-label="Изменение">Хранение данных (UDM) отделено от сервера аутентификации (AUSF)</td></tr>
          <tr><td data-label="Функция">Поиск сервисов</td><td data-label="4G EPC">статические конфиги</td><td data-label="5G 5GC"><strong>NRF</strong></td><td data-label="Изменение">Динамическое обнаружение сетевых функций (Service Discovery)</td></tr>
        </tbody>
      </table>

      <div class="sim-box" data-sim="epc-5gc-lab"></div>

      <h2 id="slicing">PDU Session и Network Slicing</h2>
      <p>Главная идея 5G — <strong>сеть под разные типы трафика</strong>. Благодаря разделению на AMF/SMF/UPF оператор может нарезать одну физическую инфраструктуру на изолированные логические слои (<strong>Network Slicing</strong>, идентификатор <code>S-NSSAI</code>): один слайс под сверхскоростной видеопоток (eMBB), второй под миллисекундные задержки роботов (URLLC), третий под миллионы IoT-датчиков (mMTC).</p>

      <h2 id="license-ocudu">Лицензия BSD 3-Clause и 3GPP SEP</h2>
      <div class="callout warn">
        <p class="label">Правовые нюансы OCUDU</p>
        <p><strong>BSD 3-Clause Open MPI variant</strong> — пермиссивная лицензия, дружелюбная к коммерческим продуктам (нужно сохранять copyright и не использовать имена авторов в рекламе). Но помни два ограничения: 1) в BSD нет явной патентной лицензии, а реализация 3GPP-стандартов может затрагивать стандартно-существенные патенты (<strong>SEP</strong>); 2) нельзя смешивать BSD-код OCUDU с AGPL-кодом srsRAN 4G в одном бинарнике без юрпроверки.</p>
      </div>

      <h2 id="quiz">Интерактивный мини-квиз</h2>
      <div class="lesson-quiz-slot" data-lesson-quiz="lesson-06"></div>

      <h2 id="summary">Итог</h2>
      <ul>
        <li>Стенд 5G SA: <strong>OCUDU</strong> (gNB CU/DU, BSD 3-Clause) + <strong>Open5GS 5GC</strong> (AMF, SMF, UPF, UDM, AUSF, NRF).</li>
        <li>Интерфейсы: <code>N2</code> — Control plane (gNB ↔ AMF), <code>N3</code> — User plane (gNB ↔ UPF), <code>N6</code> — выход в сеть.</li>
        <li>5GC строится как микросервисная архитектура (SBA) с поддержкой Network Slicing.</li>
      </ul>

      <div class="callout warn">
        <p class="label">Источники</p>
        <p><a href="https://github.com/ocudu/ocudu" target="_blank" rel="noopener">OCUDU GitHub</a>, <a href="https://docs.ocudu.org" target="_blank" rel="noopener">docs.ocudu.org</a>, 3GPP TS 23.501 (5G System Architecture), Open5GS docs.</p>
      </div>
    `,
    openQuestions: [
      { id: "l6-open-1", topic: "5g-sa", keywords: ["amf", "smf", "upf", "sba"], q: "Как функции 4G EPC (MME, SGW, PGW) перераспределились в 5G Core (5GC)?", hint: "Вспомни тройку AMF, SMF, UPF.", answer: "MME разделился на AMF (доступ и мобильность, N2) и SMF (управление PDU-сессиями). Плоскость данных SGW+PGW объединилась в быстрый UPF (N3 → N6). Вместо жёстких связей в 5GC работает сервисная шина SBA с каталогом NRF." },
      { id: "l6-open-2", topic: "5g-sa", keywords: ["cu", "du", "реальн", "протокол"], q: "Зачем в 5G (и OCUDU) базовую станцию gNB делят на CU и DU?", hint: "CU — «мозг», DU — «реальное время».", answer: "CU отвечает за верхние протоколы (RRC/PDCP) и может стоять централизованно, обслуживая несколько DU. DU отвечает за задачи жёсткого реального времени (MAC, RLC, high-PHY) ближе к антенне/RU." }
    ],
    prevLesson: { id: "lesson-05", label: "← Занятие 05 «IMS и VoLTE»" },
    nextLesson: { id: "lesson-07", label: "Занятие 07 «QuaDRiGa, 5G NTN и WiMAX» →" }
  },

  /* ========================================================================
     ЗАНЯТИЕ 07 · QuaDRiGa, 5G NTN И WiMAX
     ======================================================================== */
  "lesson-07": {
    id: "lesson-07",
    num: "07",
    title: "QuaDRiGa, 5G NTN и WiMAX",
    lede: "Три важные смежные ветки курса: моделирование 3D-радиоканалов в QuaDRiGa, 5G через спутники (NTN) и историческая альтернатива WiMAX.",
    chips: [
      { k: "Этапы", v: "4–6" },
      { k: "Темы", v: "rad-001 / rad-002 / net-005" },
      { k: "Фокус", v: "Канал · Космос · История" }
    ],
    memo: "QuaDRiGa моделирует реалистичный 3D MIMO и спутниковый радиоканал до выхода в эфир (лицензия строго non-commercial). 5G NTN выводит связь на орбиты LEO/MEO/GEO, где главные враги — огромная задержка RTT и доплеровский сдвиг. WiMAX (IEEE 802.16) — исторический конкурент раннего LTE на базе OFDMA.",
    why: "Эти три темы замыкают обязательный стартовый список курса: QuaDRiGa даёт мост от теории сигналов к научному моделированию, 5G NTN показывает пределы физики стандарта 5G, а WiMAX объясняет, почему победил путь 3GPP.",
    toc: [
      { id: "quadriga", title: "QuaDRiGa: генератор радиоканалов" },
      { id: "ntn", title: "5G NTN: связь через спутники" },
      { id: "wimax", title: "WiMAX (IEEE 802.16) vs LTE" },
      { id: "quiz", title: "Интерактивный мини-квиз" },
      { id: "summary", title: "Итог" }
    ],
    bodyHtml: `
      <h2 id="quadriga">QuaDRiGa: генератор радиоканалов</h2>
      <p><strong>QuaDRiGa (QUAsi Deterministic RadIo channel GenerAtor)</strong> — научный инструмент моделирования радиоканалов от немецкого института <strong>Fraunhofer HHI</strong> (актуальная ветка v2.8.1, MATLAB/Octave).</p>
      <ul>
        <li><strong>Зачем нужен:</strong> прежде чем тратить миллионы на вышки или спутники, инженеры моделируют, как радиоволна отражается от зданий, затухает, сдвигается по доплеру и ведёт себя в 3D MIMO (в том числе для сценариев 5G и спутниковых каналов NTN).</li>
        <li><strong>Ключевые параметры модели:</strong> профиль задержек многолучевости (PDP), углы прихода/излучения (AoA/AoD), скорость движения (доплер), пространственная корреляция антенн (влияет на MIMO rank!).</li>
      </ul>
      <div class="callout warn">
        <p class="label">Строго non-commercial!</p>
        <p>Лицензия QuaDRiGa разрешает <strong>только научные, образовательные и стандартизационные цели</strong>. Использовать её в платном продукте или коммерческой услуге без отдельного договора с Fraunhofer HHI запрещено.</p>
      </div>

      <h2 id="ntn">5G NTN: связь через спутники</h2>
      <p><strong>NTN (Non-Terrestrial Networks)</strong> — ветка стандартов 3GPP (начиная с Rel-17), позволяющая 5G работать через спутники и высотные платформы (HAPS) там, где нет наземных вышек: океаны, горы, удалённые регионы.</p>
      <p>Архитектура включает два радиоучастка: <strong>Service link</strong> (UE ↔ спутник) и <strong>Feeder link</strong> (спутник ↔ наземный шлюз Gateway → 5GC). Но космос ломает привычные таймеры наземного 5G из-за двух эффектов:</p>
      <ul>
        <li><strong>Огромная задержка распространения (RTT):</strong> свет бежит 300 000 км/с, поэтому до геостационарного спутника (35 786 км) туда-обратно уходит ~250–500 мс. Приходится менять таймеры HARQ и процедуры RACH!</li>
        <li><strong>Сильный доплеровский сдвиг:</strong> низкоорбитальный спутник LEO (600 км) несётся со скоростью ~7,5 км/с — частота несущей «уплывает» на десятки килогерц, что разрушает ортогональность OFDM без предварительной компенсации (pre-compensation).</li>
      </ul>

      <div class="sim-box" data-sim="ntn-orbit-lab"></div>

      <p><strong>Стеки для исследований 5G NTN:</strong> OpenAirInterface (лицензия <code>CSSL v1.0</code> — исследования/тестирование, коммерция FRAND), ветки OCUDU, MATLAB 5G Toolbox (коммерческая) + каналы QuaDRiGa.</p>

      <h2 id="wimax">WiMAX (IEEE 802.16) vs LTE</h2>
      <p><strong>WiMAX (Worldwide Interoperability for Microwave Access, стандарт IEEE 802.16)</strong> в конце 2000-х был главным конкурентом раннего 4G LTE. Технологически он был очень сильным — одним из первых массово внедрил <strong>OFDMA</strong> и MIMO.</p>
      <table class="responsive">
        <thead><tr><th>Критерий</th><th>WiMAX (IEEE 802.16)</th><th>4G LTE (3GPP)</th></tr></thead>
        <tbody>
          <tr><td data-label="Критерий">Организация</td><td data-label="WiMAX">IEEE (мир Wi-Fi / IT)</td><td data-label="LTE">3GPP (мир мобильных операторов)</td></tr>
          <tr><td data-label="Критерий">Радиодоступ</td><td data-label="WiMAX">OFDMA (и вниз, и вверх)</td><td data-label="LTE">OFDMA вниз, SC-FDMA вверх (меньше PAPR → дольше батарея)</td></tr>
          <tr><td data-label="Критерий">Совместимость</td><td data-label="WiMAX">Новая отдельная сеть без плавного моста из 2G/3G</td><td data-label="LTE">Плавная эволюция от GSM/UMTS, единые SIM и роуминг</td></tr>
          <tr><td data-label="Критерий">Итог рынка</td><td data-label="WiMAX">Остался в нишевых фиксированных / ведомственных сетях</td><td data-label="LTE">Стал глобальным стандартом 4G и основой перехода к 5G</td></tr>
        </tbody>
      </table>

      <h2 id="quiz">Интерактивный мини-квиз</h2>
      <div class="lesson-quiz-slot" data-lesson-quiz="lesson-07"></div>

      <h2 id="summary">Итог</h2>
      <ul>
        <li><strong>QuaDRiGa</strong> — эталонная 3D MIMO и NTN канальная модель (только non-commercial).</li>
        <li><strong>5G NTN</strong> — спутниковый 5G; выбор орбиты LEO/MEO/GEO — всегда компромисс между задержкой RTT, доплером и площадью покрытия.</li>
        <li><strong>WiMAX</strong> показал силу OFDMA, но уступил LTE из-за экосистемы 3GPP, энергоэффективности uplink и совместимости с 2G/3G.</li>
      </ul>

      <div class="callout warn">
        <p class="label">Источники</p>
        <p><a href="https://quadriga-channel-model.de/" target="_blank" rel="noopener">QuaDRiGa (Fraunhofer HHI)</a>, <a href="https://github.com/openairinterface/openairinterface5g" target="_blank" rel="noopener">OpenAirInterface</a>, 3GPP TR 38.811 / 38.821 (NTN), IEEE 802.16 / ns-3 WiMAX.</p>
      </div>
    `,
    openQuestions: [
      { id: "l7-open-1", topic: "extra", keywords: ["задерж", "доплер", "leo", "geo"], q: "Какие две физические проблемы возникают в 5G NTN и как они различаются на орбитах LEO и GEO?", hint: "Подумай о расстоянии до спутника и скорости его движения.", answer: "Задержка распространения (RTT) и доплеровский сдвиг. На GEO (~35 786 км) огромная задержка (~250+ мс), но спутник висит над точкой (почти нет доплера). На LEO (~600 км) задержка мала (~5–20 мс), но из-за высокой орбитальной скорости (~7,5 км/с) возникает сильный доплеровский сдвиг." },
      { id: "l7-open-2", topic: "extra", keywords: ["3gpp", "совмест", "батаре", "экосистем"], q: "Почему LTE победил WiMAX на массовом мобильном рынке, несмотря на схожий OFDMA?", hint: "Подумай про операторов 2G/3G и батарею телефона.", answer: "LTE обеспечивал плавную миграцию для операторов 2G/3G (единая экосистема 3GPP, SIM, роуминг) и использовал SC-FDMA в uplink с меньшим PAPR для экономии батареи UE." }
    ],
    prevLesson: { id: "lesson-06", label: "← Занятие 06 «5G SA: OCUDU + Open5GS 5GC»" }
  }
};
