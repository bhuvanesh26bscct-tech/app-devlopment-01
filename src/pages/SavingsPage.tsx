import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownWideNarrow, CalendarDays, Plus, Search, Wallet, X } from 'lucide-react'
import { useWorkspace } from '../data/WorkspaceContext'
import type { Saving } from '../data/demo'
import { money, prettyDate, today } from '../utils/finance'

export function SavingsPage() {
  const { members, savings, setSavings } = useWorkspace()
  const [dialog, setDialog] = useState(false)
  const [search, setSearch] = useState('')
  const [frequency, setFrequency] = useState('All frequencies')
  const [memberId, setMemberId] = useState(members[0]?.id ?? '')
  const [amount, setAmount] = useState('')
  const [period, setPeriod] = useState<Saving['frequency']>('Monthly')
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [notice, setNotice] = useState('')
  const filtered = useMemo(() => savings.filter((item) => {
    const member = members.find((entry) => entry.id === item.memberId)
    return (!search || member?.name.toLowerCase().includes(search.toLowerCase())) && (frequency === 'All frequencies' || item.frequency === frequency)
  }).sort((a, b) => b.date.localeCompare(a.date)), [savings, members, search, frequency])
  const total = savings.reduce((sum, item) => sum + item.amount, 0)
  const memberTotals = members.map((member) => ({ member, total: savings.filter((item) => item.memberId === member.id).reduce((sum, item) => sum + item.amount, 0) })).sort((a, b) => b.total - a.total)
  function record(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount)
    if (!memberId || !Number.isFinite(value) || value <= 0) return
    const entry: Saving = { id: `SV-${Date.now().toString().slice(-5)}`, memberId, amount: value, frequency: period, date, note: note.trim() || `${period} savings contribution` }
    setSavings((all) => [entry, ...all])
    setNotice(`${money(value)} ${period.toLowerCase()} contribution recorded.`)
    setAmount('')
    setNote('')
    setDialog(false)
  }
  return <div className="module-page"><div className="page-title-row"><div><p className="greeting">BUILDING BETTER HABITS</p><h1>Savings</h1><p className="welcome-subtitle">A clear record of every member’s contributions.</p></div><button className="button button-primary" onClick={() => setDialog(true)}><Plus size={17} /> Record savings</button></div>
    <section className="savings-summary"><article className="panel savings-total-card"><span className="metric-icon metric-mint"><Wallet size={19} /></span><span className="summary-caption">TOTAL GROUP SAVINGS</span><strong>{money(total)}</strong><small>Across {members.length} group members</small></article><article className="panel savings-period-card"><span className="metric-icon metric-blue"><CalendarDays size={19} /></span><span className="summary-caption">CONTRIBUTION SCHEDULES</span><div className="frequency-pills"><span>Daily <b>{savings.filter((s) => s.frequency === 'Daily').length}</b></span><span>Weekly <b>{savings.filter((s) => s.frequency === 'Weekly').length}</b></span><span>Monthly <b>{savings.filter((s) => s.frequency === 'Monthly').length}</b></span></div><small>Contributions grouped by schedule</small></article></section>
    {notice && <div className="inline-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
    <div className="savings-columns"><section className="panel members-table-panel"><div className="member-toolbar"><div><h2>Savings history <span className="table-count">{filtered.length}</span></h2><p>Recorded contributions and payment dates.</p></div><div className="member-tools"><label className="search-field"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search member" aria-label="Search savings by member" /></label><label className="filter-field"><ArrowDownWideNarrow size={15} /><select value={frequency} onChange={(e) => setFrequency(e.target.value)} aria-label="Filter by frequency"><option>All frequencies</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label></div></div><div className="members-table-wrap"><table className="members-table"><thead><tr><th>MEMBER</th><th>SCHEDULE</th><th>PAYMENT DATE</th><th>NOTE</th><th>AMOUNT</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><strong>{members.find((m) => m.id === item.memberId)?.name ?? 'Unknown member'}</strong></td><td><span className="frequency-tag">{item.frequency}</span></td><td>{prettyDate(item.date)}</td><td>{item.note}</td><td className="amount-positive">+ {money(item.amount)}</td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><Wallet size={27} /><strong>No savings found</strong><span>Record a contribution or change your filters.</span></div>}</div><div className="table-footer"><span>{filtered.length} contribution records</span><span>Total recorded <strong>{money(filtered.reduce((sum, item) => sum + item.amount, 0))}</strong></span></div></section>
      <section className="panel individual-savings"><div className="panel-heading"><div><p className="panel-kicker">MEMBER BREAKDOWN</p><h2>Individual savings</h2></div></div><div className="individual-list">{memberTotals.map(({ member, total: memberTotal }) => <div className="individual-row" key={member.id}><span className="avatar avatar-member">{member.initials}</span><div><strong>{member.name}</strong><small>{savings.filter((item) => item.memberId === member.id).length} contributions</small></div><strong>{money(memberTotal)}</strong></div>)}</div></section></div>
    <p className="demo-caption">Savings records are session-only sample data. Connect your group API to safely persist real contributions.</p>
    {dialog && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(false) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="saving-dialog-title"><div className="modal-heading"><div><span className="modal-eyebrow">GROUP CONTRIBUTION</span><h2 id="saving-dialog-title">Record savings</h2></div><button className="icon-button" onClick={() => setDialog(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={record}><label className="form-field">Member<select required value={memberId} onChange={(e) => setMemberId(e.target.value)}>{members.map((m) => <option value={m.id} key={m.id}>{m.name}</option>)}</select></label><div className="form-grid"><label className="form-field">Amount (₹)<input type="number" min="1" step="1" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="2000" /></label><label className="form-field">Frequency<select value={period} onChange={(e) => setPeriod(e.target.value as Saving['frequency'])}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></label></div><label className="form-field">Payment date<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label><label className="form-field">Note <span className="optional">(optional)</span><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. December contribution" /></label><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(false)}>Cancel</button><button type="submit" className="button button-primary">Save contribution</button></div></form></section></div>}
  </div>
}
