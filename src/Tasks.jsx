import { useState } from 'react'
import { contacts, tasks as initialTasks, formatDate } from './data'

// ─── Конфигурация статусов задачи ─────────────────────────────────────────────
const STATUS_CFG = {
  open:    { label: 'Открыта',    cls: 'bg-blue-50  text-blue-700  ring-blue-200'  },
  overdue: { label: 'Просрочена', cls: 'bg-red-50   text-red-600   ring-red-200'   },
  done:    { label: 'Завершена',  cls: 'bg-gray-100 text-gray-400  ring-gray-200'  },
}

// ─── Фильтры ─────────────────────────────────────────────────────────────────
const FILTERS = [
  { key: 'all',     label: 'Все'          },
  { key: 'open',    label: 'Открытые'     },
  { key: 'overdue', label: 'Просроченные' },
  { key: 'done',    label: 'Завершённые'  },
]

const EMPTY_FORM = { title: '', contactId: '', deadline: '' }

export default function Tasks({ navigate }) {
  const [tasks, setTasks]       = useState(initialTasks)
  const [filter, setFilter]     = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [touched, setTouched]   = useState({})

  // Правила валидации — пересчитываются на каждый рендер
  const formErrors = {
    title: !form.title.trim() ? 'Укажите описание задачи' : null,
  }
  // Показывает ошибку только если поле уже «затронуто» (blur или попытка отправки)
  const fieldError = (f) => touched[f] ? formErrors[f] : null

  const toggleDone = (id) => {
    setTasks(prev => prev.map(t =>
      t.id !== id ? t : { ...t, status: t.status === 'done' ? 'open' : 'done' }
    ))
  }

  const addTask = () => {
    // При попытке отправки помечаем все поля как затронутые — показываем все ошибки
    setTouched({ title: true })
    if (formErrors.title) return
    const defaultDeadline = new Date(Date.now() + 86400000 * 3)
      .toISOString().slice(0, 10)
    setTasks(prev => [
      ...prev,
      {
        id:          Date.now(),
        title:       form.title.trim(),
        contactId:   Number(form.contactId) || null,
        dealId:      null,
        status:      'open',
        deadline:    form.deadline || defaultDeadline,
        responsible: 'Соколова М.',
      },
    ])
    setTouched({})
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const filtered = tasks.filter(t =>
    filter === 'all' ? true : t.status === filter
  )

  // Счётчики для фильтр-кнопок
  const counts = Object.fromEntries(
    FILTERS.slice(1).map(f => [f.key, tasks.filter(t => t.status === f.key).length])
  )

  return (
    <div className="px-8 py-6 max-w-3xl">

      {/* Шапка */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-base font-semibold text-gray-900">Задачи</h1>
        <button
          onClick={() => setShowForm(v => !v)}
          className="px-3.5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors"
        >
          + Задача
        </button>
      </div>

      {/* Форма создания задачи */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Новая задача</h3>
          <div className="space-y-2">
            <div>
              <input
                placeholder="Что нужно сделать? *"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                onBlur={() => setTouched(p => ({ ...p, title: true }))}
                className={`w-full px-3 py-2 border rounded text-sm text-gray-700 focus:outline-none focus:ring-1 ${
                  fieldError('title')
                    ? 'border-red-300 focus:ring-red-400'
                    : 'border-gray-200 focus:ring-indigo-400'
                }`}
              />
              {fieldError('title') && (
                <p className="mt-0.5 text-xs text-red-500">{fieldError('title')}</p>
              )}
            </div>
            <div className="flex gap-2">
              <select
                value={form.contactId}
                onChange={e => setForm(p => ({ ...p, contactId: e.target.value }))}
                className="flex-1 px-3 py-2 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none bg-white"
              >
                <option value="">Клиент (опционально)</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                type="date"
                value={form.deadline}
                onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))}
                className="flex-1 px-3 py-2 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={addTask}
              className="px-3.5 py-2 bg-indigo-600 text-white text-sm font-medium rounded hover:bg-indigo-700"
            >
              Добавить
            </button>
            <button
              onClick={() => { setShowForm(false); setForm(EMPTY_FORM); setTouched({}) }}
              className="px-3.5 py-2 border border-gray-200 text-sm text-gray-600 rounded hover:bg-gray-50"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Фильтр-кнопки */}
      <div className="flex gap-1 mb-4">
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
              filter === f.key
                ? 'bg-indigo-50 text-indigo-700 font-medium'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            }`}
          >
            {f.label}
            {f.key !== 'all' && counts[f.key] > 0 && (
              <span className="ml-1 text-gray-400">({counts[f.key]})</span>
            )}
          </button>
        ))}
      </div>

      {/* Список задач */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 text-center text-sm text-gray-400">Задач нет</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filtered.map(task => {
              const contact = contacts.find(c => c.id === task.contactId)
              const cfg     = STATUS_CFG[task.status] ?? STATUS_CFG.open
              const isDone  = task.status === 'done'

              return (
                <li key={task.id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50">

                  {/* Чекбокс */}
                  <button
                    onClick={() => toggleDone(task.id)}
                    aria-label={isDone ? 'Открыть задачу' : 'Завершить задачу'}
                    className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                      isDone
                        ? 'bg-indigo-600 border-indigo-600'
                        : 'border-gray-300 hover:border-indigo-400'
                    }`}
                  >
                    {isDone && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  {/* Текст + клиент */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${isDone ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                      {task.title}
                    </p>
                    {contact && (
                      <button
                        onClick={() => navigate('contacts', { contactId: contact.id })}
                        className="text-xs text-indigo-500 hover:text-indigo-700 mt-0.5 block"
                      >
                        {contact.name}
                      </button>
                    )}
                  </div>

                  {/* Дедлайн — красный цвет уже передаёт "просрочена", бейдж убран как дубль */}
                  <span className={`text-xs flex-shrink-0 tabular-nums ${
                    task.status === 'overdue' ? 'text-red-500 font-medium' : 'text-gray-400'
                  }`}>
                    {formatDate(task.deadline)}
                  </span>

                  {/* Ответственный */}
                  <span className="text-xs text-gray-400 flex-shrink-0 w-24 text-right hidden sm:block">
                    {task.responsible}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <p className="mt-3 text-xs text-gray-400">
        {filtered.length} из {tasks.length} задач
      </p>
    </div>
  )
}
