import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from './lib/supabase.js'
import { PARENT_SEEDS, SUB_SEEDS } from './data/seed.js'
import {
  fmt, mkey, todayStr, getWeeks, dayToWeekNum, dateToWeekNum,
  getIvanPayDates, toDateStr, MONTHS, GROUPS, GROUP_ICONS, GROUP_COLORS
} from './lib/utils.js'

// ── Design Tokens ─────────────────────────────────────────────
const C = {
  bg:'#05080f', panel:'#0b1120', card:'#0f1929', cardAlt:'#121f33',
  border:'#1a2d4a', ivan:'#f59e0b', ivanD:'rgba(245,158,11,0.12)',
  candice:'#a78bfa', candiceD:'rgba(167,139,250,0.12)',
  green:'#10b981', greenD:'rgba(16,185,129,0.1)',
  red:'#f43f5e', redD:'rgba(244,63,94,0.1)',
  amber:'#fbbf24', text:'#e2e8f0', sub:'#94a3b8', muted:'#4a6080',
  faint:'#0d1828',
}
const SERIF = "'DM Serif Display', Georgia, serif"
const SANS  = "'Plus Jakarta Sans', system-ui, sans-serif"

const ICONS = ['🏠','🛒','🚗','💡','❤️','🎬','👕','🏦','💳','🙏','📦','🍔','📱','🎓','💼','🐾','🎁','🎵','✈️','🔧','💊','☕','🎮','🌴','🏋️','📡','🛡️','🚙','💧','👤','🎸','👓','🏪','⛽','🧾','🤖','💬','📺','▶️','🏡','🚘','🌟','💻']

// ── Primitives ─────────────────────────────────────────────────
function Bar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  const over = max > 0 && value > max
  const col  = color || (over ? C.red : pct > 85 ? C.amber : C.green)
  return (
    <div style={{ background: C.faint, borderRadius: 99, height: 6, width: '100%', overflow: 'hidden' }}>
      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: col, transition: 'width .5s ease', boxShadow: `0 0 6px ${col}44` }} />
    </div>
  )
}

function Btn({ children, v = 'gold', sm, full, sx, ...p }) {
  const vs = {
    gold:   { background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#05080f', border: 'none' },
    purple: { background: 'linear-gradient(135deg,#a78bfa,#7c3aed)', color: '#fff',    border: 'none' },
    green:  { background: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff',    border: 'none' },
    ghost:  { background: 'transparent', color: C.sub,  border: `1px solid ${C.border}` },
    red:    { background: 'transparent', color: C.red,  border: `1px solid ${C.red}33`  },
    outline:{ background: 'transparent', color: C.ivan, border: `1px solid ${C.ivan}55` },
    blue:   { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff',    border: 'none' },
    danger: { background: 'linear-gradient(135deg,#f43f5e,#e11d48)', color: '#fff',    border: 'none' },
  }
  return (
    <button {...p} style={{
      ...vs[v], borderRadius: 10, fontFamily: SANS, fontWeight: 700,
      padding: sm ? '6px 13px' : '11px 22px', fontSize: sm ? 12 : 14,
      cursor: 'pointer', width: full ? '100%' : 'auto',
      transition: 'transform .12s, opacity .15s', letterSpacing: '0.02em', ...sx,
    }}
      onMouseEnter={e => { e.currentTarget.style.opacity = '.82'; e.currentTarget.style.transform = 'translateY(-1px)' }}
      onMouseLeave={e => { e.currentTarget.style.opacity = '1';   e.currentTarget.style.transform = 'none' }}
    >{children}</button>
  )
}

function Lbl({ c }) {
  return <label style={{ display: 'block', fontSize: 10, color: C.muted, marginBottom: 6, letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>{c}</label>
}

function Fld({ label, ...p }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <Lbl c={label} />}
      <input {...p} style={{ width: '100%', background: C.faint, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, padding: '11px 14px', fontSize: 14, boxSizing: 'border-box', outline: 'none', fontFamily: SANS, transition: 'border-color .2s', ...(p.style || {}) }}
        onFocus={e => e.target.style.borderColor = C.ivan}
        onBlur={e  => e.target.style.borderColor = C.border}
      />
    </div>
  )
}

function Sel({ label, children, ...p }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <Lbl c={label} />}
      <select {...p} style={{ width: '100%', background: C.faint, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, padding: '11px 14px', fontSize: 14, boxSizing: 'border-box', outline: 'none', fontFamily: SANS, appearance: 'none' }}>{children}</select>
    </div>
  )
}

function Toggle({ label, checked, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
      <Lbl c={label} />
      <button onClick={() => onChange(!checked)} style={{ width: 44, height: 24, borderRadius: 99, background: checked ? C.green : C.faint, border: `1px solid ${checked ? C.green : C.border}`, cursor: 'pointer', position: 'relative', transition: 'all .2s', flexShrink: 0 }}>
        <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: checked ? 22 : 2, transition: 'left .2s' }} />
      </button>
    </div>
  )
}

