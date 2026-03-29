// ─── Вспомогательные функции форматирования ──────────────────────────────────

// "1 200 000 ₽" — без копеек, читаемый формат для бизнес-данных
export const formatMoney = (n) => n.toLocaleString('ru-RU') + ' ₽'

// "28 мар." — короткая дата без года, для таблиц и лент
export const formatDate = (s) => {
  if (!s) return ''
  const [year, month, day] = s.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })
}

// ─── Контакты ─────────────────────────────────────────────────────────────────
// status: 'lead' | 'client' | 'lost'

export const contacts = [
  {
    id: 1,
    name: 'Иванов Алексей Петрович',
    company: 'ООО «СтройГрупп»',
    phone: '+7 916 123-45-67',
    email: 'a.ivanov@stroygrupp.ru',
    status: 'client',
    source: 'Реферал',
    createdAt: '2026-01-10',
    lastContact: '2026-03-20',
    responsible: 'Соколова М.',
    notes: 'Ключевой клиент. Предпочитает общение по телефону.',
  },
  {
    id: 2,
    name: 'Петрова Елена Игоревна',
    company: 'ИП Петрова Е.И.',
    phone: '+7 903 234-56-78',
    email: 'e.petrova@yandex.ru',
    status: 'lead',
    source: 'Сайт',
    createdAt: '2026-02-14',
    lastContact: '2026-03-22',
    responsible: 'Кузнецов Д.',
    notes: 'Интересуется услугами под 2-й квартал.',
  },
  {
    id: 3,
    name: 'Смирнов Дмитрий Олегович',
    company: 'АО «Технопром»',
    phone: '+7 985 345-67-89',
    email: 'd.smirnov@technoprom.ru',
    status: 'client',
    source: 'Выставка',
    createdAt: '2025-11-05',
    lastContact: '2026-03-18',
    responsible: 'Соколова М.',
    notes: 'Партнёр с 2025 года.',
  },
  {
    id: 4,
    name: 'Козлов Виктор Романович',
    company: 'ООО «МедиаЛаб»',
    phone: '+7 926 456-78-90',
    email: 'v.kozlov@medialab.ru',
    status: 'lead',
    source: 'Холодный звонок',
    createdAt: '2026-03-01',
    lastContact: '2026-03-10',
    responsible: 'Кузнецов Д.',
    notes: 'Пока только изучают рынок.',
  },
  {
    id: 5,
    name: 'Фёдорова Наталья Сергеевна',
    company: 'ЗАО «АгроПлюс»',
    phone: '+7 912 567-89-01',
    email: 'n.fedorova@agroplus.ru',
    status: 'lost',
    source: 'Реклама',
    createdAt: '2025-12-15',
    lastContact: '2026-02-01',
    responsible: 'Соколова М.',
    notes: 'Ушли к конкуренту по цене.',
  },
  {
    id: 6,
    name: 'Новиков Андрей Борисович',
    company: 'ООО «ПромСнаб»',
    phone: '+7 977 678-90-12',
    email: 'a.novikov@promsnab.ru',
    status: 'client',
    source: 'Партнёр',
    createdAt: '2025-09-20',
    lastContact: '2026-03-25',
    responsible: 'Соколова М.',
    notes: 'Регулярные закупки каждый квартал.',
  },
  {
    id: 7,
    name: 'Морозова Оксана Викторовна',
    company: 'ИП Морозова О.В.',
    phone: '+7 965 789-01-23',
    email: 'morozova.oksana@gmail.com',
    status: 'lead',
    source: 'Сайт',
    createdAt: '2026-03-15',
    lastContact: '2026-03-15',
    responsible: 'Кузнецов Д.',
    notes: 'Новый лид с сайта, первичный контакт ещё не завершён.',
  },
  {
    id: 8,
    name: 'Попов Игорь Александрович',
    company: 'АО «РосТрейд»',
    phone: '+7 906 890-12-34',
    email: 'i.popov@rostrade.ru',
    status: 'client',
    source: 'Выставка',
    createdAt: '2025-10-01',
    lastContact: '2026-03-28',
    responsible: 'Кузнецов Д.',
    notes: 'Крупный клиент. Работаем по рамочному договору.',
  },
]

// ─── Сделки ───────────────────────────────────────────────────────────────────
// stage: 'new' | 'negotiations' | 'deal' | 'closed'

