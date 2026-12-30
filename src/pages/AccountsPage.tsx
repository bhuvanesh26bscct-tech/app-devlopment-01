import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownLeft, ArrowUpRight, Download, Eye, Plus, Search, Wallet, X } from 'lucide-react'
import { useWorkspace } from '../data/WorkspaceContext'
import type { AccountEntry } from '../data/demo'
import { money, prettyDate, today } from '../utils/finance'

const categories = ['Member savings', 'Loan repayment', 'Interest', 'Operations', 'Meeting', 'Supplies', 'Other']
export function AccountsPage() {
  const { accounts, setAccounts, savings, repayments, loans } = useWorkspace()
  const [dialog, setDialog] = useState(false)
  const [type, setType] = useState<AccountEntry['type']>('Expense')
  const [category, setCategory] = useState('Operations')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [description, setDescription] = useState('')
  const [method, setMethod] = useState('UPI')
  const [filter, setFilter] = useState('All transactions')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selected, setSelected] = useState<AccountEntry | null>(null)
  const combined = useMemo(() => [
    ...accounts,
    ...savings.map((item) => ({ id: item.id, type: 'Income' as const, category: 'Member savings', amount: item.amount, date: item.date, description: `${item.frequency} savings · ${item.note}`, method: 'Group ledger' })),
    ...repayments.map((item) => ({ id: item.id, type: 'Income' as const, category: 'Loan repayment', amount: item.amount, date: item.date, description: `Repayment received for ${item.loanId}`, method: item.method })),
    ...loans.filter((item) => item.status === 'Active').map((item) => ({ id: item.id, type: 'Expense' as const, category: 'Loan disbursement', amount: item.amount, date: item.startDate, description: `Loan issued to ${item.memberName}`, method: 'Group ledger' })),
  ].sort((a, b) => b.date.localeCompare(a.date)), [accounts, savings, repayments, loans])
  const visible = combined.filter((item) =>
    (filter === 'All transactions' || item.type === filter) &&
    (categoryFilter === 'All categories' || item.category === categoryFilter) &&
    (!fromDate || item.date >= fromDate) &&
    (!toDate || item.date <= toDate) &&
    (!search || `${item.id} ${item.description} ${item.category} ${item.method}`.toLowerCase().includes(search.toLowerCase())),
  )
  const income = combined.filter((item) => item.type === 'Income').reduce((sum, item) => sum + item.amount, 0)
  const expenses = combined.filter((item) => item.type === 'Expense').reduce((sum, item) => sum + item.amount, 0)
  function record(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0 || !description.trim()) return
    const entry: AccountEntry = { id: `AC-${Date.now().toString().slice(-5)}`, type, category, amount: value, date, description: description.trim(), method }
    setAccounts((all) => [entry, ...all])
    setDialog(false)
    setAmount('')
    setDescription('')
  }
  return <div className="module-page"><div className="page-title-row"><div><p className="greeting">KEEPING YOUR GROUP IN BALANCE</p><h1>Accounts</h1><p className="welcome-subtitle">A transparent view of your group’s money movement.</p></div><div className="welcome-actions"><button className="button button-outline" onClick={() => window.print()}><Download size={16} /> Export</button><button className="button button-primary" onClick={() => setDialog(true)}><Plus size={17} /> Add transaction</button></div></div>
    <section className="account-summary"><article className="panel account-balance"><span className="metric-icon metric-mint"><Wallet size={19} /></span><span className="summary-caption">AVAILABLE GROUP BALANCE</span><strong>{money(income - expenses)}</strong><small>Based on recorded income and expenses</small></article><article className="panel account-flow"><span className="flow-icon flow-income"><ArrowDownLeft size={18} /></span><div><small>Total income</small><strong>{money(income)}</strong></div><span className="flow-caption">Savings + repayments + income</span></article><article className="panel account-flow"><span className="flow-icon flow-expense"><ArrowUpRight size={18} /></span><div><small>Total expenses</small><strong>{money(expenses)}</strong></div><span className="flow-caption">Disbursements + operating costs</span></article></section>
    <section className="panel members-table-panel account-history"><div className="member-toolbar"><div><h2>Transaction history <span className="table-count">{visible.length}</span></h2><p>Savings, loans, repayments, and group expenses.</p></div><div className="member-tools account-filters"><label className="search-field"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions" aria-label="Search transaction history" /></label><select className="filter-field" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter transaction type"><option>All transactions</option><option>Income</option><option>Expense</option></select><select className="filter-field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter transaction category"><option>All categories</option>{[...new Set(combined.map((item) => item.category))].map((item) => <option key={item}>{item}</option>)}</select></div></div><div className="date-filter-row"><label>From <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="From date" /></label><label>To <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} aria-label="To date" /></label><button className="text-link" onClick={() => { setFromDate(''); setToDate(''); setFilter('All transactions'); setCategoryFilter('All categories'); setSearch('') }}>Clear filters</button></div><div className="members-table-wrap"><table className="members-table"><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>PAYMENT METHOD</th><th>TYPE</th><th>AMOUNT</th><th /></tr></thead><tbody>{visible.map((item) => <tr key={item.id}><td><strong>{item.description}</strong><small className="table-subline">{item.id}</small></td><td>{item.category}</td><td>{prettyDate(item.date)}</td><td>{item.method}</td><td><span className={`account-type ${item.type.toLowerCase()}`}>{item.type}</span></td><td className={item.type === 'Income' ? 'amount-positive' : 'amount-out'}>{item.type === 'Income' ? '+' : '−'} {money(item.amount)}</td><td><button className="member-action-button" onClick={() => setSelected(item)} aria-label={`View ${item.id} details`} title="View details"><Eye size={16} /></button></td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty-state"><Wallet size={26} /><strong>No transactions found</strong><span>Try changing your search or filters.</span></div>}</div><div className="table-footer"><span>{visible.length} transactions</span><span>Balance <strong>{money(income - expenses)}</strong></span></div></section>
    <p className="demo-caption">This accounting ledger combines sample savings, repayments, loan disbursements, and expenses. Records are session-only until connected to your group API.</p>
    {dialog && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(false) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title"><div className="modal-heading"><div><span className="modal-eyebrow">GROUP LEDGER</span><h2 id="account-dialog-title">Add a transaction</h2></div><button className="icon-button" onClick={() => setDialog(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={record}><label className="form-field">Transaction type<select value={type} onChange={(e) => setType(e.target.value as AccountEntry['type'])}><option>Income</option><option>Expense</option></select></label><div className="form-grid"><label className="form-field">Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((option) => <option key={option}>{option}</option>)}</select></label><label className="form-field">Amount (₹)<input type="number" min="1" step="1" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1200" /></label></div><label className="form-field">Description<input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What was this transaction for?" /></label><div className="form-grid"><label className="form-field">Date<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label><label className="form-field">Payment method<select value={method} onChange={(e) => setMethod(e.target.value)}><option>UPI</option><option>Cash</option><option>Bank transfer</option></select></label></div><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(false)}>Cancel</button><button type="submit" className="button button-primary">Save transaction</button></div></form></section></div>}
    {selected && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transaction-detail-title"><div className="modal-heading"><div><span className="modal-eyebrow">TRANSACTION DETAIL · {selected.id}</span><h2 id="transaction-detail-title">{selected.description}</h2></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="Close"><X size={19} /></button></div><div className="transaction-detail"><div><span>Amount</span><strong className={selected.type === 'Income' ? 'amount-positive' : 'amount-out'}>{selected.type === 'Income' ? '+' : '−'} {money(selected.amount)}</strong></div><div><span>Category</span><strong>{selected.category}</strong></div><div><span>Transaction type</span><strong>{selected.type}</strong></div><div><span>Date</span><strong>{prettyDate(selected.date)}</strong></div><div><span>Payment method</span><strong>{selected.method}</strong></div><div><span>Reference</span><strong>{selected.id}</strong></div></div><div className="modal-actions"><button className="button button-outline" onClick={() => setSelected(null)}>Close details</button></div></section></div>}
  </div>
}
