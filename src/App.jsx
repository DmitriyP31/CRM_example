import { useState } from 'react'
import Dashboard from './Dashboard'
import Contacts from './Contacts'
import Pipeline from './Pipeline'
import Tasks from './Tasks'
import { tasks as allTasks } from './data'

// Считаем из начальных данных — показывает сколько задач уже просрочено при открытии
const INITIAL_OVERDUE = allTasks.filter(t => t.status === 'overdue').length

// ─── Общие UI-компоненты ──────────────────────────────────────────────────────
// Экспортируем, чтобы переиспользовать в дочерних страницах без лишнего файла.

// Статус клиента: лид / клиент / потерян
const CONTACT_STATUS_CFG = {
  lead:   { label: 'Лид',     cls: 'bg-yellow-50 text-yellow-700 ring-yellow-200' },
  client: { label: 'Клиент',  cls: 'bg-green-50  text-green-700  ring-green-200'  },
  lost:   { label: 'Потерян', cls: 'bg-gray-100   text-gray-500   ring-gray-200'  },
}
export function ContactStatusBadge({ status }) {
  const cfg = CONTACT_STATUS_CFG[status] ?? CONTACT_STATUS_CFG.lead
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ring-1 ring-inset ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}

// Стадия сделки: новый лид → переговоры → сделка → закрыто
const DEAL_STAGE_CFG = {
  new:          { label: 'Новый лид',  cls: 'bg-blue-50   text-blue-700   ring-blue-200'   },
  negotiations: { label: 'Переговоры', cls: 'bg-orange-50 text-orange-700 ring-orange-200' },
  deal:         { label: 'Сделка',     cls: 'bg-green-50  text-green-700  ring-green-200'  },
  closed:       { label: 'Закрыто',    cls: 'bg-gray-100  text-gray-500   ring-gray-200'   },
}
export function DealStageBadge({ stage }) {
  const cfg = DEAL_STAGE_CFG[stage] ?? DEAL_STAGE_CFG.new
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ring-1 ring-inset ${cfg.cls}`}>
      {cfg.label}
    </span>
  )
}

// ─── Иконки навигации (Heroicons 2 outline, stroke-path) ──────────────────────
const ICON_PATHS = {
  dashboard:
    'M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
  contacts:
    'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
  pipeline:
    'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
  tasks:
    'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z',
}
function NavIcon({ name }) {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d={ICON_PATHS[name]} />
    </svg>
  )
}

// ─── Навигация ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Дашборд'  },
  { id: 'contacts',  label: 'Клиенты'  },
  { id: 'pipeline',  label: 'Воронка'  },
  { id: 'tasks',     label: 'Задачи'   },
]

// ─── Корневой компонент ───────────────────────────────────────────────────────
// Простой роутинг через useState — без react-router, чтобы не усложнять V1.
// navigate(page, params?) — единственный способ смены страницы.

export default function App() {
  const [page, setPage]           = useState('dashboard')
  const [contactId, setContactId] = useState(null)

  const navigate = (newPage, params = {}) => {
    setPage(newPage)
    setContactId(params.contactId ?? null)
    // Скроллим наверх при смене страницы
    window.scrollTo(0, 0)
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* ── Боковая панель навигации ── */}
      <aside className="w-52 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">

        {/* Логотип / название продукта */}
        <div className="h-14 flex items-center px-5 border-b border-gray-100">
          <span className="text-sm font-semibold text-gray-900 tracking-tight">CRM</span>
          <span className="ml-2 text-xs text-gray-400">малый бизнес</span>
        </div>

        {/* Пункты меню */}
        <nav className="flex-1 px-3 py-3 space-y-0.5">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors duration-100 ${
                page === item.id
                  ? 'bg-indigo-50 text-indigo-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <NavIcon name={item.id} />
              {item.label}
              {/* Красный бейдж — напоминание без захода на страницу */}
              {item.id === 'tasks' && INITIAL_OVERDUE > 0 && (
                <span className="ml-auto min-w-[1rem] h-4 rounded-full bg-red-500 text-white text-[10px] font-medium flex items-center justify-center px-1 flex-shrink-0">
                  {INITIAL_OVERDUE}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Текущий пользователь */}
        <div className="px-5 py-4 border-t border-gray-100">
          <p className="text-sm font-medium text-gray-900">Соколова М.</p>
          <p className="text-xs text-gray-400 mt-0.5">Менеджер по продажам</p>
        </div>
      </aside>

      {/* ── Основной контент ── */}
      <main className="flex-1 overflow-auto">
        {page === 'dashboard' && <Dashboard navigate={navigate} />}
        {page === 'contacts'  && <Contacts  navigate={navigate} contactId={contactId} />}
        {page === 'pipeline'  && <Pipeline  navigate={navigate} />}
        {page === 'tasks'     && <Tasks     navigate={navigate} />}
      </main>

    </div>
  )
}