function Sheet({ title, onClose, w = 480, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.82)', backdropFilter: 'blur(6px)', zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 22, width: '100%', maxWidth: w, maxHeight: '90vh', overflowY: 'auto', padding: '28px 28px 24px', boxShadow: '0 50px 100px rgba(0,0,0,.8)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h3 style={{ margin: 0, fontSize: 20, fontFamily: SERIF, color: C.text, fontWeight: 400 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: C.muted, fontSize: 28, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Seed Modal ─────────────────────────────────────────────────
function SeedModal({ onSeed, onClose }) {
  const grand = SUB_SEEDS.reduce((s, c) => s + c.planned, 0)
  return (
    <Sheet title="📂 Load Your Budget Data" onClose={onClose} w={560}>
      <p style={{ color: C.sub, fontSize: 13, margin: '-8px 0 18px', lineHeight: 1.7 }}>
        Extracted from your <strong style={{ color: C.ivan }}>NewLife Budget PDF</strong> — {SUB_SEEDS.length} recurring expenses across 5 groups, with due dates pre-filled.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
        {GROUPS.map(g => {
          const items = SUB_SEEDS.filter(c => c.parent_ref === PARENT_SEEDS.find(p => p.group_name === g)?.ref || false)
          // fix: match by group_name
          const matchedItems = SUB_SEEDS.filter(s => {
            const par = PARENT_SEEDS.find(p => p.ref === s.parent_ref)
            return par?.group_name === g
          })
          const total = matchedItems.reduce((s, c) => s + c.planned, 0)
          const col = GROUP_COLORS[g]
          return (
            <div key={g} style={{ background: C.faint, border: `1px solid ${C.border}`, borderRadius: 12, padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: col }}>{GROUP_ICONS[g]} {g} <span style={{ color: C.muted, fontWeight: 400, fontSize: 12 }}>({matchedItems.length})</span></span>
                <span style={{ fontWeight: 800, fontSize: 14, color: col }}>{fmt(total)}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {matchedItems.map(i => <span key={i.name} style={{ fontSize: 11, color: C.muted, background: C.card, borderRadius: 6, padding: '2px 8px' }}>{i.icon} {i.name}{i.due_day ? ` · ${i.due_day}th` : ''}{i.is_weekly ? ' · weekly' : ''}</span>)}
              </div>
            </div>
          )
        })}
      </div>
      <div style={{ background: C.ivanD, border: `1px solid ${C.ivan}33`, borderRadius: 12, padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <span style={{ color: C.sub, fontSize: 13, fontWeight: 600 }}>Total monthly obligations</span>
        <span style={{ color: C.ivan, fontSize: 22, fontWeight: 900, fontFamily: SERIF }}>{fmt(grand)}</span>
      </div>
      <Btn v="gold" full onClick={onSeed}>Load {SUB_SEEDS.length} Categories →</Btn>
      <div style={{ textAlign: 'center', marginTop: 10 }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 13, fontFamily: SANS }}>Start from scratch instead</button>
      </div>
    </Sheet>
  )
}

// ── Income Modal ───────────────────────────────────────────────
function IncomeModal({ person, weekNum, payDate, onSave, onClose }) {
  const [name,   setName]   = useState(person === 'ivan' ? 'Corning Paycheck' : '')
  const [amount, setAmount] = useState('')
  const [date,   setDate]   = useState(payDate || todayStr())
  const isI = person === 'ivan'
  const hints = isI
    ? ['Corning Paycheck', 'Previlon Consulting', 'The 90s Beats', 'Other']
    : ['Paycheck', 'Part-time Work', 'Freelance', 'Other']
  return (
    <Sheet title={`Add Income — ${isI ? 'Ivan' : 'Candice'}`} onClose={onClose}>
      <Fld label="Income Source" placeholder="e.g. Corning Paycheck…" value={name} onChange={e => setName(e.target.value)} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '-8px 0 14px' }}>
        {hints.map(h => (
          <button key={h} onClick={() => setName(h)} style={{ fontSize: 11, background: C.faint, border: `1px solid ${C.border}`, color: C.sub, borderRadius: 20, padding: '4px 10px', cursor: 'pointer', fontFamily: SANS, transition: 'all .15s' }}
            onMouseEnter={e => { e.target.style.borderColor = isI ? C.ivan : C.candice; e.target.style.color = isI ? C.ivan : C.candice }}
            onMouseLeave={e => { e.target.style.borderColor = C.border; e.target.style.color = C.sub }}>{h}</button>
        ))}
      </div>
      <Fld label="Expected Amount ($)" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
      <Fld label="Pay Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
      <Btn v={isI ? 'gold' : 'purple'} full onClick={() => {
        if (!name.trim() || !amount) return
        onSave({ person, name: name.trim(), expected_amount: parseFloat(amount), pay_date: date, week_num: weekNum || dateToWeekNum(date) })
      }}>+ Add Income</Btn>
    </Sheet>
  )
}

// ── Confirm Income Modal ───────────────────────────────────────
function ConfirmModal({ income, onConfirm, onClose }) {
  const [amount, setAmount] = useState(income.expected_amount || '')
  return (
    <Sheet title="Confirm Paycheck" onClose={onClose}>
      <p style={{ color: C.sub, fontSize: 13, marginBottom: 18, lineHeight: 1.6 }}>
        Enter the actual amount that hit your account for <strong style={{ color: C.text }}>{income.name}</strong>. This replaces the estimate.
      </p>
      <Fld label="Actual Amount ($)" type="number" value={amount} onChange={e => setAmount(e.target.value)} />
      <Btn v="green" full onClick={() => { if (!amount) return; onConfirm(income.id, parseFloat(amount)) }}>✓ Confirm Amount</Btn>
    </Sheet>
  )
}

// ── Category / Sub-category Modal ──────────────────────────────
function CatModal({ cat, parents, isSubOnly, onSave, onClose }) {
  const [name,    setName]    = useState(cat?.name    || '')
  const [icon,    setIcon]    = useState(cat?.icon    || '📦')
  const [planned, setPlanned] = useState(cat?.planned || '')
  const [group,   setGroup]   = useState(cat?.group_name || 'Personal')
  const [parentId,setParentId]= useState(cat?.parent_id  || (parents[0]?.id || ''))
  const [dueDay,  setDueDay]  = useState(cat?.due_day || '')
  const [weekly,  setWeekly]  = useState(cat?.is_weekly || false)
  const [weekAmt, setWeekAmt] = useState(cat?.weekly_amount || '')
  const isSub = isSubOnly || !!cat?.parent_id

  return (
    <Sheet title={cat?.id ? 'Edit Category' : isSub ? 'Add Sub-Category' : 'Add Category'} onClose={onClose}>
      {isSub && parents.length > 0 && (
        <Sel label="Parent Category" value={parentId} onChange={e => setParentId(e.target.value)}>
          {parents.map(p => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
        </Sel>
      )}
      {!isSub && (
        <Sel label="Group" value={group} onChange={e => setGroup(e.target.value)}>
          {GROUPS.map(g => <option key={g} value={g}>{GROUP_ICONS[g]} {g}</option>)}
          <option value="Custom">📋 Custom</option>
        </Sel>
      )}
      <Fld label="Name" placeholder="e.g. Rent, Groceries, Car Payment…" value={name} onChange={e => setName(e.target.value)} />
      <div style={{ marginBottom: 14 }}>
        <Lbl c="Icon" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxHeight: 120, overflowY: 'auto' }}>
          {ICONS.map(ic => (
            <button key={ic} onClick={() => setIcon(ic)} style={{ background: ic === icon ? C.ivanD : C.faint, border: `2px solid ${ic === icon ? C.ivan : 'transparent'}`, borderRadius: 8, padding: '5px 7px', fontSize: 18, cursor: 'pointer', transition: 'all .15s' }}>{ic}</button>
          ))}
        </div>
      </div>
      {isSub && (
        <>
          <Fld label="Monthly Budget ($)" type="number" placeholder="0.00" value={planned} onChange={e => setPlanned(e.target.value)} />
          <Toggle label="Weekly Recurring (groceries, gas, etc.)" checked={weekly} onChange={setWeekly} />
          {weekly
            ? <Fld label="Budget Per Week ($)" type="number" placeholder="40.00" value={weekAmt} onChange={e => setWeekAmt(e.target.value)} />
            : <Fld label="Bill Due Date (day of month, e.g. 15)" type="number" placeholder="Leave blank if flexible" value={dueDay} onChange={e => setDueDay(e.target.value)} />
          }
        </>
      )}
      <Btn v="green" full onClick={() => {
        if (!name.trim()) return
        const payload = { name: name.trim(), icon }
        if (isSub) {
          payload.parent_id      = parentId || null
          payload.group_name     = parents.find(p => p.id === parentId)?.group_name || group
          payload.planned        = parseFloat(planned) || 0
          payload.is_weekly      = weekly
          payload.weekly_amount  = weekly ? (parseFloat(weekAmt) || 0) : 0
          payload.due_day        = !weekly && dueDay ? parseInt(dueDay) : null
        } else {
          payload.group_name = group
          payload.parent_id  = null
          payload.planned    = 0
        }
        onSave(payload)
      }}>
        {cat?.id ? 'Save Changes' : 'Create'}
      </Btn>
    </Sheet>
  )
}

// ── Transaction Modal ──────────────────────────────────────────
function TxModal({ catName, weekNum, onSave, onClose }) {
  const [desc,   setDesc]   = useState('')
  const [amount, setAmount] = useState('')
  const [date,   setDate]   = useState(todayStr())
  return (
    <Sheet title={`Log Expense — ${catName}`} onClose={onClose}>
      <Fld label="Description" placeholder="e.g. Walmart, Marathon, Netflix…" value={desc} onChange={e => setDesc(e.target.value)} />
      <Fld label="Amount ($)" type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
      <Fld label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
      <Btn v="gold" full onClick={() => {
        if (!amount) return
        const wk = weekNum || dateToWeekNum(date)
        onSave({ description: desc.trim(), amount: parseFloat(amount), date, week_num: wk })
      }}>Save Transaction</Btn>
    </Sheet>
  )
}

// ── Person Income Card ─────────────────────────────────────────
function PersonCard({ pkey, person, color, dim, total, onAdd, onRemove }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: '20px 22px', flex: 1, minWidth: 0, borderTop: `3px solid ${color}`, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, background: `radial-gradient(circle,${color}15,transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, position: 'relative' }}>
        <div>
          <div style={{ fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700, marginBottom: 4 }}>{person}'s Income</div>
          <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: SERIF }}>{fmt(total)}</div>
        </div>
        <Btn v={pkey === 'ivan' ? 'gold' : 'purple'} sm onClick={onAdd}>+ Add</Btn>
      </div>
      {!total && <div style={{ color: C.muted, fontSize: 12, fontStyle: 'italic', textAlign: 'center', padding: '8px 0 2px' }}>No income added yet</div>}
    </div>
  )
}

// ── Week Section ───────────────────────────────────────────────
function WeekSection({ week, income, subCategories, transactions, onAddTx, onConfirmIncome, onDeleteIncome, onDeleteTx }) {
  const [collapsed, setCollapsed] = useState(false)

  const weekIncome    = income.filter(i => i.week_num === week.num)
  const weekIncTotal  = weekIncome.reduce((s, i) => s + (i.confirmed_amount ?? i.expected_amount), 0)
  const weeklyItems   = subCategories.filter(c => c.is_weekly)
  const scheduledBills= subCategories.filter(c => !c.is_weekly && dayToWeekNum(c.due_day) === week.num)
  const weekTxs       = transactions.filter(t => t.week_num === week.num)
  const weekSpent     = weekTxs.reduce((s, t) => s + t.amount, 0)
  const weekPlanned   = scheduledBills.reduce((s, c) => s + c.planned, 0) + weeklyItems.reduce((s, c) => s + (c.weekly_amount || 0), 0)
  const weekNet       = weekIncTotal - weekPlanned
  const hasPay        = weekIncome.length > 0

  const borderColor = hasPay ? C.ivan : weekPlanned > 800 ? C.red : C.border

  return (
    <div style={{ border: `0.5px solid ${C.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 10, borderLeft: `3px solid ${borderColor}` }}>
      {/* Week header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', background: C.card, cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setCollapsed(c => !c)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>Week {week.num}</span>
          <span style={{ fontSize: 12, color: C.muted }}>{week.label}</span>
          {hasPay && weekIncome.map(i => (
            <span key={i.id} style={{ fontSize: 11, background: i.person === 'ivan' ? C.ivanD : C.candiceD, color: i.person === 'ivan' ? C.ivan : C.candice, border: `1px solid ${i.person === 'ivan' ? C.ivan : C.candice}44`, padding: '2px 9px', borderRadius: 20, fontWeight: 600 }}>
              {i.is_confirmed ? '✓' : '~'} {i.person === 'ivan' ? 'Ivan' : 'Candice'} {fmt(i.confirmed_amount ?? i.expected_amount)}
            </span>
          ))}
          {!hasPay && <span style={{ fontSize: 11, color: C.muted, background: C.faint, padding: '2px 8px', borderRadius: 20, border: `1px solid ${C.border}` }}>No paycheck</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 12, color: C.muted }}>{fmt(weekPlanned)} due</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: weekNet >= 0 ? C.green : C.red }}>{weekNet >= 0 ? '+' : '-'}{fmt(Math.abs(weekNet))}</span>
          <span style={{ color: C.muted, fontSize: 12 }}>{collapsed ? '›' : '▾'}</span>
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Income rows */}
          {weekIncome.map(inc => (
            <div key={inc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 16px', background: inc.person === 'ivan' ? C.ivanD : C.candiceD, borderTop: `1px solid ${C.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ fontSize: 15 }}>💰</span>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: inc.person === 'ivan' ? C.ivan : C.candice }}>{inc.name}</span>
                  {inc.pay_date && <span style={{ fontSize: 11, color: C.muted, marginLeft: 8 }}>{inc.pay_date}</span>}
                </div>
                {!inc.is_confirmed && <span style={{ fontSize: 10, color: C.muted, background: C.faint, padding: '1px 7px', borderRadius: 20, border: `1px solid ${C.border}` }}>estimated</span>}
                {inc.is_confirmed && <span style={{ fontSize: 10, color: C.green, background: C.greenD, padding: '1px 7px', borderRadius: 20, border: `1px solid ${C.green}44` }}>confirmed</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: inc.person === 'ivan' ? C.ivan : C.candice }}>+{fmt(inc.confirmed_amount ?? inc.expected_amount)}</span>
                {!inc.is_confirmed && <Btn v="outline" sm sx={{ padding: '3px 10px', fontSize: 11 }} onClick={() => onConfirmIncome(inc)}>confirm</Btn>}
                <button onClick={() => onDeleteIncome(inc.id)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 18, lineHeight: 1, transition: 'color .15s' }} onMouseEnter={e => e.target.style.color = C.red} onMouseLeave={e => e.target.style.color = C.muted}>×</button>
              </div>
            </div>
          ))}

          {/* Weekly recurring section */}
          {weeklyItems.length > 0 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 16px', background: C.greenD, borderTop: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 12 }}>🔄</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: C.green }}>Weekly recurring — every week</span>
              </div>
              {weeklyItems.map(cat => {
                const catTxs   = weekTxs.filter(t => t.category_id === cat.id)
                const catSpent = catTxs.reduce((s, t) => s + t.amount, 0)
                return (
                  <div key={cat.id} style={{ borderTop: `1px solid ${C.border}`, background: C.greenD }}>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '9px 16px' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: C.green, background: C.faint, borderRadius: 20, padding: '2px 8px', minWidth: 44, textAlign: 'center', marginRight: 12, flexShrink: 0 }}>weekly</span>
                      <span style={{ fontSize: 16, marginRight: 9, flexShrink: 0 }}>{cat.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.text, flex: 1 }}>{cat.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        {catSpent > 0 && <span style={{ fontSize: 12, color: C.red }}>-{fmt(catSpent)}</span>}
                        <span style={{ fontSize: 13, fontWeight: 700, color: C.green }}>~{fmt(cat.weekly_amount)}</span>
                        <Btn v="ghost" sm sx={{ padding: '3px 9px', fontSize: 11, borderColor: C.green + '55', color: C.green }} onClick={() => onAddTx(cat, week.num)}>+ log</Btn>
                      </div>
                    </div>
                    {catTxs.map(tx => (
                      <div key={tx.id} style={{ display: 'flex', alignItems: 'center', padding: '6px 16px 6px 76px', borderTop: `1px solid ${C.border}` }}>
                        <span style={{ fontSize: 12, flex: 1, color: C.sub }}>{tx.description || 'Transaction'} <span style={{ color: C.muted }}>· {tx.date}</span></span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: C.red, marginRight: 8 }}>-{fmt(tx.amount)}</span>
                        <button onClick={() => onDeleteTx(tx.id)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 15, lineHeight: 1, transition: 'color .15s' }} onMouseEnter={e => e.target.style.color = C.red} onMouseLeave={e => e.target.style.color = C.muted}>×</button>
                      </div>
                    ))}
                  </div>
                )
              })}
            </>
          )}

          {/* Scheduled bills section */}
          {scheduledBills.length > 0 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 16px', background: C.faint, borderTop: `1px solid ${C.border}` }}>
                <span style={{ fontSize: 12 }}>📅</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: C.muted }}>Bills due this week</span>
              </div>
              {scheduledBills.map(cat => {
                const catTxs   = weekTxs.filter(t => t.category_id === cat.id)
                const catSpent = catTxs.reduce((s, t) => s + t.amount, 0)
                const paid     = catSpent >= cat.planned
                return (
                  <div key={cat.id} style={{ borderTop: `1px solid ${C.border}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '9px 16px', opacity: paid ? 0.6 : 1 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: C.sub, background: C.faint, borderRadius: 20, padding: '2px 8px', minWidth: 44, textAlign: 'center', marginRight: 12, flexShrink: 0, textDecoration: paid ? 'line-through' : 'none' }}>
                        {cat.due_day ? `${cat.due_day}${['th','st','nd','rd'][Math.min(cat.due_day % 10,3) * (cat.due_day < 11 || cat.due_day > 13)] || 'th'}` : '—'}
                      </span>
                      <span style={{ fontSize: 16, marginRight: 9, flexShrink: 0 }}>{cat.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.text, flex: 1, textDecoration: paid ? 'line-through' : 'none' }}>{cat.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        {paid && <span style={{ fontSize: 11, color: C.green, background: C.greenD, padding: '1px 7px', borderRadius: 20 }}>paid</span>}
                        {catSpent > 0 && !paid && <span style={{ fontSize: 12, color: C.red }}>-{fmt(catSpent)}</span>}
                        <span style={{ fontSize: 13, fontWeight: 700, color: paid ? C.green : C.red }}>-{fmt(cat.planned)}</span>
                        {!paid && <Btn v="ghost" sm sx={{ padding: '3px 9px', fontSize: 11 }} onClick={() => onAddTx(cat, week.num)}>+ log</Btn>}
                      </div>
                    </div>
                    {catTxs.map(tx => (
                      <div key={tx.id} style={{ display: 'flex', alignItems: 'center', padding: '6px 16px 6px 76px', borderTop: `1px solid ${C.border}`, background: C.faint }}>
                        <span style={{ fontSize: 12, flex: 1, color: C.sub }}>{tx.description || 'Payment'} <span style={{ color: C.muted }}>· {tx.date}</span></span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: C.red, marginRight: 8 }}>-{fmt(tx.amount)}</span>
                        <button onClick={() => onDeleteTx(tx.id)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 15, lineHeight: 1, transition: 'color .15s' }} onMouseEnter={e => e.target.style.color = C.red} onMouseLeave={e => e.target.style.color = C.muted}>×</button>
                      </div>
                    ))}
                  </div>
                )
              })}
            </>
          )}

          {scheduledBills.length === 0 && weeklyItems.length === 0 && (
            <div style={{ padding: '20px 16px', textAlign: 'center', borderTop: `1px solid ${C.border}`, color: C.muted, fontSize: 13, fontStyle: 'italic' }}>
              No bills due this week
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Category Card (Categories tab) ────────────────────────────
function CatCard({ parent, subs, transactions, onEditCat, onDeleteCat, onAddSub, onEditSub, onDeleteSub, onAddTx, onDeleteTx }) {
  const [open, setOpen] = useState(false)
  const col = GROUP_COLORS[parent.group_name] || C.muted
  const totalPlanned = subs.reduce((s, c) => s + c.planned, 0)
  const totalSpent   = subs.reduce((s, c) => s + transactions.filter(t => t.category_id === c.id).reduce((a, t) => a + t.amount, 0), 0)
  const totalLeft    = totalPlanned - totalSpent

  return (
    <div style={{ border: `1px solid ${C.border}`, borderRadius: 16, overflow: 'hidden', marginBottom: 8 }}>
      {/* Parent header */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '14px 18px', background: C.card, cursor: 'pointer', userSelect: 'none', borderLeft: `3px solid ${col}` }}
        onClick={() => setOpen(o => !o)}>
        <span style={{ fontSize: 20, marginRight: 12 }}>{parent.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: C.text }}>{parent.name}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{subs.length} sub-categories · {fmt(totalPlanned)} budgeted</div>
        </div>
        <div style={{ textAlign: 'right', marginRight: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: totalLeft >= 0 ? C.green : C.red }}>{totalLeft >= 0 ? '' : '-'}{fmt(Math.abs(totalLeft))}</div>
          <div style={{ fontSize: 10, color: C.muted }}>{totalLeft >= 0 ? 'remaining' : 'over'}</div>
        </div>
        <span style={{ color: C.muted, fontSize: 12 }}>{open ? '▾' : '›'}</span>
      </div>

      {open && (
        <div style={{ background: C.faint, borderTop: `1px solid ${C.border}` }}>
          {subs.length === 0 && (
            <div style={{ padding: '16px', color: C.muted, fontSize: 13, fontStyle: 'italic', textAlign: 'center' }}>No sub-categories yet</div>
          )}
          {subs.map(sub => {
            const subTxs   = transactions.filter(t => t.category_id === sub.id)
            const subSpent = subTxs.reduce((s, t) => s + t.amount, 0)
            const subLeft  = sub.planned - subSpent
            const pct      = sub.planned > 0 ? (subSpent / sub.planned) * 100 : 0
            return (
              <div key={sub.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', padding: '10px 18px 10px 30px' }}>
                  <div style={{ width: 2, height: 28, background: col + '66', borderRadius: 99, marginRight: 12, flexShrink: 0 }} />
                  <span style={{ fontSize: 17, marginRight: 9, flexShrink: 0 }}>{sub.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{sub.name}</span>
                      {sub.is_weekly && <span style={{ fontSize: 10, color: C.green, background: C.greenD, padding: '1px 7px', borderRadius: 20, fontWeight: 600 }}>weekly ~{fmt(sub.weekly_amount)}/wk</span>}
                      {sub.due_day && !sub.is_weekly && <span style={{ fontSize: 10, color: C.muted, background: C.card, padding: '1px 7px', borderRadius: 20, border: `1px solid ${C.border}` }}>due {sub.due_day}th</span>}
                    </div>
                    <Bar value={subSpent} max={sub.planned} />
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>{fmt(subSpent)} of {fmt(sub.planned)}</div>
                  </div>
                  <div style={{ textAlign: 'right', marginLeft: 12, flexShrink: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: subLeft >= 0 ? C.green : C.red }}>{subLeft >= 0 ? '' : '-'}{fmt(Math.abs(subLeft))}</div>
                    <div style={{ display: 'flex', gap: 5, marginTop: 5 }}>
                      <Btn v="gold" sm sx={{ padding: '3px 9px', fontSize: 10 }} onClick={() => onAddTx(sub)}>+ log</Btn>
                      <Btn v="ghost" sm sx={{ padding: '3px 8px', fontSize: 10 }} onClick={() => onEditSub(sub)}>edit</Btn>
                      <Btn v="red" sm sx={{ padding: '3px 8px', fontSize: 10 }} onClick={() => { if (window.confirm(`Delete "${sub.name}"?`)) onDeleteSub(sub.id) }}>×</Btn>
                    </div>
                  </div>
                </div>
                {subTxs.length > 0 && subTxs.slice(-3).map(tx => (
                  <div key={tx.id} style={{ display: 'flex', alignItems: 'center', padding: '5px 18px 5px 62px', background: C.card, borderTop: `1px solid ${C.border}` }}>
                    <span style={{ fontSize: 12, flex: 1, color: C.sub }}>{tx.description || 'Transaction'} <span style={{ color: C.muted }}>· {tx.date}</span></span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.red, marginRight: 8 }}>-{fmt(tx.amount)}</span>
                    <button onClick={() => onDeleteTx(tx.id)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 14, lineHeight: 1, transition: 'color .15s' }} onMouseEnter={e => e.target.style.color = C.red} onMouseLeave={e => e.target.style.color = C.muted}>×</button>
                  </div>
                ))}
              </div>
            )
          })}
          {/* Add sub + actions */}
          <div style={{ display: 'flex', gap: 8, padding: '10px 18px' }}>
            <Btn v="outline" sm onClick={() => onAddSub(parent)}>+ Sub-category</Btn>
            <Btn v="ghost" sm onClick={() => onEditCat(parent)}>Edit</Btn>
            <Btn v="red" sm onClick={() => { if (window.confirm(`Delete "${parent.name}" and all its sub-categories?`)) onDeleteCat(parent.id) }}>Delete</Btn>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Summary View ───────────────────────────────────────────────
function SummaryView({ ivanInc, candiceInc, subCategories, transactions, year, month }) {
  const hh = ivanInc + candiceInc
  const tB = subCategories.reduce((s, c) => s + c.planned, 0)
  const tS = transactions.reduce((s, t) => s + t.amount, 0)
  const weeks = getWeeks(year, month)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Income */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: '22px 24px' }}>
        <h3 style={{ margin: '0 0 18px', fontFamily: SERIF, fontWeight: 400, fontSize: 18, color: C.text }}>Income — {MONTHS[month]} {year}</h3>
        {[{ l: 'Ivan', v: ivanInc, c: C.ivan }, { l: 'Candice', v: candiceInc, c: C.candice }, { l: 'Household Total', v: hh, c: '#fff', bold: true }].map(r => (
          <div key={r.l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: r.bold ? 12 : 0, borderTop: r.bold ? `1px solid ${C.border}` : 'none', marginBottom: r.bold ? 0 : 10 }}>
            <span style={{ fontSize: 14, color: r.bold ? C.text : C.sub, fontWeight: r.bold ? 700 : 500 }}>{r.l}</span>
            <span style={{ fontSize: 16, fontWeight: r.bold ? 900 : 700, color: r.c }}>{fmt(r.v)}</span>
          </div>
        ))}
      </div>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12 }}>
        {[{ l: 'Budgeted', v: tB, c: C.ivan }, { l: 'Spent', v: tS, c: C.red }, { l: 'Remaining', v: tB - tS, c: (tB - tS) >= 0 ? C.green : C.red }].map(s => (
          <div key={s.l} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 16, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700, marginBottom: 8 }}>{s.l}</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: s.c }}>{fmt(s.v)}</div>
          </div>
        ))}
      </div>
      {/* Weekly running balance */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: '22px 24px' }}>
        <h3 style={{ margin: '0 0 16px', fontFamily: SERIF, fontWeight: 400, fontSize: 18, color: C.text }}>Weekly cash flow</h3>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks.length},minmax(0,1fr))`, gap: 8 }}>
          {weeks.map(w => {
            const wTxs = transactions.filter(t => t.week_num === w.num)
            const wSpent = wTxs.reduce((s, t) => s + t.amount, 0)
            const wPlanned = subCategories.filter(c => !c.is_weekly && dayToWeekNum(c.due_day) === w.num).reduce((s, c) => s + c.planned, 0)
              + subCategories.filter(c => c.is_weekly).reduce((s, c) => s + (c.weekly_amount || 0), 0)
            const net = wPlanned > 0 ? ((wPlanned - wSpent) / wPlanned) * 100 : 0
            return (
              <div key={w.num} style={{ background: C.faint, borderRadius: 12, padding: '12px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: C.muted, fontWeight: 700, marginBottom: 6 }}>Wk {w.num}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: wSpent <= wPlanned ? C.green : C.red }}>{fmt(wSpent)}</div>
                <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>of {fmt(wPlanned)}</div>
                <div style={{ marginTop: 6 }}><Bar value={wSpent} max={wPlanned} /></div>
              </div>
            )
          })}
        </div>
      </div>
      {/* Group breakdown */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: '22px 24px' }}>
        <h3 style={{ margin: '0 0 16px', fontFamily: SERIF, fontWeight: 400, fontSize: 18, color: C.text }}>By group</h3>
        {GROUPS.map(g => {
          const gsubs  = subCategories.filter(s => s.group_name === g)
          if (!gsubs.length) return null
          const gP = gsubs.reduce((s, c) => s + c.planned, 0)
          const gS = gsubs.reduce((s, c) => s + transactions.filter(t => t.category_id === c.id).reduce((a, t) => a + t.amount, 0), 0)
          const col = GROUP_COLORS[g]
          return (
            <div key={g} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: col }}>{GROUP_ICONS[g]} {g}</span>
                <div style={{ display: 'flex', gap: 14, fontSize: 13 }}>
                  <span style={{ color: C.red }}>{fmt(gS)}</span>
                  <span style={{ color: col, fontWeight: 700 }}>{fmt(gP)}</span>
                  <span style={{ color: (gP - gS) >= 0 ? C.green : C.red, fontWeight: 700 }}>{fmt(gP - gS)}</span>
                </div>
              </div>
              <Bar value={gS} max={gP} color={col} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main App ───────────────────────────────────────────────────
export default function App() {
  const now = new Date()
  const [year,  setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [tab,   setTab]   = useState('weekly')

  const [categories,   setCategories]   = useState([])
  const [income,       setIncome]       = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading,      setLoading]      = useState(true)
  const [modal,        setModal]        = useState(null)
  const [showSeed,     setShowSeed]     = useState(false)
  const [error,        setError]        = useState(null)

  const key = mkey(year, month)

  // ── Data loading ──
  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [{ data: cats }, { data: inc }, { data: txs }] = await Promise.all([
        supabase.from('categories').select('*').order('display_order'),
        supabase.from('income').select('*').eq('month_key', key).order('pay_date'),
        supabase.from('transactions').select('*').eq('month_key', key).order('date'),
      ])
      setCategories(cats || [])
      setIncome(inc || [])
      setTransactions(txs || [])
    } catch (e) { setError(e.message) }
    setLoading(false)
  }, [key])

  useEffect(() => { loadAll() }, [loadAll])

  // ── Real-time sync ──
  useEffect(() => {
    const ch = supabase.channel(`budget_${key}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, loadAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'income',       filter: `month_key=eq.${key}` }, loadAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions', filter: `month_key=eq.${key}` }, loadAll)
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [key, loadAll])

  // ── Derived data ──
  const parents = useMemo(() => categories.filter(c => !c.parent_id), [categories])
  const subs    = useMemo(() => categories.filter(c =>  c.parent_id), [categories])
  const ivanIncome    = income.filter(i => i.person === 'ivan').reduce((s, i) => s + (i.confirmed_amount ?? i.expected_amount), 0)
  const candiceIncome = income.filter(i => i.person === 'candice').reduce((s, i) => s + (i.confirmed_amount ?? i.expected_amount), 0)
  const household     = ivanIncome + candiceIncome
  const totalBudgeted = subs.reduce((s, c) => s + c.planned, 0)
  const totalSpent    = transactions.reduce((s, t) => s + t.amount, 0)
  const leftToAssign  = household - totalBudgeted
  const zeroed        = Math.abs(leftToAssign) < 0.01
  const weeks         = getWeeks(year, month)

  // ── Month nav ──
  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11) } else setMonth(m => m - 1) }
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0) }  else setMonth(m => m + 1) }

  // ── Seed ──
  const seedDatabase = async () => {
    const parentMap = {}
    for (const p of PARENT_SEEDS) {
      const { data } = await supabase.from('categories').insert({ name: p.name, icon: p.icon, group_name: p.group_name, parent_id: null, planned: 0, display_order: GROUPS.indexOf(p.group_name) }).select().single()
      if (data) parentMap[p.ref] = data.id
    }
    for (const s of SUB_SEEDS) {
      const pid = parentMap[s.parent_ref]
      if (!pid) continue
      const par = PARENT_SEEDS.find(p => p.ref === s.parent_ref)
      await supabase.from('categories').insert({ name: s.name, icon: s.icon, group_name: par?.group_name || 'Personal', parent_id: pid, planned: s.planned, due_day: s.due_day || null, is_weekly: s.is_weekly, weekly_amount: s.weekly_amount })
    }
    setShowSeed(false)
    loadAll()
  }

  // ── Income ops ──
  const addIncome = async (data) => {
    await supabase.from('income').insert({ ...data, month_key: key, is_confirmed: false })
    loadAll(); setModal(null)
  }
  const confirmIncome = async (id, amount) => {
    await supabase.from('income').update({ confirmed_amount: amount, is_confirmed: true }).eq('id', id)
    loadAll(); setModal(null)
  }
  const deleteIncome = async (id) => {
    await supabase.from('income').delete().eq('id', id); loadAll()
  }

  // ── Category ops ──
  const saveCategory = async (data) => {
    if (modal?.cat?.id) await supabase.from('categories').update(data).eq('id', modal.cat.id)
    else await supabase.from('categories').insert(data)
    loadAll(); setModal(null)
  }
  const deleteCategory = async (id) => {
    await supabase.from('categories').delete().eq('id', id); loadAll()
  }

  // ── Transaction ops ──
  const addTransaction = async (catId, data) => {
    await supabase.from('transactions').insert({ ...data, category_id: catId, month_key: key })
    loadAll(); setModal(null)
  }
  const deleteTransaction = async (id) => {
    await supabase.from('transactions').delete().eq('id', id); loadAll()
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: C.bg, flexDirection: 'column', gap: 14 }}>
      <div style={{ width: 36, height: 36, border: `3px solid ${C.border}`, borderTopColor: C.ivan, borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ color: C.muted, fontSize: 13 }}>Loading your budget…</div>
    </div>
  )

  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: C.bg, flexDirection: 'column', gap: 14, padding: 24 }}>
      <div style={{ fontSize: 32 }}>⚠️</div>
      <div style={{ color: C.red, fontSize: 15, fontWeight: 700 }}>Connection Error</div>
      <div style={{ color: C.muted, fontSize: 13, textAlign: 'center', maxWidth: 400 }}>Check your Supabase env vars in .env — VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set.</div>
      <div style={{ color: C.muted, fontSize: 12, fontFamily: 'monospace', background: C.card, padding: 12, borderRadius: 8, border: `1px solid ${C.border}` }}>{error}</div>
      <Btn v="outline" onClick={loadAll}>Retry</Btn>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: SANS, color: C.text }}>

      {/* HEADER */}
      <div style={{ background: `linear-gradient(180deg,${C.panel},${C.bg})`, borderBottom: `1px solid ${C.border}`, padding: '18px 20px 0', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(12px)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 10, color: C.muted, letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>Household Budget</div>
              <h1 style={{ margin: 0, fontSize: 24, fontFamily: SERIF, fontWeight: 400, lineHeight: 1.1 }}>
                <span style={{ background: `linear-gradient(135deg,${C.ivan},${C.amber})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Ivan</span>
                <span style={{ color: C.muted }}> & </span>
                <span style={{ background: `linear-gradient(135deg,${C.candice},#c4b5fd)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Candice</span>
              </h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button onClick={prevMonth} style={{ background: C.card, border: `1px solid ${C.border}`, color: C.sub, borderRadius: 9, padding: '7px 12px', cursor: 'pointer', fontSize: 15, fontFamily: SANS }}>‹</button>
              <div style={{ textAlign: 'center', minWidth: 100 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{MONTHS[month]}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{year}</div>
              </div>
              <button onClick={nextMonth} style={{ background: C.card, border: `1px solid ${C.border}`, color: C.sub, borderRadius: 9, padding: '7px 12px', cursor: 'pointer', fontSize: 15, fontFamily: SANS }}>›</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${C.border}` }}>
            {[['weekly', '📅 Weekly'], ['categories', '🗂 Categories'], ['summary', '📊 Summary']].map(([t, l]) => (
              <button key={t} onClick={() => setTab(t)} style={{ background: 'none', border: 'none', borderBottom: `2px solid ${tab === t ? C.ivan : 'transparent'}`, color: tab === t ? C.ivan : C.muted, fontWeight: 700, fontSize: 12, cursor: 'pointer', padding: '9px 16px', fontFamily: SANS, transition: 'all .15s', marginBottom: -1 }}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      {/* BODY */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '20px 16px 100px' }}>

        {/* Income cards — always visible */}
        <div style={{ display: 'flex', gap: 14, marginBottom: 16, flexWrap: 'wrap' }}>
          <PersonCard pkey="ivan" person="Ivan" color={C.ivan} dim={C.ivanD} total={ivanIncome} onAdd={() => setModal({ type: 'income', person: 'ivan' })} />
          <PersonCard pkey="candice" person="Candice" color={C.candice} dim={C.candiceD} total={candiceIncome} onAdd={() => setModal({ type: 'income', person: 'candice' })} />
        </div>

        {/* Household summary band */}
        <div style={{ background: `linear-gradient(135deg,${C.cardAlt},${C.card})`, border: `1px solid ${C.border}`, borderRadius: 18, padding: '18px 22px', marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700, marginBottom: 4 }}>Combined Monthly Income</div>
              <div style={{ fontSize: 32, fontWeight: 800, fontFamily: SERIF, color: '#fff', letterSpacing: '-0.02em' }}>{fmt(household)}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[{ l: 'Ivan', v: ivanIncome, c: C.ivan, d: C.ivanD }, { l: 'Candice', v: candiceIncome, c: C.candice, d: C.candiceD }].map(r => (
                <div key={r.l} style={{ background: r.d, border: `1px solid ${r.c}33`, borderRadius: 10, padding: '7px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>{r.l}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: r.c }}>{fmt(r.v)}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Zero-based meter */}
          <div style={{ background: zeroed ? C.greenD : leftToAssign > 0 ? C.ivanD : C.redD, border: `1px solid ${(zeroed ? C.green : leftToAssign > 0 ? C.ivan : C.red)}44`, borderRadius: 12, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: zeroed ? C.green : leftToAssign > 0 ? C.ivan : C.red, marginBottom: 2 }}>
                {zeroed ? '✅ Every dollar assigned!' : leftToAssign > 0 ? '💡 Left to assign to categories' : '⚠️ Over-budgeted — reduce some categories'}
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>{fmt(totalBudgeted)} budgeted · {fmt(totalSpent)} spent this month</div>
            </div>
            <div style={{ fontFamily: SERIF, fontSize: 28, fontWeight: 900, color: zeroed ? C.green : leftToAssign > 0 ? C.ivan : C.red }}>
              {leftToAssign < 0 ? '−' : ''}{fmt(Math.abs(leftToAssign))}
            </div>
          </div>
        </div>

        {/* ── WEEKLY TAB ── */}
        {tab === 'weekly' && (
          <>
            {subs.length === 0 && (
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: '40px 28px', textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: 38, marginBottom: 12 }}>📋</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: C.sub, marginBottom: 8 }}>No budget categories yet</div>
                <div style={{ fontSize: 13, color: C.muted, marginBottom: 22, lineHeight: 1.7 }}>Load your pre-built budget from the PDF or add categories manually.</div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Btn v="gold" onClick={() => setShowSeed(true)}>📂 Load My Budget Data</Btn>
                  <Btn v="ghost" onClick={() => setModal({ type: 'cat', isSub: false })}>+ Add Manually</Btn>
                </div>
              </div>
            )}
            {weeks.map(week => (
              <WeekSection key={week.num} week={week}
                income={income}
                subCategories={subs}
                transactions={transactions}
                onAddTx={(cat, wk) => setModal({ type: 'tx', cat, weekNum: wk })}
                onConfirmIncome={inc => setModal({ type: 'confirm', income: inc })}
                onDeleteIncome={deleteIncome}
                onDeleteTx={deleteTransaction}
              />
            ))}
            {subs.length > 0 && (
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
                <Btn v="outline" sm onClick={() => setModal({ type: 'income', person: 'ivan' })}>+ Ivan Income</Btn>
                <Btn v="purple" sm onClick={() => setModal({ type: 'income', person: 'candice' })}>+ Candice Income</Btn>
              </div>
            )}
          </>
        )}

        {/* ── CATEGORIES TAB ── */}
        {tab === 'categories' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontFamily: SERIF, fontWeight: 400, color: C.text }}>
                Budget Categories
                {subs.length > 0 && <span style={{ fontSize: 12, color: C.muted, marginLeft: 8, fontFamily: SANS }}>{subs.length} items</span>}
              </h2>
              <div style={{ display: 'flex', gap: 8 }}>
                {subs.length === 0 && <Btn v="blue" sm onClick={() => setShowSeed(true)}>📂 Load My Budget</Btn>}
                <Btn v="ghost" sm onClick={() => setModal({ type: 'cat', isSub: false })}>+ Group</Btn>
                <Btn v="outline" sm onClick={() => setModal({ type: 'cat', isSub: true })}>+ Sub-category</Btn>
              </div>
            </div>
            {parents.length === 0
              ? (
                <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: '40px 24px', textAlign: 'center' }}>
                  <div style={{ fontSize: 38, marginBottom: 12 }}>🗂</div>
                  <div style={{ fontSize: 15, color: C.muted, marginBottom: 20 }}>No categories yet</div>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Btn v="gold" onClick={() => setShowSeed(true)}>📂 Load My Budget Data</Btn>
                    <Btn v="ghost" onClick={() => setModal({ type: 'cat', isSub: false })}>+ Add Manually</Btn>
                  </div>
                </div>
              )
              : parents.map(par => (
                <CatCard key={par.id} parent={par}
                  subs={subs.filter(s => s.parent_id === par.id)}
                  transactions={transactions}
                  onEditCat={c => setModal({ type: 'cat', cat: c, isSub: false })}
                  onDeleteCat={deleteCategory}
                  onAddSub={p => setModal({ type: 'cat', isSub: true, defaultParent: p.id })}
                  onEditSub={c => setModal({ type: 'cat', cat: c, isSub: true })}
                  onDeleteSub={deleteCategory}
                  onAddTx={c => setModal({ type: 'tx', cat: c })}
                  onDeleteTx={deleteTransaction}
                />
              ))
            }
          </>
        )}

        {/* ── SUMMARY TAB ── */}
        {tab === 'summary' && (
          <SummaryView
            ivanInc={ivanIncome} candiceInc={candiceIncome}
            subCategories={subs} transactions={transactions}
            year={year} month={month}
          />
        )}
      </div>

      {/* MODALS */}
      {showSeed && <SeedModal onSeed={seedDatabase} onClose={() => setShowSeed(false)} />}

      {modal?.type === 'income' && (
        <IncomeModal person={modal.person} weekNum={modal.weekNum} payDate={modal.payDate}
          onSave={addIncome} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'confirm' && (
        <ConfirmModal income={modal.income}
          onConfirm={confirmIncome} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'cat' && (
        <CatModal cat={modal.cat} parents={parents}
          isSubOnly={modal.isSub}
          onSave={saveCategory} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'tx' && (
        <TxModal catName={modal.cat.name} weekNum={modal.weekNum}
          onSave={data => addTransaction(modal.cat.id, data)} onClose={() => setModal(null)} />
      )}
    </div>
  )
}
