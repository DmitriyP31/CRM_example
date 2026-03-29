import { useState, useEffect } from 'react'
import { contacts, deals, tasks, activity, formatMoney, formatDate } from './data'
import { ContactStatusBadge, DealStageBadge } from './App'

// ─── Конфигурация типов взаимодействий ───────────────────────────────────────
const INTERACTION_CFG = {
  call:    { label: 'Звонок',  dot: 'bg-blue-400'   },
  email:   { label: 'Письмо',  dot: 'bg-violet-400' },
  meeting: { label: 'Встреча', dot: 'bg-green-400'  },
  note:    { label: 'Заметка', dot: 'bg-gray-300'   },
}

// ─── Список клиентов ──────────────────────────────────────────────────────────

const EMPTY_CONTACT_FORM = {
  name: '', company: '', phone: '', email: '', status: 'lead', responsible: 'Соколова М.',
}

const STATUS_FILTERS = [
  { key: 'all',    label: 'Все'       },
  { key: 'lead',   label: 'Лиды'     },
  { key: 'client', label: 'Клиенты'  },
  { key: 'lost',   label: 'Потеряны' },
]

function ContactList({ navigate }) {
  const [search, setSearch]             = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showForm, setShowForm]         = useState(false)
  const [form, setForm]                 = useState(EMPTY_CONTACT_FORM)
  const [formTouched, setFormTouched]   = useState({})

  // 'loading' | 'error' | 'ready'
  const [status, setStatus]             = useState('loading')
  // Пустой массив — заполняется после «загрузки» через setTimeout
  const [localContacts, setLocalContacts] = useState([])

  // Симулирует запрос к API: 1.5 с задержки, ~20% шанс ошибки
  const loadContacts = () => {
    setStatus('loading')
    const timer = setTimeout(() => {
      if (Math.random() < 0.2) {
        setStatus('error')
      } else {
        setLocalContacts(contacts)
        setStatus('ready')
      }
    }, 1500)
    return () => clearTimeout(timer)
  }

  useEffect(() => {
    return loadContacts()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const formErrors = {
    name:  !form.name.trim() ? 'Укажите имя' : null,
    email: form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
             ? 'Неверный формат email' : null,
  }
  const fieldError = (f) => formTouched[f] ? formErrors[f] : null

  const addContact = () => {
    setFormTouched({ name: true, email: true })
    if (formErrors.name || formErrors.email) return
    setLocalContacts(prev => [
      ...prev,
      {
        id:          Date.now(),
        ...form,
        name:        form.name.trim(),
        company:     form.company.trim(),
        source:      'Ручной ввод',
        createdAt:   new Date().toISOString().slice(0, 10),
        lastContact: new Date().toISOString().slice(0, 10),
        notes:       '',
      },
    ])
    setFormTouched({})
    setForm(EMPTY_CONTACT_FORM)
    setShowForm(false)
  }

  const filtered = localContacts.filter(c => {
    const matchStatus = statusFilter === 'all' || c.status === statusFilter
    const q = search.toLowerCase()
    const matchSearch = !q ||
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  return (
    <div className="px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-base font-semibold text-gray-900">Клиенты</h1>
        <button
          onClick={() => setShowForm(v => !v)}
          disabled={status !== 'ready'}
          className="px-3.5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          + Добавить клиента
        </button>
      </div>

      {/* Форма создания клиента */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 max-w-2xl">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Новый клиент</h3>
          <div className="space-y-2">
            {/* Имя — обязательное поле, на всю ширину */}
            <div>
              <input
                placeholder="Имя *"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                onBlur={() => setFormTouched(p => ({ ...p, name: true }))}
                className={`w-full px-3 py-2 border rounded text-sm text-gray-700 focus:outline-none focus:ring-1 ${
                  fieldError('name')
                    ? 'border-red-300 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-indigo-400'
                }`}
              />
              {fieldError('name') && (
                <p className="mt-0.5 text-xs text-red-500">{fieldError('name')}</p>
              )}
            </div>
            {/* Компания + Статус */}
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Компания"
                value={form.company}
                onChange={e => setForm(p => ({ ...p, company: e.target.value }))}
                className="px-3 py-2 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-400"
              />
              <select
                value={form.status}
                onChange={e => setForm(p => ({ ...p, status: e.target.value }))}
                className="px-3 py-2 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none bg-white"
              >
                <option value="lead">Лид</option>
                <option value="client">Клиент</option>
                <option value="lost">Потерян</option>
              </select>
            </div>
            {/* Телефон + Email */}
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Телефон"
                value={form.phone}
                onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                className="px-3 py-2 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-400"
              />
              <div>
                <input
                  placeholder="Email"
                  type="email"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  onBlur={() => setFormTouched(p => ({ ...p, email: true }))}
                  className={`w-full px-3 py-2 border rounded text-sm text-gray-700 focus:outline-none focus:ring-1 ${
                    fieldError('email')
                      ? 'border-red-300 focus:ring-red-400'
                      : 'border-gray-200 focus:ring-indigo-400'
                  }`}
                />
                {fieldError('email') && (
                  <p className="mt-0.5 text-xs text-red-500">{fieldError('email')}</p>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={addContact}
              className="px-3.5 py-2 bg-indigo-600 text-white text-sm font-medium rounded hover:bg-indigo-700"
            >
              Добавить
            </button>
            <button
              onClick={() => { setShowForm(false); setForm(EMPTY_CONTACT_FORM); setFormTouched({}) }}
              className="px-3.5 py-2 border border-gray-200 text-sm text-gray-600 rounded hover:bg-gray-50"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Поиск по имени или компании…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-72 px-3 py-2 border border-gray-200 rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
        />
        <div className="flex gap-1">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                statusFilter === f.key
                  ? 'bg-indigo-50 text-indigo-700 font-medium'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* ── Error state ── */}
        {status === 'error' && (
          <div className="py-14 text-center">
            <p className="text-sm text-gray-700 mb-1">Не удалось загрузить список клиентов</p>
            <p className="text-xs text-gray-400 mb-4">Ошибка соединения с сервером</p>
            <button
              onClick={loadContacts}
              className="px-4 py-2 border border-gray-200 text-sm text-gray-600 rounded-md hover:bg-gray-50"
            >
              Попробовать снова
            </button>
          </div>
        )}

        {/* ── Loading state + Ready state — единая таблица, меняется только tbody ── */}
        {status !== 'error' && (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Имя</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Компания</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Телефон</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Email</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Статус</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Последний контакт</th>
              </tr>
            </thead>
            <tbody>
              {status === 'loading' ? (
                // Skeleton rows — анимированные заглушки повторяют структуру реальных строк
                Array.from({ length: 7 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3.5">
                      <div className={`h-3.5 bg-gray-100 rounded animate-pulse ${i % 2 === 0 ? 'w-36' : 'w-44'}`} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className={`h-3.5 bg-gray-100 rounded animate-pulse ${i % 3 === 0 ? 'w-24' : 'w-32'}`} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-3.5 bg-gray-100 rounded animate-pulse w-28" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className={`h-3.5 bg-gray-100 rounded animate-pulse ${i % 2 === 0 ? 'w-40' : 'w-36'}`} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-5 bg-gray-100 rounded animate-pulse w-14" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-3.5 bg-gray-100 rounded animate-pulse w-16" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-sm text-gray-400">
                    Клиенты не найдены
                  </td>
                </tr>
              ) : (
                filtered.map(c => (
                  <tr
                    key={c.id}
                    onClick={() => navigate('contacts', { contactId: c.id })}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-gray-900">{c.name}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{c.company}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{c.phone}</td>
                    <td className="px-4 py-3">
                      <a
                        href={`mailto:${c.email}`}
                        onClick={e => e.stopPropagation()}
                        className="text-sm text-indigo-500 hover:text-indigo-700"
                      >
                        {c.email}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <ContactStatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(c.lastContact)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Счётчик — только когда данные загружены */}
      {status === 'ready' && (
        <p className="mt-3 text-xs text-gray-400">
          {filtered.length} из {localContacts.length} контактов
        </p>
      )}
    </div>
  )
}

// ─── Карточка клиента (детальный вид) ─────────────────────────────────────────

function ContactDetail({ contactId, navigate }) {
  const contact  = contacts.find(c => c.id === contactId)
  const ctDeals  = deals.filter(d => d.contactId === contactId)

  // Локальные задачи — позволяет добавлять задачи прямо из карточки клиента
  const [localTasks, setLocalTasks] = useState(
    tasks.filter(t => t.contactId === contactId)
  )
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [taskForm, setTaskForm]         = useState({ title: '', deadline: '' })
  const [taskTouched, setTaskTouched]   = useState({})

  // Лента активности — можно добавлять заметки
  const [feed, setFeed] = useState(
    [...activity.filter(a => a.contactId === contactId)]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  )
  // Форма заметки скрыта по умолчанию — большую часть времени пользователь только читает
  const [showNoteForm, setShowNoteForm] = useState(false)
  const [noteText, setNoteText]         = useState('')

  if (!contact) {
    return <p className="px-8 py-10 text-sm text-gray-400">Контакт не найден</p>
  }

  const saveNote = () => {
    if (!noteText.trim()) return
    setFeed(prev => [
      {
        id:        Date.now(),
        contactId,
        type:      'note',
        text:      noteText.trim(),
        author:    'Соколова М.',
        date:      new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ])
    setNoteText('')
    setShowNoteForm(false)
  }

  const taskErrors = {
    title: !taskForm.title.trim() ? 'Укажите описание задачи' : null,
  }
  const taskFieldError = (f) => taskTouched[f] ? taskErrors[f] : null

  const addTask = () => {
    setTaskTouched({ title: true })
    if (taskErrors.title) return
    setLocalTasks(prev => [
      ...prev,
      {
        id:          Date.now(),
        title:       taskForm.title.trim(),
        contactId,
        dealId:      null,
        status:      'open',
        deadline:    taskForm.deadline || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        responsible: 'Соколова М.',
      },
    ])
    setTaskTouched({})
    setTaskForm({ title: '', deadline: '' })
    setShowTaskForm(false)
  }

  return (
    <div className="px-8 py-6">
      <button
        onClick={() => navigate('contacts')}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-5"
      >
        ← Все клиенты
      </button>

      {/* Шапка карточки */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-base font-semibold text-gray-900">{contact.name}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{contact.company}</p>
        </div>
        <div className="flex items-center gap-2">
          <ContactStatusBadge status={contact.status} />
          {/* Кнопка "Редактировать" убрана — была заглушкой без действия */}
          <button
            onClick={() => setShowTaskForm(v => !v)}
            className="px-3.5 py-2 border border-gray-200 text-sm text-gray-600 rounded-md hover:bg-gray-50"
          >
            + Задача
          </button>
          <button
            onClick={() => navigate('pipeline')}
            className="px-3.5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
          >
            + Сделка
          </button>
        </div>
      </div>

      <div className="flex gap-5">
        {/* Левая колонка */}
        <div className="w-72 flex-shrink-0 space-y-4">

          {/* Контактные данные с кликабельными ссылками */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Контакты</h2>
            <dl className="space-y-2.5">
              <div>
                <dt className="text-xs text-gray-400">Телефон</dt>
                <dd>
                  {/* tel: — открывает звонок одним кликом */}
                  <a href={`tel:${contact.phone}`} className="text-sm text-gray-700 hover:text-indigo-600">
                    {contact.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">Email</dt>
                <dd>
                  {/* mailto: — открывает почтовый клиент */}
                  <a href={`mailto:${contact.email}`} className="text-sm text-gray-700 hover:text-indigo-600">
                    {contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">Источник</dt>
                <dd className="text-sm text-gray-700">{contact.source}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-400">Ответственный</dt>
                <dd className="text-sm text-gray-700">{contact.responsible}</dd>
              </div>
              {contact.notes && (
                <div>
                  <dt className="text-xs text-gray-400">Заметка</dt>
                  <dd className="text-sm text-gray-600 italic leading-snug">{contact.notes}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Сделки по клиенту */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
              Сделки ({ctDeals.length})
            </h2>
            {ctDeals.length === 0 ? (
              <p className="text-sm text-gray-400">Нет сделок</p>
            ) : (
              <ul className="space-y-2.5">
                {ctDeals.map(deal => (
                  <li key={deal.id}>
                    <p className="text-sm text-gray-700 leading-snug">{deal.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">{formatMoney(deal.amount)}</span>
                      <span className="text-xs text-gray-400">·</span>
                      <span className="text-xs text-gray-400">{deal.probability}%</span>
                      <DealStageBadge stage={deal.stage} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Задачи по клиенту — с формой добавления */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
              Задачи ({localTasks.length})
            </h2>

            {/* Форма раскрывается при клике "+ Задача" в шапке */}
            {showTaskForm && (
              <div className="mb-3 space-y-2">
                <div>
                  <input
                    placeholder="Описание задачи *"
                    value={taskForm.title}
                    onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))}
                    onBlur={() => setTaskTouched(p => ({ ...p, title: true }))}
                    className={`w-full px-2.5 py-1.5 border rounded text-sm text-gray-700 focus:outline-none focus:ring-1 ${
                      taskFieldError('title')
                        ? 'border-red-300 focus:ring-red-400'
                        : 'border-gray-200 focus:ring-indigo-400'
                    }`}
                  />
                  {taskFieldError('title') && (
                    <p className="mt-0.5 text-xs text-red-500">{taskFieldError('title')}</p>
                  )}
                </div>
                <input
                  type="date"
                  value={taskForm.deadline}
                  onChange={e => setTaskForm(p => ({ ...p, deadline: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={addTask}
                    className="px-2.5 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700"
                  >
                    Добавить
                  </button>
                  <button
                    onClick={() => { setShowTaskForm(false); setTaskForm({ title: '', deadline: '' }); setTaskTouched({}) }}
                    className="px-2.5 py-1.5 border border-gray-200 text-xs text-gray-600 rounded hover:bg-gray-50"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}

            {localTasks.length === 0 ? (
              <p className="text-sm text-gray-400">Нет задач</p>
            ) : (
              <ul className="space-y-2">
                {localTasks.map(task => (
                  <li key={task.id} className="flex items-start gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                      task.status === 'overdue' ? 'bg-red-400' :
                      task.status === 'done'    ? 'bg-gray-300' : 'bg-indigo-400'
                    }`} />
                    <div>
                      <p className={`text-sm leading-snug ${
                        task.status === 'done' ? 'text-gray-400 line-through' : 'text-gray-700'
                      }`}>
                        {task.title}
                      </p>
                      <p className={`text-xs mt-0.5 ${
                        task.status === 'overdue' ? 'text-red-500' : 'text-gray-400'
                      }`}>
                        {formatDate(task.deadline)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Правая колонка: история взаимодействий */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-4">
              История взаимодействий
            </h2>

            {/* Форма заметки скрыта по умолчанию — открывается по кнопке */}
            <div className="mb-5">
              {!showNoteForm ? (
                <button
                  onClick={() => setShowNoteForm(true)}
                  className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                  + Добавить запись
                </button>
              ) : (
                <>
                  <textarea
                    rows={2}
                    placeholder="Итог звонка, договорённость, важный факт…"
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-400 resize-none"
                    autoFocus
                  />
                  <div className="flex justify-end gap-2 mt-1.5">
                    <button
                      onClick={() => { setShowNoteForm(false); setNoteText('') }}
                      className="px-3 py-1.5 border border-gray-200 text-xs text-gray-600 rounded hover:bg-gray-50"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={saveNote}
                      disabled={!noteText.trim()}
                      className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Сохранить
                    </button>
                  </div>
                </>
              )}
            </div>

            {feed.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Нет записей</p>
            ) : (
              <ul className="space-y-5">
                {feed.map(item => {
                  const cfg = INTERACTION_CFG[item.type] ?? INTERACTION_CFG.note
                  return (
                    <li key={item.id} className="flex gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${cfg.dot}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-xs font-medium text-gray-600">{cfg.label}</span>
                          <span className="text-xs text-gray-400">·</span>
                          <span className="text-xs text-gray-400">{item.author}</span>
                          <span className="text-xs text-gray-400">·</span>
                          <span className="text-xs text-gray-400">{formatDate(item.date)}</span>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Экспорт ──────────────────────────────────────────────────────────────────
export default function Contacts({ navigate, contactId }) {
  if (contactId != null) {
    return <ContactDetail contactId={contactId} navigate={navigate} />
  }
  return <ContactList navigate={navigate} />
}