export const deals = [
  {
    id: 1,
    title: 'Поставка стройматериалов — Q2',
    contactId: 1,
    stage: 'negotiations',
    amount: 450000,
    probability: 70,
    responsible: 'Соколова М.',
    createdAt: '2026-02-10',
  },
  {
    id: 2,
    title: 'Техническое оснащение офиса',
    contactId: 3,
    stage: 'deal',
    amount: 180000,
    probability: 90,
    responsible: 'Соколова М.',
    createdAt: '2026-01-20',
  },
  {
    id: 3,
    title: 'Рекламная кампания — лето 2026',
    contactId: 4,
    stage: 'new',
    amount: 95000,
    probability: 30,
    responsible: 'Кузнецов Д.',
    createdAt: '2026-03-05',
  },
  {
    id: 4,
    title: 'Ежеквартальная поставка расходников',
    contactId: 6,
    stage: 'closed',
    amount: 320000,
    probability: 100,
    responsible: 'Соколова М.',
    createdAt: '2026-01-15',
  },
  {
    id: 5,
    title: 'Консультационные услуги',
    contactId: 2,
    stage: 'new',
    amount: 60000,
    probability: 40,
    responsible: 'Кузнецов Д.',
    createdAt: '2026-03-01',
  },
  {
    id: 6,
    title: 'Рамочный договор на поставку 2026',
    contactId: 8,
    stage: 'negotiations',
    amount: 1200000,
    probability: 75,
    responsible: 'Кузнецов Д.',
    createdAt: '2026-02-25',
  },
]

// ─── Задачи ───────────────────────────────────────────────────────────────────
// status: 'open' | 'overdue' | 'done'

export const tasks = [
  {
    id: 1,
    title: 'Отправить коммерческое предложение',
    contactId: 2,
    dealId: 5,
    status: 'overdue',
    deadline: '2026-03-25',
    responsible: 'Кузнецов Д.',
  },
  {
    id: 2,
    title: 'Согласовать условия договора',
    contactId: 1,
    dealId: 1,
    status: 'open',
    deadline: '2026-04-02',
    responsible: 'Соколова М.',
  },
  {
    id: 3,
    title: 'Уточнить технические требования',
    contactId: 3,
    dealId: 2,
    status: 'done',
    deadline: '2026-03-20',
    responsible: 'Соколова М.',
  },
  {
    id: 4,
    title: 'Провести презентацию продукта',
    contactId: 4,
    dealId: 3,
    status: 'open',
    deadline: '2026-04-05',
    responsible: 'Кузнецов Д.',
  },
  {
    id: 5,
    title: 'Перезвонить после праздников',
    contactId: 7,
    dealId: null,
    status: 'open',
    deadline: '2026-04-01',
    responsible: 'Кузнецов Д.',
  },
  {
    id: 6,
    title: 'Подписать акт выполненных работ',
    contactId: 6,
    dealId: 4,
    status: 'overdue',
    deadline: '2026-03-28',
    responsible: 'Соколова М.',
  },
  {
    id: 7,
    title: 'Согласовать рамочный договор с юристом',
    contactId: 8,
    dealId: 6,
    status: 'open',
    deadline: '2026-04-08',
    responsible: 'Кузнецов Д.',
  },
]

// ─── История взаимодействий ───────────────────────────────────────────────────
// type: 'call' | 'email' | 'meeting' | 'note'

export const activity = [
  {
    id: 1,
    contactId: 1,
    type: 'call',
    text: 'Обсудили условия поставки Q2. Клиент просит скидку 5%.',
    author: 'Соколова М.',
    date: '2026-03-20',
  },
  {
    id: 2,
    contactId: 8,
    type: 'meeting',
    text: 'Встреча в офисе АО «РосТрейд». Обсудили рамочный договор на год.',
    author: 'Кузнецов Д.',
    date: '2026-03-25',
  },
  {
    id: 3,
    contactId: 2,
    type: 'email',
    text: 'Отправлена презентация услуг. Ожидаем обратную связь.',
    author: 'Кузнецов Д.',
    date: '2026-03-22',
  },
  {
    id: 4,
    contactId: 3,
    type: 'call',
    text: 'Клиент подтвердил заказ. Переходим к оформлению договора.',
    author: 'Соколова М.',
    date: '2026-03-18',
  },
  {
    id: 5,
    contactId: 6,
    type: 'note',
    text: 'Поставка выполнена в срок. Клиент доволен. Следующий заказ — июль.',
    author: 'Соколова М.',
    date: '2026-03-28',
  },
  {
    id: 6,
    contactId: 4,
    type: 'call',
    text: 'Первичный звонок. Есть интерес к digital-маркетингу на лето.',
    author: 'Кузнецов Д.',
    date: '2026-03-10',
  },
  {
    id: 7,
    contactId: 1,
    type: 'email',
    text: 'Направлен договор на подпись по email.',
    author: 'Соколова М.',
    date: '2026-03-15',
  },
  {
    id: 8,
    contactId: 7,
    type: 'note',
    text: 'Лид с сайта. Интересует SEO-продвижение. Перезвонить после 1 апреля.',
    author: 'Кузнецов Д.',
    date: '2026-03-15',
  },
]
