import { contacts, deals, tasks, activity, formatMoney, formatDate } from './data'

// ─── Вычисляем KPI из моков ───────────────────────────────────────────────────
// Всё считается один раз при загрузке модуля — данные статичны в V1.

const leadsCount     = contacts.filter(c => c.status === 'lead').length
const activeDealsSum = deals
  .filter(d => d.stage !== 'closed')
  .reduce((sum, d) => sum + d.amount, 0)
const closedDeals    = deals.filter(d => d.stage === 'closed')
const closedDealsSum = closedDeals.reduce((s, d) => s + d.amount, 0)
const overdueCount   = tasks.filter(t => t.status === 'overdue').length

const STATS = [
  {
    label: 'Активных лидов',
    value: leadsCount,
    sub: `из ${contacts.length} контактов`,
    alert: false,
  },
  {
    label: 'Сумма сделок в работе',
    value: formatMoney(activeDealsSum),
    sub: `${deals.filter(d => d.stage !== 'closed').length} активных сделок`,
    alert: false,
  },
  {
    // Заменили "конверсию" на закрытые сделки — это конкретное число, которое можно оценить
    label: 'Закрытых сделок',
    value: closedDeals.length,
    sub: formatMoney(closedDealsSum),
    alert: false,
  },
  {
    label: 'Просроченных задач',
    value: overdueCount,
    sub: 'требуют внимания',
    alert: overdueCount > 0,
  },
]

// ─── Данные для мини-воронки ──────────────────────────────────────────────────
const STAGES = [
  { key: 'new',          label: 'Новый лид'  },
  { key: 'negotiations', label: 'Переговоры' },
  { key: 'deal',         label: 'Сделка'     },
  { key: 'closed',       label: 'Закрыто'    },
]
const stageData = STAGES.map(s => ({
  ...s,
  count: deals.filter(d => d.stage === s.key).length,
  sum:   deals.filter(d => d.stage === s.key).reduce((a, d) => a + d.amount, 0),
}))
const maxCount = Math.max(...stageData.map(s => s.count), 1)

// ─── Конфигурация типов взаимодействий ───────────────────────────────────────
// Цветные точки вместо emoji — чище и без лишних декораций (ui-design.md §6)
const ACTIVITY_CFG = {
  call:    { label: 'Звонок',  dot: 'bg-blue-400'   },
  email:   { label: 'Письмо',  dot: 'bg-violet-400' },
  meeting: { label: 'Встреча', dot: 'bg-green-400'  },
  note:    { label: 'Заметка', dot: 'bg-gray-300'   },
}

// ─── Компонент ────────────────────────────────────────────────────────────────
export default function Dashboard({ navigate }) {
  const recentActivity = [...activity]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)

  // Просроченные — первыми, затем по дедлайну по возрастанию
  const upcomingTasks = [...tasks]
    .filter(t => t.status !== 'done')
    .sort((a, b) => {
      if (a.status === 'overdue' && b.status !== 'overdue') return -1
      if (b.status === 'overdue' && a.status !== 'overdue') return 1
      return new Date(a.deadline) - new Date(b.deadline)
    })
    .slice(0, 5)

  return (
    <div className="px-8 py-6">

      {/* Шапка: только заголовок — кнопки убраны, т.к. они вели на другие страницы, а не открывали форму */}
      <div className="mb-6">
        <h1 className="text-base font-semibold text-gray-900">Дашборд</h1>
        <p className="text-xs text-gray-400 mt-0.5">Март 2026</p>
      </div>

      {/* KPI-карточки */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {STATS.map(stat => (
          <div key={stat.label} className="bg-white border border-gray-200 rounded-lg px-4 py-4">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className={`text-2xl font-semibold tabular-nums ${stat.alert ? 'text-red-600' : 'text-gray-900'}`}>
              {stat.value}
            </p>
            <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Три блока: воронка / задачи / активность */}
      <div className="grid grid-cols-3 gap-4">

        {/* Мини-воронка */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="text-sm font-medium text-gray-900 mb-4">Воронка</h2>
          <div className="space-y-3">
            {stageData.map(stage => (
              <div key={stage.key}>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-xs text-gray-600">{stage.label}</span>
                  <span className="text-xs text-gray-400">{stage.count} сд.</span>
                </div>
                {/* Прогресс-полоска — ширина пропорциональна количеству сделок */}
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-1.5 bg-indigo-400 rounded-full transition-all"
                    style={{ width: `${(stage.count / maxCount) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-0.5 text-right">{formatMoney(stage.sum)}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('pipeline')}
            className="mt-4 text-xs text-indigo-600 hover:text-indigo-700"
          >
            Открыть воронку →
          </button>
        </div>

        {/* Ближайшие задачи */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-gray-900">Мои задачи</h2>
            <button
              onClick={() => navigate('tasks')}
              className="text-xs text-indigo-600 hover:text-indigo-700"
            >
              Все →
            </button>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Нет открытых задач</p>
          ) : (
            <ul className="space-y-3">
              {upcomingTasks.map(task => {
                const contact = contacts.find(c => c.id === task.contactId)
                return (
                  <li key={task.id} className="flex items-start gap-2.5">
                    {/* Цветная точка: красная — просрочена, синяя — в работе */}
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                      task.status === 'overdue' ? 'bg-red-400' : 'bg-indigo-400'
                    }`} />
                    <div className="min-w-0">
                      <p className="text-sm text-gray-700 truncate">{task.title}</p>
                      <p className="text-xs text-gray-400">
                        {contact?.name} · {formatDate(task.deadline)}
                        {task.status === 'overdue' && (
                          <span className="ml-1 text-red-500">просрочена</span>
                        )}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Последние действия */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="text-sm font-medium text-gray-900 mb-4">Последние действия</h2>
          <ul className="space-y-4">
            {recentActivity.map(item => {
              const cfg     = ACTIVITY_CFG[item.type] ?? ACTIVITY_CFG.note
              const contact = contacts.find(c => c.id === item.contactId)
              return (
                <li key={item.id} className="flex items-start gap-2.5">
                  <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${cfg.dot}`} />
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500 mb-0.5">
                      <span className="font-medium text-gray-600">{cfg.label}</span>
                      {' · '}
                      <button
                        onClick={() => navigate('contacts', { contactId: contact?.id })}
                        className="hover:text-indigo-600"
                      >
                        {contact?.name}
                      </button>
                      {' · '}{formatDate(item.date)}
                    </p>
                    <p className="text-sm text-gray-700 leading-snug">{item.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

      </div>
    </div>
  )
}
