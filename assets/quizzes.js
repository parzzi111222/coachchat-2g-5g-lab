/* ==========================================================================
   CoachCHAT 2.0 · Quizzes Bank (quizzes.js)
   52 интерактивных вопроса с автопроверкой, объяснениями и привязкой
   к темам карточек (для кнопки «Повторение» прямо из разбора ошибок!).
   ========================================================================== */

window.COURSE_DATA.quizzes = {
  "lesson-01": {
    id: "lesson-01",
    shortTitle: "01 · Карта сети 2G–5G",
    title: "Тест · Занятие 01: Карта сети 2G–5G",
    desc: "Каркас UE → RAN → Core, плоскости C/U-plane, эволюция 2G–5G и раскладка инструментов курса.",
    questions: [
      {
        id: "q1-1", type: "mcq", topic: "ran-core", lesson: "lesson-01",
        q: "Какой правильный порядок звеньев в каркасе любой мобильной сети?",
        options: ["UE → Core → RAN → Внешний мир", "UE → RAN → Core → Внешний мир", "UE → IMS → RAN → Core", "RAN → UE → Core → PSTN"],
        correct: 1,
        explanation: "Каркас неизменен для 2G–5G («У-Р-К»): устройство (UE) → радиосеть (RAN) → ядро (Core) → внешний мир (интернет/PSTN)."
      },
      {
        id: "q1-2", type: "mcq", topic: "ran-core", lesson: "lesson-01",
        q: "За что отвечает RAN, а за что Core?",
        options: [
          "RAN аутентифицирует SIM, а Core управляет радиоресурсами",
          "RAN и Core выполняют одинаковые функции, но на разных частотах",
          "RAN — радиодоступ и радиоресурсы; Core — SIM-аутентификация, сессии, мобильность и выход наружу",
          "RAN отвечает только за голос, а Core — только за интернет"
        ],
        correct: 2,
        explanation: "RAN — «вахта и лифт» (радиоучасток и базовая станция), Core — «администрация» (проверка SIM, сессии и выход наружу)."
      },
      {
        id: "q1-3", type: "mcq", topic: "planes", lesson: "lesson-01",
        q: "Ты открываешь сайт в браузере и одновременно переезжаешь в другую соту (handover). Какие плоскости задействованы?",
        options: [
          "И сайт, и переключение идут по User plane",
          "Сайт (DNS/HTTP) идёт по User plane, а решение о handover — по Control plane",
          "DNS идёт по Control plane, а HTTP и handover — по User plane",
          "Всё идёт по Control plane, пока не завершится handover"
        ],
        correct: 1,
        explanation: "User plane («багаж») переносит сам трафик (DNS, HTTP, видео), а Control plane («паспортный контроль») ведёт сигнализацию и handover."
      },
      {
        id: "q1-4", type: "mcq", topic: "generations", lesson: "lesson-01",
        q: "Как называются базовая станция и ядро в 4G LTE и в 5G SA соответственно?",
        options: ["4G: NodeB + EPC · 5G: eNB + 5GC", "4G: BTS + CS/PS · 5G: gNB + EPC", "4G: eNB + EPC · 5G: gNB + 5GC", "4G: eNB + SBA · 5G: RNC + 5GC"],
        correct: 2,
        explanation: "В 4G: eNB + EPC (all-IP). В 5G SA: gNB (CU/DU) + 5GC (Service-Based Architecture)."
      },
      {
        id: "q1-5", type: "mcq", topic: "generations", lesson: "lesson-01",
        q: "Чем отличается 5G NSA от 5G SA?",
        options: [
          "NSA работает только со спутниками, а SA — на земле",
          "NSA использует 5G-радио с опорой на 4G-ядро (EPC), а SA имеет собственное 5G-ядро (5GC)",
          "NSA поддерживает только голос, а SA — только данные",
          "NSA — старое название LTE"
        ],
        correct: 1,
        explanation: "Non-Standalone (NSA) опирается на LTE-якорь и EPC (голос через VoLTE). Standalone (SA) — независимое 5GC и голос VoNR."
      },
      {
        id: "q1-6", type: "mcq", topic: "stand", lesson: "lesson-01",
        q: "Как правильно связать srsRAN 4G и Open5GS на учебном стенде?",
        options: [
          "Выбрать что-то одно, потому что они дублируют друг друга",
          "Open5GS использовать как ядро (EPC), а из srsRAN 4G взять srsENB (RAN) и srsUE; встроенный srsEPC не нужен",
          "Open5GS использовать как радиосеть, а srsRAN 4G как ядро",
          "Соединить srsUE напрямую с PGW, минуя srsENB"
        ],
        correct: 1,
        explanation: "RAN ≠ Core. Open5GS выступает ядром EPC, а srsRAN 4G даёт базовую станцию srsENB и модем srsUE."
      },
      {
        id: "q1-7", type: "mcq", topic: "ims", lesson: "lesson-01",
        q: "Что такое IMS в архитектуре мобильной сети?",
        options: [
          "Отдельное обязательное звено между UE и RAN",
          "Замена ядра 5GC для работы интернета",
          "Голосовая надстройка над пакетной сетью (VoLTE / VoNR), а не отдельное звено каркаса",
          "Модель расчёта радиоканала"
        ],
        correct: 2,
        explanation: "IMS — это «надстройка», а не отдельный «этаж» каркаса; она обеспечивает голос поверх пакетной сети."
      },
      {
        id: "q1-8", type: "mcq", topic: "generations", lesson: "lesson-01",
        q: "Почему утверждение «в 2G не было интернета» — упрощение?",
        options: [
          "В 2G уже работал LTE",
          "В 2G были пакетные данные GPRS и EDGE (WAP, почта, медленный веб)",
          "В 2G интернет работал через WiMAX",
          "В 2G данные передавались на скорости 100 Мбит/с"
        ],
        correct: 1,
        explanation: "«Медленно — не значит ноль»: ядро 2G включало CS + PS (GPRS/EDGE)."
      },
      {
        id: "q1-9", type: "mcq", topic: "sessions", lesson: "lesson-01",
        q: "Как называется сессия трафика, которая создаётся после аутентификации SIM?",
        options: ["В 4G — bearer, в 5G — PDU session", "В 4G — PDU session, в 5G — CS-канал", "В обоих поколениях — только SMS", "В 4G — handover, в 5G — slicing"],
        correct: 0,
        explanation: "В 4G создаётся EPS Bearer, а в 5G — PDU Session."
      }
    ]
  },

  "lesson-02": {
    id: "lesson-02",
    shortTitle: "02 · Сигналы и процессы",
    title: "Тест · Занятие 02: Сигналы и процессы",
    desc: "Частота, длина волны, PRB, QAM-созвездия, OFDM, CP, нумерология 5G, MIMO и формула Шеннона.",
    questions: [
      {
        id: "q2-1", type: "numeric", topic: "wave", lesson: "lesson-02",
        q: "Сигнал имеет частоту f = 100 МГц. Чему равен период T в наносекундах (нс)?",
        placeholder: "Введи число…", unit: "нс", answer: 10, tolerance: 0.05,
        explanation: "T = 1 / f = 1 / (100 · 10⁶ Гц) = 10⁻⁸ с = 10 нс."
      },
      {
        id: "q2-2", type: "numeric", topic: "wave", lesson: "lesson-02",
        q: "Базовая станция 5G работает на частоте 3,5 ГГц. Чему примерно равна длина волны λ в сантиметрах (см)? (округли до десятых)",
        placeholder: "Введи число…", unit: "см", answer: 8.6, tolerance: 0.15,
        explanation: "λ = c / f = 3·10⁸ / (3,5·10⁹) ≈ 0,0857 м ≈ 8,6 см."
      },
      {
        id: "q2-3", type: "mcq", topic: "wave", lesson: "lesson-02",
        q: "Какой диапазон лучше проходит сквозь бетонные стены и дальше «бьёт», но даёт меньше свободной полосы?",
        options: ["28 ГГц (mmWave, λ ≈ 1,1 см)", "3,5 ГГц (C-band, λ ≈ 8,6 см)", "700 МГц (низкий диапазон, λ ≈ 43 см)", "Все частоты проходят стены одинаково"],
        correct: 2,
        explanation: "Низкая частота (длинная волна) лучше огибает препятствия и проникает через стены, но имеет меньше доступной полосы."
      },
      {
        id: "q2-4", type: "mcq", topic: "qam", lesson: "lesson-02",
        q: "Сколько бит несёт 1 символ в 64-QAM и сколько «сырых» Мбит/с даст символьная скорость 20 млн симв/с?",
        options: ["4 бита → 80 Мбит/с", "6 бит → 120 Мбит/с", "8 бит → 160 Мбит/с", "64 бита → 1280 Мбит/с"],
        correct: 1,
        explanation: "log₂(64) = 6 бит/символ. R_b = R_s · log₂(M) = 20 × 6 = 120 Мбит/с сырых бит."
      },
      {
        id: "q2-5", type: "mcq", topic: "qam", lesson: "lesson-02",
        q: "Почему станция не использует 256-QAM постоянно для всех абонентов?",
        options: [
          "256-QAM запрещён в 5G NR",
          "Точки созвездия 256-QAM стоят слишком плотно — при низком SINR шум «смазывает» их в соседние состояния",
          "256-QAM работает только на 700 МГц",
          "256-QAM тратит слишком много PRB"
        ],
        correct: 1,
        explanation: "Выше порядок QAM → меньше расстояние между точками созвездия → выше требования к SINR."
      },
      {
        id: "q2-6", type: "mcq", topic: "spectrum", lesson: "lesson-02",
        q: "Что такое PRB (Physical Resource Block)?",
        options: [
          "Мощность опорного сигнала в дБм",
          "Минимальная частотно-временная «плитка» (12 поднесущих × слот), которую планировщик выдаёт пользователю",
          "Максимальная скорость интернета в Мбит/с",
          "Копия конца OFDM-символа"
        ],
        correct: 1,
        explanation: "PRB — 12 поднесущих по частоте (в LTE: 180 кГц × 0,5 мс). В логе PRB — это выделенный ресурс, а не готовая скорость."
      },
      {
        id: "q2-7", type: "mcq", topic: "ofdm", lesson: "lesson-02",
        q: "Как OFDM борется с многолучевостью и межсимвольной интерференцией (ISI)?",
        options: [
          "Делает символ сверхкоротким (1 нс)",
          "Делит широкий канал на много узких ортогональных поднесущих (символ длиннее эха) и добавляет циклический префикс (CP)",
          "Отключает MIMO",
          "Переходит на аналоговую модуляцию FM"
        ],
        correct: 1,
        explanation: "Длинный символ на узкой поднесущей + защитный «бампер» CP позволяют пережить многолучевость в городе."
      },
      {
        id: "q2-8", type: "mcq", topic: "ofdm", lesson: "lesson-02",
        q: "В 5G NR выбрана типовая нумерология μ = 1 (FR1). Чему равны SCS и длительность слота?",
        options: ["15 кГц и 1 мс", "30 кГц и 0,5 мс", "60 кГц и 0,25 мс", "120 кГц и 0,125 мс"],
        correct: 1,
        explanation: "SCS = 15·2¹ = 30 кГц; слот = 1 / 2¹ = 0,5 мс."
      },
      {
        id: "q2-9", type: "mcq", topic: "ofdm", lesson: "lesson-02",
        q: "Зачем в 5G на восходящем канале (uplink) иногда используют DFT-s-OFDM?",
        options: [
          "Чтобы увеличить PAPR",
          "Чтобы снизить пик-фактор (PAPR), экономить батарею UE и увеличить дальность до станции",
          "Потому что обычный OFDM не работает на приёме",
          "Чтобы отказаться от циклического префикса"
        ],
        correct: 1,
        explanation: "DFT-s-OFDM снижает PAPR, облегчая работу усилителя телефона и увеличивая радиус покрытия в uplink."
      },
      {
        id: "q2-10", type: "mcq", topic: "mimo", lesson: "lesson-02",
        q: "Всегда ли 2×2 MIMO удваивает скорость передачи?",
        options: [
          "Да, две антенны всегда умножают скорость ровно на 2",
          "Нет: для rank 2 нужен канал с достаточной многолучевостью и хороший SNR",
          "Да, но только на QPSK",
          "Нет, MIMO влияет только на задержку"
        ],
        correct: 1,
        explanation: "При слабом SNR или бедном канале второй пространственный слой не отделяется — система работает на rank 1."
      },
      {
        id: "q2-11", type: "mcq", topic: "sinr", lesson: "lesson-02",
        q: "По формуле Шеннона C = B · log₂(1 + SINR), что эффективнее для резкого роста пропускной способности?",
        options: [
          "Увеличивать полосу B (рост линейный), чем бесконечно поднимать мощность (рост от SINR логарифмический)",
          "Увеличивать мощность, потому что от SINR скорость растёт квадратично",
          "Сужать полосу B",
          "Полоса B не влияет на предел Шеннона"
        ],
        correct: 0,
        explanation: "Удвоение полосы B удваивает C (+100%), а удвоение мощности (+3 дБ) даёт гораздо меньший прирост из-за логарифма."
      }
    ]
  },

  "lesson-03": {
    id: "lesson-03",
    shortTitle: "03 · 4G EPC и путь пакета",
    title: "Тест · Занятие 03: 4G EPC, eNB и путь пакета",
    desc: "Узлы EPC (MME, HSS, SGW, PGW), интерфейсы S1-MME / S1-U / S6a / SGi, GTP-U туннели и LTE Attach.",
    questions: [
      {
        id: "q3-1", type: "mcq", topic: "epc", lesson: "lesson-03",
        q: "Какой узел 4G EPC выдаёт абоненту IP-адрес и выпускает трафик во внешний мир?",
        options: ["MME", "HSS", "SGW", "PGW"],
        correct: 3,
        explanation: "«MME думает, SGW везёт, PGW выпускает, HSS помнит». Именно PGW выдаёт IP и подключён к SGi."
      },
      {
        id: "q3-2", type: "mcq", topic: "epc", lesson: "lesson-03",
        q: "Какой интерфейс и протокол соединяют eNB с MME (Control plane)?",
        options: ["S1-U поверх UDP 2152 (GTP-U)", "S1-MME поверх SCTP (порт 36412)", "SGi поверх TCP 80", "S6a поверх HTTP"],
        correct: 1,
        explanation: "Сигнализация от eNB к MME идёт по S1-MME (S1AP поверх SCTP 36412), а данные к SGW — по S1-U (GTP-U, UDP 2152)."
      },
      {
        id: "q3-3", type: "mcq", topic: "epc", lesson: "lesson-03",
        q: "Где в 4G EPC хранятся IMSI и секретные ключи SIM-карты (Ki, OPc)?",
        options: ["В eNB", "В SGW", "В HSS", "В PGW"],
        correct: 2,
        explanation: "HSS (Home Subscriber Server) — база абонентов и ключей SIM. MME обращается к HSS по интерфейсу S6a."
      },
      {
        id: "q3-4", type: "mcq", topic: "epc", lesson: "lesson-03",
        q: "Зачем в сети 4G используется протокол GTP-U (UDP порт 2152)?",
        options: [
          "Для шифрования радиоканала Uu",
          "Для инкапсуляции IP-пакетов абонента в туннели между eNB, SGW и PGW",
          "Для проверки SIM-карты в HSS",
          "Для голосовых звонков по CS-каналу"
        ],
        correct: 1,
        explanation: "GTP-U создаёт туннель пользовательской плоскости (S1-U, S5/S8), пронося пакеты UE сквозь транспортную сеть оператора."
      },
      {
        id: "q3-5", type: "mcq", topic: "epc", lesson: "lesson-03",
        q: "На стенде LTE Attach прошёл успешно и телефон получил IP, но пинг до 8.8.8.8 не идёт. Где искать проблему в первую очередь?",
        options: [
          "В ключах Ki/OPc в HSS",
          "В User plane: туннель S1-U (GTP-U), интерфейс ogstun или IP forwarding / NAT на Linux",
          "В синхронизации PSS/SSS",
          "В протоколе Diameter S6a"
        ],
        correct: 1,
        explanation: "Если Attach прошёл и IP выдан, Control plane (MME/HSS/S1-MME) отработал чисто — проверяй User plane (S1-U, ogstun, ip_forward, NAT)."
      }
    ]
  },

  "lesson-04": {
    id: "lesson-04",
    shortTitle: "04 · srsRAN 4G + Open5GS",
    title: "Тест · Занятие 04: srsRAN 4G + Open5GS на стенде",
    desc: "Состав srsRAN 4G, отличие от OCUDU, режим ZMQ, порты стенда и правила лицензии AGPL-3.0.",
    questions: [
      {
        id: "q4-1", type: "mcq", topic: "stand", lesson: "lesson-04",
        q: "Какие компоненты входят в пакет srsRAN 4G?",
        options: ["AMF, SMF и UPF", "srsUE, srsENB и srsEPC", "Только 5G CU/DU", "Kamailio и FHoSS"],
        correct: 1,
        explanation: "srsRAN 4G содержит полный 4G-стек: srsUE (UE), srsENB (RAN) и лёгкое ядро srsEPC."
      },
      {
        id: "q4-2", type: "mcq", topic: "stand", lesson: "lesson-04",
        q: "Что случилось с 5G-проектом srsRAN Project?",
        options: [
          "Его объединили внутрь srsRAN 4G",
          "Он стал коммерческим продуктом Open5GS",
          "С декабря 2025 разработка перешла в OCUDU (Linux Foundation), а старый репозиторий архивирован",
          "Он стал частью WiMAX"
        ],
        correct: 2,
        explanation: "OCUDU (BSD 3-Clause Open MPI) — официальный преемник srsRAN Project; srsRAN 4G — отдельная 4G-ветка."
      },
      {
        id: "q4-3", type: "mcq", topic: "stand", lesson: "lesson-04",
        q: "Как запустить учебный стенд srsRAN 4G + Open5GS на одном ноутбуке, если нет физического SDR (USRP / BladeRF)?",
        options: [
          "Никак, без SDR запуск невозможен",
          "Через виртуальный RF-канал ZeroMQ (ZMQ), который передаёт IQ-отсчёты между srsENB и srsUE по TCP",
          "Подключить обычную Wi-Fi карту в режиме LTE",
          "Использовать протокол SIP вместо радио"
        ],
        correct: 1,
        explanation: "Режим ZMQ заменяет физический радиоканал локальным TCP-соединением — идеально для отладки протоколов на ПК."
      },
      {
        id: "q4-4", type: "mcq", topic: "stand", lesson: "lesson-04",
        q: "Какое ключевое требование лицензии AGPL-3.0 (у srsRAN 4G и Open5GS) важно знать заранее?",
        options: [
          "Её вообще нельзя использовать для учёбы",
          "Внутренняя учёба свободна, но при сетевом доступе к модифицированной версии нужно раскрыть исходники; нельзя без юрпроверки смешивать с BSD-кодом OCUDU",
          "Она запрещает запускать софт на Linux",
          "Она разрешает закрыть модифицированный код в любом облачном сервисе без обязательств"
        ],
        correct: 1,
        explanation: "AGPL-3.0 — сильная копилефт-лицензия с «сетевой оговоркой». Для коммерции у Open5GS есть альтернатива от NewPlane."
      },
      {
        id: "q4-5", type: "mcq", topic: "stand", lesson: "lesson-04",
        q: "Какое сообщение в логе srsENB подтверждает, что базовая станция успешно подключилась к Open5GS MME?",
        options: ["RACH Timeout", "S1 Setup Response", "Authentication Reject", "HTTP 404 Not Found"],
        correct: 1,
        explanation: "S1 Setup Request → S1 Setup Response по S1-MME (SCTP) означает, что eNB и MME успешно установили связь."
      }
    ]
  },

  "lesson-05": {
    id: "lesson-05",
    shortTitle: "05 · IMS и VoLTE",
    title: "Тест · Занятие 05: IMS и VoLTE",
    desc: "Принципы VoLTE, SIP, роли P-CSCF / I-CSCF / S-CSCF, каналы QCI 5 и QCI 1, стек IMS4G.",
    questions: [
      {
        id: "q5-1", type: "mcq", topic: "ims", lesson: "lesson-05",
        q: "Зачем в VoLTE при звонке создаётся отдельный Dedicated Bearer с классом QCI 1?",
        options: [
          "Чтобы отключить интернет во время звонка",
          "Чтобы гарантировать низкую задержку и приоритет голосовым RTP-пакетам даже при загруженной сети",
          "Для отправки SMS",
          "Для переключения телефона в 2G"
        ],
        correct: 1,
        explanation: "QCI 1 — гарантированный (GBR) голосовой канал с минимальной задержкой. SIP-сигнализация идёт по QCI 5."
      },
      {
        id: "q5-2", type: "mcq", topic: "ims", lesson: "lesson-05",
        q: "Какой узел IMS является первой точкой контакта для абонентского устройства (UE)?",
        options: ["S-CSCF", "I-CSCF", "P-CSCF", "HSS"],
        correct: 2,
        explanation: "P-CSCF (Proxy CSCF) — «приёмная на входе» в IMS для UE; он же запрашивает выделение QoS у ядра."
      },
      {
        id: "q5-3", type: "mcq", topic: "ims", lesson: "lesson-05",
        q: "Какой протокол управляет установлением и завершением голосового вызова в IMS (INVITE → 200 OK → BYE)?",
        options: ["GTP-U", "SIP", "SCTP", "ICMP"],
        correct: 1,
        explanation: "SIP (Session Initiation Protocol) отвечает за регистрацию и сигнализацию вызовов в IMS."
      },
      {
        id: "q5-4", type: "mcq", topic: "ims", lesson: "lesson-05",
        q: "Какой типовой открытый стек используется в лаборатории для VoLTE поверх Open5GS?",
        options: [
          "Open5GS + Kamailio IMS + FHoSS/HSS",
          "Только srsUE без ядра",
          "QuaDRiGa + WiMAX",
          "Только Open5GS без каких-либо SIP-серверов"
        ],
        correct: 0,
        explanation: "Классический стек (вкл. Open5GS VoLTE tutorial): Open5GS (AGPL-3.0) + Kamailio IMS (GPLv2) + FHoSS/HSS."
      },
      {
        id: "q5-5", type: "mcq", topic: "ims", lesson: "lesson-05",
        q: "Чем CSFB отличается от VoLTE?",
        options: [
          "CSFB сбрасывает телефон в 3G/2G на время звонка, а VoLTE держит звонок прямо в 4G через IMS",
          "CSFB работает только в 5G SA",
          "VoLTE не использует IP-пакеты",
          "Это синонимы одного и того же механизма"
        ],
        correct: 0,
        explanation: "CS Fallback — временное решение для сетей без IMS; VoLTE полностью работает в пакетном LTE."
      }
    ]
  },

  "lesson-06": {
    id: "lesson-06",
    shortTitle: "06 · 5G SA: OCUDU + 5GC",
    title: "Тест · Занятие 06: 5G SA — OCUDU + Open5GS 5GC",
    desc: "OCUDU (Linux Foundation), CU/DU/RU split, 5GC (SBA), AMF/SMF/UPF/NRF и лицензия BSD 3-Clause.",
    questions: [
      {
        id: "q6-1", type: "mcq", topic: "5g-sa", lesson: "lesson-06",
        q: "Какой узел 5G Core (5GC) переносит пользовательский интернет-трафик (аналог плоскости данных SGW + PGW)?",
        options: ["AMF", "NRF", "UPF", "AUSF"],
        correct: 2,
        explanation: "UPF (User Plane Function) — скоростная плоскость данных 5GC (принимает N3 от gNB, выпускает в N6)."
      },
      {
        id: "q6-2", type: "mcq", topic: "5g-sa", lesson: "lesson-06",
        q: "На какие два узла в 5GC разделились функции 4G MME?",
        options: [
          "AMF (доступ и мобильность) и SMF (управление PDU-сессиями)",
          "RU и DU",
          "PGW и HSS",
          "P-CSCF и S-CSCF"
        ],
        correct: 0,
        explanation: "AMF отвечает за регистрацию и мобильность (N2), а SMF управляет PDU-сессиями и настраивает UPF."
      },
      {
        id: "q6-3", type: "mcq", topic: "5g-sa", lesson: "lesson-06",
        q: "В разделении gNB на CU и DU (как в OCUDU), какая часть отвечает за планировщик в реальном времени (MAC/RLC/high-PHY)?",
        options: ["CU (Central Unit)", "DU (Distributed Unit)", "NRF", "UPF"],
        correct: 1,
        explanation: "CU — «мозг» (верхние протоколы RRC/PDCP), а DU — «рефлексы» (задачи жёсткого реального времени MAC/RLC/high-PHY)."
      },
      {
        id: "q6-4", type: "mcq", topic: "5g-sa", lesson: "lesson-06",
        q: "Что означает SBA (Service-Based Architecture) в 5G Core?",
        options: [
          "Спутниковая архитектура 5G",
          "Взаимодействие сетевых функций как микросервисов по HTTP/2 API с обнаружением через NRF",
          "Отказ от IP-протокола в пользу коммутации каналов",
          "Запрет на Network Slicing"
        ],
        correct: 1,
        explanation: "В 5GC функции Control plane (AMF, SMF, UDM, AUSF и др.) общаются через сервисные REST API и регистрируются в NRF."
      },
      {
        id: "q6-5", type: "mcq", topic: "5g-sa", lesson: "lesson-06",
        q: "Под какой лицензией распространяется OCUDU и о чём важно помнить перед коммерческим внедрением?",
        options: [
          "AGPL-3.0, патенты включены автоматически",
          "BSD 3-Clause Open MPI variant (пермиссивная), но патентной лицензии нет — 3GPP SEP нужно проверять отдельно",
          "Строго non-commercial, как у QuaDRiGa",
          "Закрытая проприетарная лицензия"
        ],
        correct: 1,
        explanation: "BSD 3-Clause дружелюбна к коммерции, но не выдаёт лицензию на стандартно-существенные патенты 3GPP (SEP)."
      }
    ]
  },

  "lesson-07": {
    id: "lesson-07",
    shortTitle: "07 · QuaDRiGa, NTN и WiMAX",
    title: "Тест · Занятие 07: QuaDRiGa, 5G NTN и WiMAX",
    desc: "Канальные модели QuaDRiGa, спутниковые орбиты LEO/MEO/GEO в 5G NTN и сравнение WiMAX с LTE.",
    questions: [
      {
        id: "q7-1", type: "mcq", topic: "extra", lesson: "lesson-07",
        q: "Для каких задач используется QuaDRiGa (Fraunhofer HHI) и какое главное ограничение её лицензии?",
        options: [
          "Это ядро 5GC под лицензией MIT",
          "Моделирование 3D MIMO и спутниковых радиоканалов; лицензия строго non-commercial (наука, учёба, стандартизация)",
          "Это SIP-сервер для VoLTE под GPLv2",
          "Это драйвер SDR под AGPL-3.0"
        ],
        correct: 1,
        explanation: "QuaDRiGa (v2.8.1) моделирует распространение волн и MIMO-каналы, но для платных коммерческих продуктов требует отдельного договора с Fraunhofer."
      },
      {
        id: "q7-2", type: "mcq", topic: "extra", lesson: "lesson-07",
        q: "На какой орбите 5G NTN самый сильный доплеровский сдвиг, но наименьшая задержка RTT?",
        options: ["GEO (~35 786 км)", "MEO (~10 000 км)", "LEO (~600 км)", "На всех орбитах задержка и доплер одинаковы"],
        correct: 2,
        explanation: "Спутники LEO ближе всего к Земле (малая задержка ~5–20 мс), но несутся ~7,5 км/с — отсюда огромный доплеровский сдвиг."
      },
      {
        id: "q7-3", type: "mcq", topic: "extra", lesson: "lesson-07",
        q: "Что такое Feeder link в архитектуре 5G NTN?",
        options: [
          "Радиоканал от телефона к спутнику",
          "Канал связи между спутником и наземной станцией-шлюзом (NTN Gateway)",
          "Кабель питания антенны",
          "Интерфейс между MME и HSS"
        ],
        correct: 1,
        explanation: "Service link соединяет UE со спутником, а Feeder link — спутник с наземным шлюзом (Gateway → 5GC)."
      },
      {
        id: "q7-4", type: "mcq", topic: "extra", lesson: "lesson-07",
        q: "К какому семейству стандартов относится WiMAX и почему на массовом мобильном рынке победил LTE?",
        options: [
          "3GPP; проиграл, потому что не поддерживал OFDM",
          "IEEE 802.16; уступил из-за экосистемы операторов 3GPP (плавный переход с 2G/3G) и лучшей энергоэффективности LTE uplink (SC-FDMA)",
          "Bluetooth; работал только на расстоянии 10 метров",
          "IEEE 802.11; это просто другое название Wi-Fi 6"
        ],
        correct: 1,
        explanation: "WiMAX (IEEE 802.16) рано внедрил OFDMA, но операторы выбрали путь эволюции 3GPP (GSM → UMTS → LTE)."
      },
      {
        id: "q7-5", type: "mcq", topic: "extra", lesson: "lesson-07",
        q: "Какая лицензия у OpenAirInterface (одного из открытых стеков для исследований 5G/NTN)?",
        options: ["BSD 3-Clause", "CSSL v1.0 (исследования/тестирование; коммерция — переговоры FRAND)", "Public Domain (CC0)", "Apache 2.0"],
        correct: 1,
        explanation: "OpenAirInterface использует OAI Public License / CSSL v1.0 — отлично подходит для науки и тестов, но для коммерции требует FRAND-лицензирования."
      }
    ]
  },

  "cases": {
    id: "cases",
    shortTitle: "Кейсы · Логи RAN и стенда",
    title: "Кейсы · Диагностика логов RAN и стенда",
    desc: "Практические инженерные задачи: читай реальные метрики из логов srsRAN / OCUDU / Open5GS и находи первопричину.",
    questions: [
      {
        id: "qc-1", type: "mcq", topic: "sinr", lesson: "lesson-02",
        q: "Лог gNB: раньше было `SINR 20 дБ, MCS 27, rank 2`, а через 3 секунды стало `SINR 2 дБ, MCS 9, rank 1`. Что произошло?",
        options: [
          "Сломался 5G-модем или упало ядро Open5GS",
          "Сработала нормальная адаптация канала (link adaptation): из-за ухудшения SINR станция снизила MCS и перешла на 1 MIMO-слой, чтобы не разорвать связь",
          "Кончился баланс на SIM-карте",
          "Устройство переключилось в 2G GSM"
        ],
        correct: 1,
        explanation: "Классический link adaptation: при падении SINR станция жертвует скоростью (ниже MCS, 1 слой), чтобы удержать соединение."
      },
      {
        id: "qc-2", type: "mcq", topic: "sinr", lesson: "lesson-02",
        q: "На стенде телефон в 5 метрах от БС. В логе `RSRP = -68 дБм` (отлично!), но `SINR = -1 дБ` и скорость мизерная. В чём причина?",
        options: [
          "Слишком маленькая длина волны",
          "RSRP показывает громкость сигнала, а низкий SINR — сильные помехи (интерференцию) от соседней соты или другого источника на той же частоте",
          "RSRP всегда должен быть положительным",
          "Включён режим 256-QAM"
        ],
        correct: 1,
        explanation: "RSRP ≠ SINR! Можно стоять под вышкой с громким сигналом, но «тонуть в помехах» — тогда SINR низкий и скорость падает."
      },
      {
        id: "qc-3", type: "mcq", topic: "stand", lesson: "lesson-04",
        q: "Инженер поднимает 4G-стенд: Open5GS + srsRAN 4G. Он запустил `open5gs-mmed`, `sgw`, `pgw`, а ещё заодно запустил `srsepc` — всё конфликтует. В чём ошибка?",
        options: [
          "Нужно было запускать только srsepc и не запускать srsENB",
          "Он запустил два ядра (EPC) одновременно: в связке с Open5GS встроенный srsEPC не нужен",
          "Open5GS не поддерживает 4G",
          "srsENB не умеет работать по S1-MME"
        ],
        correct: 1,
        explanation: "Open5GS уже реализует EPC. От srsRAN 4G в такой связке используют srsENB (RAN) и srsUE (UE)."
      },
      {
        id: "qc-4", type: "mcq", topic: "sinr", lesson: "lesson-02",
        q: "В логе выросла метрика `BLER` до 35%. Какой механизм первым начнёт активно срабатывать на радиоучастке?",
        options: [
          "Переаутентификация SIM-карты в HSS",
          "Повторные передачи HARQ и последующее снижение MCS планировщиком",
          "Переход с IPv4 на PSTN",
          "Отключение циклического префикса CP"
        ],
        correct: 1,
        explanation: "BLER показывает долю ошибочных блоков и частоту срабатывания HARQ; при росте BLER станция снизит MCS."
      },
      {
        id: "qc-5", type: "mcq", topic: "ims", lesson: "lesson-05",
        q: "Абонент в сети 5G NSA пытается позвонить голосом, но на стенде нет IMS на LTE-якоре. Почему звонок не проходит?",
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
        id: "qc-6", type: "mcq", topic: "spectrum", lesson: "lesson-02",
        q: "В логе LTE 20 МГц ты видишь `PRB = 100`, но скорость невысокая. Почему так может быть?",
        options: [
          "100 PRB — это минимум, нужно 1000 PRB",
          "PRB показывает только число выделенных частотных плиток; скорость ещё зависит от MCS (модуляции/кода) и MIMO rank",
          "В LTE 20 МГц не бывает 100 PRB",
          "PRB отвечает только за Control plane"
        ],
        correct: 1,
        explanation: "В LTE 20 МГц максимум — 100 PRB. Но если при 100 PRB стоит QPSK (низкий MCS) и rank 1, скорость будет скромной."
      }
    ]
  }
};
