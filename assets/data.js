/* ==========================================================================
   CoachCHAT 2.0 · Core Data (data.js)
   План курса (01–07), карта знаний, таблица лицензий, лабораторный чек-лист,
   шпаргалка команд srsRAN/Open5GS, мини-игры и 46 карточек с мнемониками.
   ========================================================================== */

window.COURSE_DATA = {
  meta: {
    title: "Конспекты и лаборатория 2G–5G",
    eyebrow: "CoachCHAT · учебная оболочка",
    lede: "Одна точка входа: 7 полноценных занятий от каркаса 2G–5G до OCUDU, VoLTE и 5G NTN, 9 живых симуляторов, тесты, числовые тренажёры, интервальные карточки и шпаргалка для печати.",
    sprint: "15.12.2026",
    level: "L2–L3 (закрепление L3–L4)",
    updated: "11.12.2026",
    format: "7 занятий · офлайн PWA"
  },

  roadmap: [
    {
      id: "lesson-01",
      num: "01",
      stage: "Этап 0",
      topicId: "net-006",
      domain: "Сети связи",
      title: "Карта сети 2G–5G",
      sub: "Этап 0 · Эволюция сотовых сетей · net-006",
      readTime: "15–20 мин",
      checkpoint: "Объяснить путь UE → RAN → Core → интернет и разницу 2G/3G/4G/5G",
      summary: "Каркас мобильной сети, плоскости Control/User plane, эволюция поколений, путь пакета и раскладка инструментов курса."
    },
    {
      id: "lesson-02",
      num: "02",
      stage: "Этап F",
      topicId: "rad-003",
      domain: "Радио и сигналы",
      title: "Сигналы и процессы",
      sub: "Этап F · Фундамент радио · rad-003",
      readTime: "25–35 мин",
      checkpoint: "Объяснить спектр, модуляцию, OFDM, MIMO, SINR и как это видно в логах RAN",
      summary: "Частота и длина волны, спектр и PRB, QAM-созвездия, OFDM и нумерология 5G, MIMO, предел Шеннона и Link Adaptation."
    },
    {
      id: "lesson-03",
      num: "03",
      stage: "Этап 1",
      topicId: "net-002",
      domain: "Сети связи",
      title: "4G: EPC, eNB и путь пакета",
      sub: "Этап 1 · Архитектура LTE · net-001 / net-002",
      readTime: "20–25 мин",
      checkpoint: "Объяснить роли MME, HSS, SGW, PGW, интерфейсы S1/S5/S6a и процедуру Attach",
      summary: "Разбор ядра EPC («MME думает, SGW везёт, PGW выпускает, HSS помнит»), GTP-U туннели, Default Bearer и детальный путь пакета."
    },
    {
      id: "lesson-04",
      num: "04",
      stage: "Этап 1",
      topicId: "net-001",
      domain: "Сети связи",
      title: "srsRAN 4G + Open5GS EPC на стенде",
      sub: "Этап 1 · Кто есть кто на стенде · net-001 + net-002",
      readTime: "20–25 мин",
      checkpoint: "Разводить srsRAN 4G и OCUDU, понимать связку srsENB ↔ Open5GS, порты и лицензии",
      summary: "Состав srsRAN 4G (srsUE/srsENB/srsEPC), отличие от srsRAN Project/OCUDU, карта стенда, шпаргалка команд и лицензия AGPL-3.0."
    },
    {
      id: "lesson-05",
      num: "05",
      stage: "Этап 2",
      topicId: "net-004",
      domain: "Сети связи",
      title: "IMS и VoLTE: голос в LTE",
      sub: "Этап 2 · Голос поверх пакетной сети · net-004",
      readTime: "15–20 мин",
      checkpoint: "Объяснить установление VoLTE-вызова по шагам, роли SIP и P/I/S-CSCF",
      summary: "Почему в LTE нет CS-канала, стек Open5GS + Kamailio IMS + FHoSS (IMS4G), SIP-сигнализация (QCI 5) и голос (QCI 1)."
    },
    {
      id: "lesson-06",
      num: "06",
      stage: "Этап 3",
      topicId: "net-003",
      domain: "Сети связи",
      title: "5G SA: OCUDU + Open5GS 5GC",
      sub: "Этап 3 · CU/DU и сервис-ориентированное ядро · net-003",
      readTime: "20–25 мин",
      checkpoint: "Сравнить EPC и 5GC, объяснить CU/DU split и место OCUDU (Linux Foundation)",
      summary: "Преемственность srsRAN Project → OCUDU (BSD 3-Clause), архитектура CU/DU/RU (O-RAN), узлы 5GC (AMF, SMF, UPF, UDM, AUSF, NRF)."
    },
    {
      id: "lesson-07",
      num: "07",
      stage: "Этапы 4–6",
      topicId: "rad-001",
      domain: "Радио и смежные",
      title: "QuaDRiGa, 5G NTN и WiMAX",
      sub: "Этапы 4–6 · Канальные модели, спутники и история · rad-001 / rad-002 / net-005",
      readTime: "20–25 мин",
      checkpoint: "Объяснить роль QuaDRiGa, физику 5G NTN (задержка и доплер) и отличие WiMAX от LTE",
      summary: "Моделирование MIMO-каналов в QuaDRiGa (non-commercial), орбиты LEO/MEO/GEO в 5G NTN и исторический разбор WiMAX (IEEE 802.16)."
    }
  ],

  /* ========================================================================
     КАРТА ЗНАНИЙ (из coach/карта_знаний.md)
     ======================================================================== */
  knowledgeGraph: {
    nodes: [
      { id: "net-006", label: "Эволюция 2G–5G", domain: "Сети связи", lesson: "lesson-01", desc: "Базовый каркас UE → RAN → Core → внешний мир и смена поколений.", links: ["rad-003", "net-001", "net-002", "net-003", "net-005", "rad-001", "rad-002"] },
      { id: "rad-003", label: "Сигналы и процессы", domain: "Радио и сигналы", lesson: "lesson-02", desc: "Фундамент радио: спектр, QAM, OFDM, MIMO, шум, SINR и Link Adaptation.", links: ["net-001", "net-003", "rad-001"] },
      { id: "net-001", label: "srsRAN 4G", domain: "Сети связи", lesson: "lesson-04", desc: "Открытый 4G-стек (srsUE, srsENB, srsEPC). Лицензия AGPL-3.0.", links: ["net-002", "net-003", "rad-003"] },
      { id: "net-002", label: "Open5GS (EPC / 5GC)", domain: "Сети связи", lesson: "lesson-03", desc: "Открытое ядро на C (Rel-19): EPC для 4G и 5GC для 5G SA.", links: ["net-001", "net-003", "net-004"] },
      { id: "net-004", label: "IMS и VoLTE", domain: "Сети связи", lesson: "lesson-05", desc: "Голосовая подсистема поверх пакетного ядра (SIP, P/I/S-CSCF, IMS4G).", links: ["net-002", "net-001"] },
      { id: "net-003", label: "OCUDU (5G CU/DU)", domain: "Сети связи", lesson: "lesson-06", desc: "Преемник srsRAN Project под Linux Foundation. 5G CU/DU, BSD 3-Clause.", links: ["net-002", "net-001", "rad-003", "rad-002"] },
      { id: "rad-001", label: "QuaDRiGa", domain: "Радио и сигналы", lesson: "lesson-07", desc: "Генератор радиоканалов Fraunhofer HHI (v2.8.1, non-commercial).", links: ["rad-003", "rad-002", "net-001"] },
      { id: "rad-002", label: "5G NTN", domain: "Радио и сигналы", lesson: "lesson-07", desc: "Неземные сети 5G (LEO/MEO/GEO): задержка RTT, доплер, feeder link.", links: ["net-006", "rad-001", "net-003"] },
      { id: "net-005", label: "WiMAX (802.16)", domain: "Сети связи", lesson: "lesson-07", desc: "Историческая альтернатива LTE на базе OFDMA.", links: ["net-006", "rad-003"] }
    ],
    edges: [
      { a: "rad-003", b: "net-001", type: "фундамент", note: "сигналы, QAM, OFDM для 4G RAN" },
      { a: "rad-003", b: "net-003", type: "фундамент", note: "OFDM/MIMO/нумерология для 5G NR" },
      { a: "net-001", b: "net-002", type: "стенд 4G", note: "srsENB ↔ Open5GS EPC (S1-MME / S1-U)" },
      { a: "net-003", b: "net-002", type: "стенд 5G SA", note: "OCUDU gNB ↔ Open5GS 5GC (N2 / N3)" },
      { a: "net-002", b: "net-004", type: "механизм", note: "IMS/VoLTE работает поверх пакетного ядра" },
      { a: "net-001", b: "net-003", type: "поколения", note: "4G-стек vs 5G CU/DU (OCUDU — преемник srsRAN Project)" },
      { a: "rad-003", b: "rad-001", type: "механизм", note: "канальная модель опирается на физику сигналов" },
      { a: "rad-001", b: "rad-002", type: "метод", note: "моделирование спутникового канала NTN" },
      { a: "net-006", b: "net-005", type: "история", note: "WiMAX как альтернативная ветка до победы LTE" }
    ]
  },

  /* ========================================================================
     ЛИЦЕНЗИИ ИНСТРУМЕНТОВ (из знания / источники.md)
     ======================================================================== */
  licenses: [
    { tool: "srsRAN 4G", topic: "net-001", license: "AGPL-3.0", verdict: "OK с условиями", verdictCls: "warn", note: "Внутренняя учёба без распространения — ок. Сетевой доступ к модификациям требует раскрытия кода. Не смешивать с BSD-кодом OCUDU.", url: "https://github.com/srsran/srsRAN_4G" },
    { tool: "srsRAN Project", topic: "net-003", license: "AGPL-3.0 (архив)", verdict: "Архив → OCUDU", verdictCls: "err", note: "Архивирован с июня 2026; разработка перешла в OCUDU с декабря 2025.", url: "https://github.com/srsran/srsRAN_Project" },
    { tool: "Open5GS", topic: "net-002", license: "AGPL-3.0 / NewPlane", verdict: "OK с условиями", verdictCls: "warn", note: "Для учёбы AGPL-3.0; для закрытого коммерческого продукта доступна коммерческая лицензия NewPlane.", url: "https://github.com/open5gs/open5gs" },
    { tool: "OCUDU", topic: "net-003", license: "BSD 3-Clause Open MPI", verdict: "OK (permissive)", verdictCls: "ok", note: "Linux Foundation, дружелюбна к коммерции. Сохранять copyright; патентной лицензии нет (3GPP SEP проверять отдельно).", url: "https://github.com/ocudu/ocudu" },
    { tool: "IMS4G / VoLTE", topic: "net-004", license: "Зависит от стека", verdict: "Уточнить", verdictCls: "warn", note: "Типовой стек: Open5GS (AGPL-3.0) + Kamailio IMS (GPLv2) + FHoSS/HSS.", url: "https://open5gs.org/open5gs/docs/tutorial/02-VoLTE-setup/" },
    { tool: "QuaDRiGa", topic: "rad-001", license: "Fraunhofer non-commercial", verdict: "Только наука/учёба", verdictCls: "warn", note: "v2.8.1. Разрешена наука, образование и стандартизация. Коммерческий продукт/услуга — только по отдельному договору.", url: "https://quadriga-channel-model.de/" },
    { tool: "5G NTN стеки", topic: "rad-002", license: "CSSL v1.0 / AGPL / BSD", verdict: "Зависит от стека", verdictCls: "warn", note: "OpenAirInterface — CSSL v1.0 (исследования, коммерция FRAND); MATLAB 5G Toolbox — коммерческая.", url: "https://github.com/openairinterface/openairinterface5g" },
    { tool: "WiMAX (802.16)", topic: "net-005", license: "Стандарт IEEE / GPLv2", verdict: "Уточнить", verdictCls: "warn", note: "Сам стандарт IEEE 802.16 платный; открытый симулятор ns-3 WiMAX — GPLv2.", url: "https://github.com/nsnam/ns-3-dev-git" }
  ],

  /* ========================================================================
     ЛАБОРАТОРНЫЙ ЧЕК-ЛИСТ И ШПАРГАЛКА КОМАНД (P1 из идеи.md)
     ======================================================================== */
  labChecklist: [
    { id: "chk-os", cat: "Среда", text: "Проверена ОС (Linux / Ubuntu LTS / WSL2), свободные RAM и CPU-ядра для реального времени." },
    { id: "chk-sdr", cat: "Железо / SDR", text: "Подключён SDR (USRP / BladeRF) и антенны — или включён режим ZMQ (виртуальный RF без железа)." },
    { id: "chk-ports", cat: "Сеть и порты", text: "Свободны порты S1-MME (SCTP 36412), GTP-U (UDP 2152), N2 (SCTP 38412) и WebUI Open5GS (TCP 9999)." },
    { id: "chk-tun", cat: "Интерфейсы", text: "Поднят TUN-интерфейс ogstun (10.45.0.1/16) и настроен IP forwarding + NAT (iptables) для выхода в интернет." },
    { id: "chk-sim", cat: "Абонент", text: "В Open5GS WebUI / MongoDB заведён абонент: IMSI, Ki, OPc и APN (internet) совпадают с конфигом srsUE / SIM." },
    { id: "chk-core", cat: "Запуск ядра", text: "Запущены сервисы Open5GS (MME, HSS, SGW-C/U, PGW/SMF, UPF) — нет конфликта со встроенным srsepc!" },
    { id: "chk-ran", cat: "Запуск RAN", text: "Запущен srsENB / OCUDU gNB; в логе видно S1 Setup Response / NG Setup Response (RAN подключился к ядру)." },
    { id: "chk-ue", cat: "Проверка успеха", text: "UE зарегистрировался (Attach / Registration Complete), получил IP 10.45.0.x и проходит ping через ogstun." }
  ],

  cliCheatsheet: [
    { cmd: "systemctl status open5gs-mmed open5gs-sgwcd open5gs-sgwud open5gs-smfd open5gs-upfd", layer: "Core · 4G EPC", why: "Проверяет, что все нужные демоны ядра Open5GS запущены и не упали с ошибкой конфига." },
    { cmd: "ip addr show ogstun", layer: "Core · U-plane", why: "Показывает виртуальный сетевой интерфейс ядра (обычно 10.45.0.1/16), через который трафик UE выходит наружу." },
    { cmd: "sudo sysctl -w net.ipv4.ip_forward=1", layer: "Linux · Маршрут", why: "Разрешает ядру Linux пересылать IP-пакеты из туннеля ogstun в реальный интернет." },
    { cmd: "sudo srsenb enb.conf", layer: "RAN · 4G", why: "Запускает базовую станцию 4G (eNodeB). Ищи в логе S1 Setup Response — значит связь с MME (S1-MME) поднялась." },
    { cmd: "sudo srsue ue.conf", layer: "UE · 4G", why: "Запускает программный 4G-модем. В логе жди: Found Cell → RRC Connected → Network attach successful → IP." },
    { cmd: "tail -f /var/log/open5gs/mme.log", layer: "Логи · C-plane", why: "Живые логи MME: тут видно S1-MME handshake, Attach Request, проверку SIM и причины отказа регистрации." },
    { cmd: "sudo tshark -i lo -f 'sctp or port 2152'", layer: "Диагностика", why: "Перехватывает S1-MME/N2 (SCTP — Control plane) и GTP-U (UDP 2152 — User plane) на стенде." },
    { cmd: "gnb -c gnb_rf_b200_tdd_n78_20mhz.yml", layer: "RAN · 5G OCUDU", why: "Запускает 5G SA gNB (CU/DU). В логе проверяй NG Setup с AMF (N2) и живые метрики SINR / MCS / PRB / BLER." }
  ],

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
        { label: "OCUDU", target: "RAN", hint: "5G CU/DU, преемник srsRAN Project (Linux Foundation)" },
        { label: "IMS4G / Kamailio", target: "IMS", hint: "Голосовая надстройка над пакетной сетью" },
        { label: "QuaDRiGa", target: "Радио", hint: "Модель распространения радиоканала (Fraunhofer)" },
        { label: "WiMAX (802.16)", target: "RAN", hint: "Альтернативный радиостандарт доступа" },
        { label: "srsENB (srsRAN 4G)", target: "RAN", hint: "Базовая станция 4G LTE" },
        { label: "5GC (AMF/SMF/UPF)", target: "Core", hint: "Сервис-ориентированное ядро 5G" }
      ]
    },
    {
      id: "match-gen",
      title: "Поколения 2G–5G",
      desc: "Соотнеси термины, узлы и ключевые идеи с их поколением мобильной связи.",
      categories: ["2G", "3G", "4G", "5G"],
      items: [
        { label: "BTS + BSC, GPRS/EDGE", target: "2G", hint: "GSM: цифровой голос и первые пакетные данные" },
        { label: "NodeB + RNC (UMTS/WCDMA)", target: "3G", hint: "CS + PS, мобильный интернет для масс" },
        { label: "eNB + EPC (all-IP), VoLTE", target: "4G", hint: "LTE: всё перешло в IP" },
        { label: "gNB (CU/DU) + 5GC (SBA), VoNR", target: "5G", hint: "NR: slicing, low latency, разные типы трафика" },
        { label: "Bearer + фиксированный SCS 15 кГц", target: "4G", hint: "Сессия трафика и фиксированная сетка LTE" },
        { label: "PDU session + нумерология μ = 0…4", target: "5G", hint: "Гибкая сетка поднесущих и сессия 5G" }
      ]
    },
    {
      id: "match-epc5gc",
      title: "Узлы ядра: 4G EPC vs 5G 5GC vs IMS",
      desc: "Разложи ключевые сетевые функции по их архитектурам.",
      categories: ["4G EPC", "5G 5GC", "IMS / Голос"],
      items: [
        { label: "MME (сигнализация LTE)", target: "4G EPC", hint: "MME думает: attach, мобильность, S1-MME" },
        { label: "SGW / PGW (шлюзы LTE)", target: "4G EPC", hint: "SGW везёт, PGW выпускает в интернет" },
        { label: "AMF (доступ и мобильность)", target: "5G 5GC", hint: "Наследник части функций MME в 5G (интерфейс N2)" },
        { label: "SMF + UPF (сессии и трафик)", target: "5G 5GC", hint: "SMF управляет PDU session, UPF гонит трафик (N3→N6)" },
        { label: "P-CSCF / I-CSCF / S-CSCF", target: "IMS / Голос", hint: "SIP-узлы голосовой надстройки VoLTE / VoNR" },
        { label: "NRF (каталог сервисов SBA)", target: "5G 5GC", hint: "Network Repository Function в сервис-ориентированном 5GC" }
      ]
    }
  ],

  /* ========================================================================
     СКВОЗНОЙ ГЛОССАРИЙ И КАРТОЧКИ ИНТЕРВАЛЬНОГО ПОВТОРЕНИЯ (46 ШТ.)
     Включает оригинальные карточки и мнемоники из знания/сети-связи/карточки.md
     ======================================================================== */
  glossary: [
    // Занятие 01 — Карта сети 2G–5G (с мнемониками из карточки.md)
    { id: "t-framework", term: "Три звена каркаса", orig: "UE → RAN → Core → внешний мир", meaning: "Устройство (UE) → радиосеть (RAN) → ядро (Core) → интернет / PSTN. Поколения меняют детали, но не схему.", mnemonic: "«У-Р-К»: устройство, радио, ядро", lesson: "01", topic: "ran-core", tag: "Каркас" },
    { id: "t-ue", term: "UE", orig: "User Equipment", meaning: "Абонентское устройство: телефон, модем, радиомодуль (на стенде — srsUE).", mnemonic: "«Ты сам» в аналогии со зданием", lesson: "01", topic: "ran-core", tag: "Каркас" },
    { id: "t-ran", term: "RAN", orig: "Radio Access Network", meaning: "Радиоучасток: базовая станция и управление радиоресурсами. Доводит радио до устройства.", mnemonic: "«Вахта и лифт»: доводят до этажа", lesson: "01", topic: "ran-core", tag: "Каркас" },
    { id: "t-core", term: "Core", orig: "Core Network", meaning: "Ядро сети: проверяет SIM, держит сессии и мобильность, выпускает трафик во внешние сети.", mnemonic: "«Администрация»: проверяет пропуск и выпускает в город", lesson: "01", topic: "ran-core", tag: "Каркас" },
    { id: "t-planes", term: "C-plane / U-plane", orig: "Control / User plane", meaning: "Control plane — сигнализация (кто ты, можно ли, handover). User plane — сам трафик (сайты, видео, голос).", mnemonic: "Паспортный контроль и багаж", lesson: "01", topic: "planes", tag: "Каркас" },
    { id: "t-enb-gnb", term: "eNB / gNB", orig: "evolved NodeB / next-gen NodeB", meaning: "Базовая станция 4G LTE (eNB) и базовая станция 5G NR (gNB, часто делится на CU и DU).", mnemonic: "e — evolved (4G), g — next-gen (5G)", lesson: "01", topic: "generations", tag: "Поколения" },
    { id: "t-epc-5gc", term: "EPC / 5GC", orig: "Evolved Packet Core / 5G Core", meaning: "Пакетное ядро 4G (all-IP) и сервис-ориентированное ядро 5G (SBA).", mnemonic: "EPC — всё в IP; 5GC — микросервисы под разные типы трафика", lesson: "01", topic: "generations", tag: "Поколения" },
    { id: "t-cs-ps", term: "CS / PS", orig: "Circuit Switched / Packet Switched", meaning: "Коммутация каналов (выделенный голосовой канал 2G/3G) и коммутация пакетов (данные; в 4G/5G всё пакетное).", mnemonic: "Канал «выделен целиком» vs пакеты «едут по очереди»", lesson: "01", topic: "generations", tag: "Поколения" },
    { id: "t-bearer", term: "Bearer / PDU session", orig: "EPS Bearer / PDU Session", meaning: "Логическая сессия трафика с параметрами QoS: bearer в 4G, PDU session в 5G.", mnemonic: "«Носитель» в 4G, «сессия» в 5G", lesson: "01", topic: "sessions", tag: "Сессии" },
    { id: "t-nsasa", term: "5G NSA vs SA", orig: "Non-Standalone / Standalone", meaning: "NSA — 5G-радио с опорой на LTE-якорь и EPC. SA — независимая 5G-сеть с gNB и ядром 5GC.", mnemonic: "SA — сам по себе; NSA — на плечах 4G", lesson: "01", topic: "generations", tag: "Поколения" },
    { id: "t-2g-data", term: "GPRS / EDGE (2G)", orig: "General Packet Radio Service", meaning: "Пакетные данные поверх 2G (WAP, почта, медленный веб). «В 2G нет интернета» — бытовое упрощение.", mnemonic: "«Медленно — не значит ноль»", lesson: "01", topic: "generations", tag: "Поколения" },

    // Занятие 02 — Сигналы и процессы
    { id: "t-signal", term: "Сигнал и период T", orig: "signal, T = 1 / f", meaning: "Колебание физической величины во времени. Период обратно пропорционален частоте: при 100 МГц T = 10 нс.", mnemonic: "1 ГГц = 1 нс, 100 МГц = 10 нс", lesson: "02", topic: "wave", tag: "Физика" },
    { id: "t-lambda", term: "Длина волны λ", orig: "wavelength, λ = c / f", meaning: "Расстояние за один период (c ≈ 3·10⁸ м/с). Выше частота → короче волна, хуже стены, шире каналы.", mnemonic: "700 МГц ≈ 43 см; 3,5 ГГц ≈ 8,6 см; 28 ГГц ≈ 1,1 см", lesson: "02", topic: "wave", tag: "Физика" },
    { id: "t-spectrum", term: "Спектр и полоса B", orig: "spectrum / bandwidth", meaning: "Разложение сигнала по частотам. Полоса B — диапазон частот вокруг несущей f_c; края защищены гард-интервалами.", mnemonic: "Осциллограмма и спектр — два взгляда на один сигнал", lesson: "02", topic: "spectrum", tag: "Спектр" },
    { id: "t-prb", term: "PRB", orig: "Physical Resource Block", meaning: "Минимальная частотно-временная «плитка» планировщика: 12 поднесущих × слот (в LTE: 180 кГц × 0,5 мс).", mnemonic: "PRB — сколько «плиток» дали, а не готовая скорость", lesson: "02", topic: "spectrum", tag: "Логи RAN" },
    { id: "t-qam", term: "QAM и созвездие", orig: "Quadrature Amplitude Modulation", meaning: "Меняет амплитуду и фазу одновременно. QPSK=2, 16-QAM=4, 64-QAM=6, 256-QAM=8 бит/символ.", mnemonic: "Плотнее точки → выше скорость, но сильнее боится шума", lesson: "02", topic: "qam", tag: "Модуляция" },
    { id: "t-ofdm", term: "OFDM", orig: "Orthogonal Frequency-Division Multiplexing", meaning: "Режет широкий канал на много узких ортогональных поднесущих (Δf = 1/T_u), чтобы символ был длиннее эха многолучевости.", mnemonic: "Много медленных дорожек вместо одной сверхбыстрой", lesson: "02", topic: "ofdm", tag: "OFDM" },
    { id: "t-cp", term: "Циклический префикс (CP)", orig: "Cyclic Prefix", meaning: "Копия конца OFDM-символа, вставленная в начало. Гасит хвост многолучевости (ISI) ценой части скорости.", mnemonic: "«Бампер» в начале символа от эха", lesson: "02", topic: "ofdm", tag: "OFDM" },
    { id: "t-numerology", term: "Нумерология 5G (μ)", orig: "5G NR Numerology", meaning: "Гибкий разнос поднесущих Δf = 15·2^μ кГц (μ = 0…4) и длина слота 1/2^μ мс. Типовой 5G FR1: μ = 1 (30 кГц, 0,5 мс).", mnemonic: "μ + 1 → разнос ×2, слот ÷2", lesson: "02", topic: "ofdm", tag: "OFDM" },
    { id: "t-papr", term: "PAPR и DFT-s-OFDM", orig: "Peak-to-Average Power Ratio", meaning: "Высокий пик-фактор — минус OFDM. В 5G uplink применяют DFT-s-OFDM с меньшим PAPR для экономии батареи и дальности UE.", mnemonic: "Меньше пики → легче усилителю телефона", lesson: "02", topic: "ofdm", tag: "OFDM" },
    { id: "t-mimo", term: "MIMO и rank", orig: "Multiple-Input Multiple-Output", meaning: "Несколько антенн TX/RX: Diversity (надёжность), Spatial multiplexing (скорость), Beamforming (дальность). Rank — число независимых слоёв.", mnemonic: "2×2 MIMO не гарантирует ×2 скорости без хорошего SNR и rank 2", lesson: "02", topic: "mimo", tag: "MIMO" },
    { id: "t-shannon", term: "Предел Шеннона", orig: "C = B · log₂(1 + SINR)", meaning: "Теоретический потолок скорости: растёт с полосой B линейно, а с SINR — лишь логарифмически.", mnemonic: "Удвоить полосу выгоднее, чем бесконечно крутить мощность", lesson: "02", topic: "sinr", tag: "Канал" },
    { id: "t-rsrp-sinr", term: "RSRP vs SINR", orig: "Reference Signal Received Power / SINR", meaning: "RSRP — громкость опорного сигнала, SINR — чистота канала (сигнал / шум+помехи). Высокий RSRP при низком SINR скорости не даёт.", mnemonic: "Громко в шумной толпе ≠ разборчиво", lesson: "02", topic: "sinr", tag: "Логи RAN" },
    { id: "t-mcs", term: "MCS и Link Adaptation", orig: "Modulation and Coding Scheme", meaning: "Комбинация порядка QAM и скорости кода. При падении SINR станция снижает MCS, чтобы связь не рвалась.", mnemonic: "Падение MCS в логе — не поломка, а самосохранение связи", lesson: "02", topic: "sinr", tag: "Логи RAN" },
    { id: "t-bler", term: "BLER / HARQ", orig: "Block Error Rate / Hybrid ARQ", meaning: "Доля ошибочных транспортных блоков и механизм быстрых повторных передач на радиоучастке.", mnemonic: "Вырос BLER → HARQ переспрашивает пакеты", lesson: "02", topic: "sinr", tag: "Логи RAN" },

    // Занятие 03 — 4G EPC и путь пакета
    { id: "t-mme", term: "MME", orig: "Mobility Management Entity", meaning: "Главный узел Control plane в 4G EPC: аутентификация (через HSS), Attach, paging, handover, интерфейс S1-MME.", mnemonic: "«MME думает, SGW везёт, PGW выпускает, HSS помнит»", lesson: "03", topic: "epc", tag: "4G EPC" },
    { id: "t-hss", term: "HSS", orig: "Home Subscriber Server", meaning: "База абонентов 4G: хранит IMSI, секретные ключи SIM (Ki/OPc), профили тарифов и APN. Связь с MME по S6a.", mnemonic: "«HSS помнит» — паспортный стол ядра", lesson: "03", topic: "epc", tag: "4G EPC" },
    { id: "t-sgw", term: "SGW", orig: "Serving Gateway", meaning: "Локальный якорь пользовательских данных (U-plane) в EPC: принимает GTP-U от eNB по S1-U и шлёт к PGW по S5/S8.", mnemonic: "«SGW везёт» пакеты между вышкой и PGW", lesson: "03", topic: "epc", tag: "4G EPC" },
    { id: "t-pgw", term: "PGW", orig: "PDN Gateway", meaning: "Выходной шлюз 4G EPC: выдаёт UE IP-адрес, применяет QoS и выпускает трафик в интернет / IMS через SGi.", mnemonic: "«PGW выпускает» наружу и выдаёт IP", lesson: "03", topic: "epc", tag: "4G EPC" },
    { id: "t-s1", term: "S1-MME и S1-U", orig: "S1 Control / User interfaces", meaning: "Два интерфейса между eNB и EPC: S1-MME (SCTP) ведёт сигнализацию к MME, S1-U (GTP-U/UDP 2152) несёт трафик к SGW.", mnemonic: "S1-MME — приказы, S1-U — грузовики с трафиком", lesson: "03", topic: "epc", tag: "Интерфейсы" },
    { id: "t-gtpu", term: "GTP-U", orig: "GPRS Tunnelling Protocol – User", meaning: "Протокол инкапсуляции IP-пакетов абонента в туннели (UDP порт 2152) на участках S1-U / N3 и S5/S8.", mnemonic: "Труба, по которой едут пакеты абонента внутри сети оператора", lesson: "03", topic: "epc", tag: "Протоколы" },

    // Занятие 04 — srsRAN 4G + Open5GS стенд
    { id: "t-srsran4g", term: "srsRAN 4G", orig: "srsUE + srsENB + srsEPC", meaning: "Открытый 4G-стек (AGPL-3.0). На стенде с Open5GS берут srsENB (RAN) и srsUE (UE), а встроенный srsEPC не запускают.", mnemonic: "4G-стек ≠ 5G OCUDU", lesson: "04", topic: "stand", tag: "Стенд" },
    { id: "t-open5gs", term: "Open5GS", orig: "Open Source 5GC & EPC (C, Rel-19)", meaning: "Открытая реализация ядра мобильной сети (AGPL-3.0 / коммерческая NewPlane): работает и как 4G EPC, и как 5G 5GC.", mnemonic: "Одно ядро на два поколения — 4G EPC и 5G 5GC", lesson: "04", topic: "stand", tag: "Стенд" },
    { id: "t-sdr-zmq", term: "SDR и режим ZMQ", orig: "Software-Defined Radio / ZeroMQ", meaning: "SDR (USRP, BladeRF) превращает ПК в радиостанцию; ZMQ позволяет соединить srsUE и srsENB виртуально по TCP без железа.", mnemonic: "ZMQ — «радио по проводу» для отладки на одном ПК", lesson: "04", topic: "stand", tag: "Стенд" },

    // Занятие 05 — IMS и VoLTE
    { id: "t-ims", term: "IMS / IMS4G", orig: "IP Multimedia Subsystem", meaning: "Голосовая и мультимедийная надстройка поверх пакетного ядра (VoLTE в 4G, VoNR в 5G SA). Не отдельное звено каркаса.", mnemonic: "IMS — «надстройка», а не «этаж»", lesson: "05", topic: "ims", tag: "IMS / VoLTE" },
    { id: "t-sip", term: "SIP", orig: "Session Initiation Protocol", meaning: "Текстовый протокол сигнализации для установления, изменения и завершения голосовых вызовов в IMS (INVITE → 180 Ringing → 200 OK).", mnemonic: "«Алло, давай созвонимся» на языке IP", lesson: "05", topic: "ims", tag: "IMS / VoLTE" },
    { id: "t-cscf", term: "P-CSCF / I-CSCF / S-CSCF", orig: "Proxy / Interrogating / Serving CSCF", meaning: "Три узла управления SIP-вызовами в IMS: P — входная точка для UE, I — маршрутизатор/поиск S-CSCF, S — мозг регистрации и звонка.", mnemonic: "P — приёмная, I — справочная, S — главный диспетчер", lesson: "05", topic: "ims", tag: "IMS / VoLTE" },
    { id: "t-qci15", term: "QCI 5 и QCI 1", orig: "QoS Class Identifier", meaning: "В VoLTE SIP-сигнализация идёт по приоритетному bearer QCI 5, а сам голос (RTP-пакеты) — по выделенному QCI 1 с гарантированной задержкой.", mnemonic: "QCI 5 — набрать номер, QCI 1 — сам разговор без лагов", lesson: "05", topic: "ims", tag: "IMS / VoLTE" },

    // Занятие 06 — 5G SA: OCUDU + 5GC
    { id: "t-ocudu", term: "OCUDU", orig: "Linux Foundation 5G CU/DU", meaning: "Преемник srsRAN Project (с дек. 2025; старый репо в архиве с июня 2026). Лицензия BSD 3-Clause Open MPI.", mnemonic: "5G-вышка нового поколения под крылом Linux Foundation", lesson: "06", topic: "5g-sa", tag: "5G SA" },
    { id: "t-cudu", term: "CU / DU / RU", orig: "Central / Distributed / Radio Unit", meaning: "Функциональное разделение gNB в 5G/O-RAN: CU — верхние протоколы (RRC/PDCP), DU — реальное время (RLC/MAC/high-PHY), RU — радиочасть у антенны.", mnemonic: "CU — мозг, DU — рефлексы, RU — антенна и радио", lesson: "06", topic: "5g-sa", tag: "5G SA" },
    { id: "t-sba", term: "SBA (5GC)", orig: "Service-Based Architecture", meaning: "Архитектура ядра 5G, где функции (AMF, SMF, AUSF, UDM, NRF) общаются как веб-сервисы по HTTP/2 API вместо жёстких точка-точка связей.", mnemonic: "Микросервисы в телекоме вместо монолита", lesson: "06", topic: "5g-sa", tag: "5G SA" },
    { id: "t-amf-smf-upf", term: "AMF / SMF / UPF", orig: "Access / Session / User Plane Function", meaning: "Ключевая тройка 5GC: AMF — доступ и мобильность (N2), SMF — управление PDU-сессиями, UPF — чистый скоростной трафик (N3→N6).", mnemonic: "AMF = MME-доступ, SMF = MME-сессии, UPF = SGW+PGW трафик", lesson: "06", topic: "5g-sa", tag: "5G SA" },

    // Занятие 07 — QuaDRiGa, 5G NTN, WiMAX
    { id: "t-quadriga", term: "QuaDRiGa", orig: "QUAsi Deterministic RadIo channel GenerAtor", meaning: "Инструмент моделирования 3D MIMO и спутниковых радиоканалов от Fraunhofer HHI (v2.8.1). Лицензия строго non-commercial.", mnemonic: "Виртуальный полигон радиоволн для 5G и спутников", lesson: "07", topic: "extra", tag: "Радиоканал" },
    { id: "t-ntn", term: "5G NTN", orig: "Non-Terrestrial Networks", meaning: "Интеграция спутников (LEO/MEO/GEO) и высотных платформ (HAPS) в 5G. Главные вызовы — задержка RTT и доплеровский сдвиг.", mnemonic: "5G из космоса: далеко и быстро летит → задержка и доплер", lesson: "07", topic: "extra", tag: "5G NTN" },
    { id: "t-doppler-feeder", term: "Доплер и Feeder link", orig: "Doppler shift / Feeder link", meaning: "Спутник LEO летит ~7,5 км/с → сдвиг частоты (доплер). Feeder link — канал между спутником и наземным шлюзом (gateway).", mnemonic: "Service link — к телефону, Feeder link — к наземной станции", lesson: "07", topic: "extra", tag: "5G NTN" },
    { id: "t-wimax", term: "WiMAX", orig: "IEEE 802.16", meaning: "Широкополосный беспроводной доступ на OFDMA — исторический конкурент раннего LTE. Проиграл из-за экосистемы и миграции операторов 2G/3G → LTE.", mnemonic: "Технологически сильный, но операторы выбрали путь 3GPP", lesson: "07", topic: "extra", tag: "WiMAX" }
  ]
};
