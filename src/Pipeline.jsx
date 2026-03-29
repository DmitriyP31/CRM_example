import { useState } from 'react'
import { contacts, deals as initialDeals, formatMoney } from './data'
import { DealStageBadge } from './App'

// ─── Конфигурация стадий воронки ─────────────────────────────────────────────
const STAGE_KEYS = ['new', 'negotiations', 'deal', 'closed']

const STAGE_CFG = {
  new:          { label: 'Новый лид',  dot: 'bg-blue-400'   },
  negotiations: { label: 'Переговоры', dot: 'bg-amber-400'  },
  deal:         { label: 'Сделка',     dot: 'bg-green-400'  },
  closed:       { label: 'Закрыто',    dot: 'bg-gray-300'   },
}

// Ползунок вероятности убран из формы — при создании сделки точное число неизвестно
const EMPTY_FORM = { title: '', contactId: '', amount: '' }

export default function Pipeline({ navigate }) {
  const [deals, setDeals]       = useState(initialDeals)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState(EMPTY_FORM)
  const [touched, setTouched]   = useState({})

  const formErrors = {
    title:  !form.title.trim()                  ? 'Укажите название сделки' : null,
    amount: !form.amount || Number(form.amount) <= 0 ? 'Укажите сумму'     : null,
  }
  const fieldError = (f) => touched[f] ? formErrors[f] : null

  // Переместить сделку на следующую стадию
  const moveNext = (dealId) => {
    setDeals(prev => prev.map(d => {
      if (d.id !== dealId) return d
      const idx  = STAGE_KEYS.indexOf(d.stage)
      const next = STAGE_KEYS[Math.min(idx + 1, STAGE_KEYS.length - 1)]
      return { ...d, stage: next }
    }))
  }

  // Переместить сделку на предыдущую стадию — на случай ошибки или отката
  const movePrev = (dealId) => {
    setDeals(prev => prev.map(d => {
      if (d.id !== dealId) return d
      const idx  = STAGE_KEYS.indexOf(d.stage)
      const prev_stage = STAGE_KEYS[Math.max(idx - 1, 0)]
      return { ...d, stage: prev_stage }
    }))
  }

  const addDeal = () => {
    setTouched({ title: true, amount: true })
    if (formErrors.title || formErrors.amount) return
    setDeals(prev => [
      ...prev,
      {
        id:          Date.now(),
        title:       form.title.trim(),
        contactId:   Number(form.contactId) || null,
        stage:       'new',
        amount:      Number(form.amount),
        probability: 40,
        responsible: 'Соколова М.',
        createdAt:   new Date().toISOString().slice(0, 10),
      },
    ])
    setTouched({})
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const totalActive = deals
    .filter(d => d.stage !== 'closed')
    .reduce((s, d) => s + d.amount, 0)

  return (
    <div className="px-6 py-6">

      {/* Шапка */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-base font-semibold text-gray-900">Воронка продаж</h1>
          <p className="text-xs text-gray-400 mt-0.5">В работе: {formatMoney(totalActive)}</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="px-3.5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors"
        >
          + Новая сделка
        </button>
      </div>

      {/* Форма добавления сделки — упрощена, без ползунка */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 max-w-lg">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Новая сделка</h3>
          <div className="space-y-2">
            <div>
              <input
                placeholder="Название сделки *"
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
              <div className="flex-1">
                <input
                  type="number"
                  placeholder="Сумма ₽ *"
                  value={form.amount}
                  onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                  onBlur={() => setTouched(p => ({ ...p, amount: true }))}
                  className={`w-full px-3 py-2 border rounded text-sm text-gray-700 focus:outline-none focus:ring-1 ${
                    fieldError('amount')
                      ? 'border-red-300 focus:ring-red-400'
                      : 'border-gray-200 focus:ring-indigo-400'
                  }`}
                />
                {fieldError('amount') && (
                  <p className="mt-0.5 text-xs text-red-500">{fieldError('amount')}</p>
                )}
              </div>
              <select
                value={form.contactId}
                onChange={e => setForm(p => ({ ...p, contactId: e.target.value }))}
                className="flex-1 px-3 py-2 border border-gray-200 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-400 bg-white"
              >
                <option value="">Клиент (опционально)</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={addDeal}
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

      {/* Kanban-доска */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STAGE_KEYS.map(stageKey => {
          const cfg        = STAGE_CFG[stageKey]
          const stageDeals = deals.filter(d => d.stage === stageKey)
          const stageSum   = stageDeals.reduce((s, d) => s + d.amount, 0)
          const isFirst    = stageKey === 'new'
          const isLast     = stageKey === 'closed'

          return (
            <div key={stageKey} className="w-64 flex-shrink-0">

              {/* Заголовок колонки */}
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                <span className="text-sm font-medium text-gray-700">{cfg.label}</span>
                <span className="ml-auto text-xs text-gray-400 tabular-nums">{stageDeals.length}</span>
              </div>
              <p className="text-xs text-gray-400 mb-3 pl-4 tabular-nums">{formatMoney(stageSum)}</p>

              {stageDeals.length === 0 && (
                <div className="py-8 border border-dashed border-gray-200 rounded-lg text-center">
                  <p className="text-xs text-gray-400">Пусто</p>
                </div>
              )}

              <div className="space-y-2">
                {stageDeals.map(deal => {
                  const contact = contacts.find(c => c.id === deal.contactId)
                  return (
                    <div
                      key={deal.id}
                      className="bg-white border border-gray-200 rounded-lg p-3 hover:border-gray-300 transition-colors"
                    >
                      {/* Название */}
                      <p className="text-sm font-medium text-gray-900 leading-snug mb-1">
                        {deal.title}
                      </p>

                      {/* Ссылка на клиента */}
                      {contact && (
                        <button
                          onClick={() => navigate('contacts', { contactId: contact.id })}
                          className="text-xs text-indigo-600 hover:text-indigo-700 mb-2 block"
                        >
                          {contact.company}
                        </button>
                      )}

                      {/* Сумма + вероятность */}
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="text-sm font-semibold text-gray-900 tabular-nums">
                          {formatMoney(deal.amount)}
                        </span>
                        <span className="text-xs text-gray-400">{deal.probability}%</span>
                      </div>

                      {/* Навигация по стадиям: ← Назад / Вперёд → */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                        {/* Кнопка «← Назад» скрыта для первой стадии */}
                        {!isFirst ? (
                          <button
                            onClick={() => movePrev(deal.id)}
                            className="text-xs text-gray-400 hover:text-gray-700"
                          >
                            ← Назад
                          </button>
                        ) : <span className="text-xs text-gray-400">{deal.responsible}</span>}

                        {/* Кнопка «Вперёд →» скрыта для последней стадии */}
                        {!isLast ? (
                          <button
                            onClick={() => moveNext(deal.id)}
                            className="text-xs text-indigo-600 hover:text-indigo-700"
                          >
                            Вперёд →
                          </button>
                        ) : (
                          <DealStageBadge stage={deal.stage} />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
