import { useMemo, useState, type FormEvent } from 'react'
import { CalendarDays, Check, Plus, X } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspace } from '../data/WorkspaceContext'
import type { Repayment } from '../data/demo'
import { calculateLoan, money, prettyDate, today } from '../utils/finance'

function nextDue(start: string, count: number) {
  const date = new Date(`${start}T00:00:00`)
  date.setMonth(date.getMonth() + count + 1)
  return date.toISOString().slice(0, 10)
}

export function RepaymentsPage() {
  const { loans, repayments, members, setLoans, setRepayments } = useWorkspace()
  const { user } = useAuth()
  const [dialog, setDialog] = useState(false)
  const [loanId, setLoanId] = useState(loans.find((loan) => loan.status === 'Active')?.id ?? '')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [method, setMethod] = useState('UPI')
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('All repayments')
  const canRecord = user?.role === 'administrator' || user?.role === 'leader' || user?.role === 'accountant'
  const activeLoans = loans.filter((loan) => loan.status === 'Active')
  const dues = useMemo(() => activeLoans.map((loan) => {
    const count = repayments.filter((payment) => payment.loanId === loan.id).length
    const totals = calculateLoan(loan.amount, loan.interestRate, loan.durationMonths)
    return { loan, installment: totals.installment, dueDate: nextDue(loan.startDate, count), count }
  }), [activeLoans, repayments])
  const shown = repayments.filter((payment) => filter === 'All repayments' || payment.date === today())
  const selectedLoan = loans.find((loan) => loan.id === loanId)
  function record(event: FormEvent) {
    event.preventDefault()
    const value = Number(amount)
    if (!selectedLoan || !Number.isFinite(value) || value <= 0 || value > selectedLoan.outstanding) {
      setNotice('Enter a payment greater than zero and no more than the remaining balance.')
      return
    }
    const repayment: Repayment = { id: `RP-${Date.now().toString().slice(-5)}`, loanId, memberId: selectedLoan.memberId, amount: value, date, method }
    const balance = Math.max(0, selectedLoan.outstanding - value)
    setRepayments((all) => [repayment, ...all])
    setLoans((all) => all.map((loan) => loan.id === loanId ? { ...loan, outstanding: balance, status: balance === 0 ? 'Paid' : 'Active' } : loan))
    setNotice(`${money(value)} repayment recorded. Remaining balance: ${money(balance)}.`)
    setAmount('')
    setDialog(false)
  }
  return <div className="module-page"><div className="page-title-row"><div><p className="greeting">EVERY PAYMENT, ACCOUNTED FOR</p><h1>Repayments</h1><p className="welcome-subtitle">Track installments, upcoming dues and loan balances.</p></div>{canRecord && <button className="button button-primary" onClick={() => setDialog(true)} disabled={!activeLoans.length}><Plus size={17} /> Record repayment</button>}</div>
    <section className="panel members-table-panel due-panel"><div className="member-toolbar"><div><h2>Installment schedule</h2><p>Next payment date calculated from loan start and recorded installments.</p></div><span className="due-count">{dues.length} active schedules</span></div><div className="members-table-wrap"><table className="members-table"><thead><tr><th>MEMBER / LOAN</th><th>INSTALLMENT</th><th>PAYMENT DATE</th><th>INSTALLMENTS PAID</th><th>REMAINING BALANCE</th><th>STATUS</th></tr></thead><tbody>{dues.map(({ loan, installment, dueDate, count }) => <tr key={loan.id}><td><strong>{loan.memberName}</strong><small className="table-subline">{loan.id} · {loan.interestRate}% interest</small></td><td>{money(installment)}</td><td><span className="due-date"><CalendarDays size={14} />{prettyDate(dueDate)}</span></td><td>{count} / {loan.durationMonths}</td><td><strong>{money(loan.outstanding)}</strong></td><td><span className={`account-type ${dueDate < today() ? 'pending' : 'active'}`}>{dueDate < today() ? 'Due' : 'Upcoming'}</span></td></tr>)}</tbody></table>{dues.length === 0 && <div className="empty-state"><Check size={26} /><strong>No active installments</strong><span>Approved loan disbursements appear here.</span></div>}</div></section>
    {notice && <div className="inline-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
    <section className="panel members-table-panel"><div className="member-toolbar"><div><h2>Payment history <span className="table-count">{shown.length}</span></h2><p>Recorded repayment transactions and dates.</p></div><select className="filter-field" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter repayments"><option>All repayments</option><option value={today()}>Today</option></select></div><div className="members-table-wrap"><table className="members-table"><thead><tr><th>MEMBER</th><th>LOAN</th><th>PAYMENT DATE</th><th>METHOD</th><th>AMOUNT PAID</th><th>REMAINING</th></tr></thead><tbody>{shown.map((payment) => { const loan = loans.find((item) => item.id === payment.loanId); return <tr key={payment.id}><td><strong>{members.find((member) => member.id === payment.memberId)?.name}</strong><small className="table-subline">{payment.id}</small></td><td>{payment.loanId}</td><td>{prettyDate(payment.date)}</td><td>{payment.method}</td><td className="amount-positive">+ {money(payment.amount)}</td><td>{loan ? money(loan.outstanding) : '—'}</td></tr> })}</tbody></table>{shown.length === 0 && <div className="empty-state"><Check size={26} /><strong>No repayments found</strong><span>Recorded payments will appear in this history.</span></div>}</div><div className="table-footer"><span>{shown.length} payments recorded</span><span>Outstanding balance updates when a repayment is recorded.</span></div></section>
    <p className="demo-caption">Repayment records are session-only. Balances are reduced immediately in this preview; production payments must be verified by your secure backend.</p>
    {dialog && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(false) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="repayment-dialog-title"><div className="modal-heading"><div><span className="modal-eyebrow">PAYMENT RECEIVED</span><h2 id="repayment-dialog-title">Record repayment</h2></div><button className="icon-button" onClick={() => setDialog(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={record}><label className="form-field">Loan and member<select required value={loanId} onChange={(e) => setLoanId(e.target.value)}>{activeLoans.map((loan) => <option key={loan.id} value={loan.id}>{loan.memberName} · {loan.id} · {money(loan.outstanding)} remaining</option>)}</select></label><div className="form-grid"><label className="form-field">Payment amount (₹)<input type="number" min="1" max={selectedLoan?.outstanding} required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="2500" /></label><label className="form-field">Payment date<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label></div><label className="form-field">Payment method<select value={method} onChange={(e) => setMethod(e.target.value)}><option>UPI</option><option>Cash</option><option>Bank transfer</option></select></label>{selectedLoan && <div className="loan-calculation"><span>Current balance <strong>{money(selectedLoan.outstanding)}</strong></span><span>Balance after payment <strong>{money(Math.max(0, selectedLoan.outstanding - (Number(amount) || 0)))}</strong></span></div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(false)}>Cancel</button><button type="submit" className="button button-primary">Save repayment</button></div></form></section></div>}
  </div>
}
