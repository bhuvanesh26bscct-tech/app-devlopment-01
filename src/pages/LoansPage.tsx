import { useState, type FormEvent } from 'react'
import { Check, ChevronDown, HandCoins, Plus, X } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspace } from '../data/WorkspaceContext'
import type { Loan } from '../data/demo'
import { calculateLoan, money, prettyDate, today } from '../utils/finance'

export function LoansPage() {
  const { members, loans, setLoans } = useWorkspace()
  const { user } = useAuth()
  const [dialog, setDialog] = useState(false)
  const [filter, setFilter] = useState('All loans')
  const [memberId, setMemberId] = useState(members[0]?.id ?? '')
  const [principal, setPrincipal] = useState('')
  const [rate, setRate] = useState('12')
  const [months, setMonths] = useState('12')
  const [purpose, setPurpose] = useState('')
  const [startDate, setStartDate] = useState(today())
  const [notice, setNotice] = useState('')
  const canApprove = user?.role === 'administrator' || user?.role === 'leader' || user?.role === 'accountant'
  const principalValue = Number(principal)
  const calculation = principalValue > 0 && Number(months) > 0 ? calculateLoan(principalValue, Number(rate), Number(months)) : null
  const visible = loans.filter((loan) => filter === 'All loans' || loan.status === filter)
  const totalOutstanding = loans.filter((loan) => loan.status === 'Active').reduce((sum, loan) => sum + loan.outstanding, 0)
  function apply(event: FormEvent) {
    event.preventDefault()
    const member = members.find((item) => item.id === memberId)
    if (!member || !calculation || !purpose.trim()) return
    const loan: Loan = { id: `LN-${Date.now().toString().slice(-5)}`, memberId, memberName: member.name, amount: principalValue, interestRate: Number(rate), durationMonths: Number(months), startDate, status: 'Pending', outstanding: 0, purpose: purpose.trim() }
    setLoans((all) => [loan, ...all])
    setNotice(`Loan application for ${member.name} submitted for review.`)
    setDialog(false)
    setPrincipal('')
    setPurpose('')
  }
  function setStatus(loan: Loan, status: Loan['status']) {
    setLoans((all) => all.map((item) => {
      if (item.id !== loan.id) return item
      const outstanding = status === 'Active' ? calculateLoan(item.amount, item.interestRate, item.durationMonths).totalPayable : item.outstanding
      return { ...item, status, outstanding }
    }))
    setNotice(status === 'Active' ? `${loan.id} approved and disbursed.` : `${loan.id} ${status.toLowerCase()}.`)
  }
  return <div className="module-page"><div className="page-title-row"><div><p className="greeting">RESPONSIBLE LENDING, CLEAR TERMS</p><h1>Loans</h1><p className="welcome-subtitle">Review applications, approve loans and track every balance.</p></div><button className="button button-primary" onClick={() => setDialog(true)}><Plus size={17} /> New application</button></div>
    <section className="loan-overview"><article className="panel loan-total"><span className="metric-icon metric-blue"><HandCoins size={19} /></span><span className="summary-caption">OUTSTANDING BALANCE</span><strong>{money(totalOutstanding)}</strong><small>Across {loans.filter((item) => item.status === 'Active').length} active loans</small></article><article className="panel loan-stat"><small>Applications pending</small><strong>{loans.filter((item) => item.status === 'Pending').length}</strong><span>Awaiting group review</span></article><article className="panel loan-stat"><small>Principal disbursed</small><strong>{money(loans.filter((item) => item.status === 'Active').reduce((sum, item) => sum + item.amount, 0))}</strong><span>Active loans only</span></article></section>
    {notice && <div className="inline-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
    <section className="panel members-table-panel"><div className="member-toolbar"><div><h2>Loan applications <span className="table-count">{visible.length}</span></h2><p>Interest and installments use a reducing-balance estimate.</p></div><select className="filter-field" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter loans"><option>All loans</option><option>Pending</option><option>Approved</option><option>Active</option><option>Declined</option><option>Paid</option></select></div>
      <div className="members-table-wrap"><table className="members-table loans-table"><thead><tr><th>MEMBER / PURPOSE</th><th>PRINCIPAL</th><th>RATE / TERM</th><th>INTEREST</th><th>TOTAL PAYABLE</th><th>OUTSTANDING</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visible.map((loan) => { const totals = calculateLoan(loan.amount, loan.interestRate, loan.durationMonths); return <tr key={loan.id}><td><strong>{loan.memberName}</strong><small className="table-subline">{loan.id} · {loan.purpose}</small></td><td>{money(loan.amount)}</td><td>{loan.interestRate}% · {loan.durationMonths} mo</td><td>{money(totals.interest)}</td><td>{money(totals.totalPayable)}</td><td><strong>{loan.status === 'Pending' || loan.status === 'Declined' ? '—' : money(loan.outstanding)}</strong></td><td><span className={`account-type ${loan.status.toLowerCase()}`}>{loan.status}</span></td><td>{canApprove && loan.status === 'Pending' ? <div className="loan-actions"><button title="Approve application" aria-label="Approve application" onClick={() => setStatus(loan, 'Approved')}><Check size={15} /></button><button className="decline-action" title="Decline application" aria-label="Decline application" onClick={() => setStatus(loan, 'Declined')}><X size={15} /></button></div> : canApprove && loan.status === 'Approved' ? <button className="button button-small button-primary" onClick={() => setStatus(loan, 'Active')}>Disburse</button> : <span className="muted-text">{prettyDate(loan.startDate)}</span>}</td></tr> })}</tbody></table>{visible.length === 0 && <div className="empty-state"><HandCoins size={27} /><strong>No loan applications</strong><span>Change your filter or create an application.</span></div>}</div><div className="table-footer"><span>{visible.length} loan records</span><span>Interest is estimated with the standard EMI formula.</span></div>
    </section><p className="demo-caption">Loan data is session-only sample information. The reducing-balance estimate uses monthly compounding and is not a lending offer.</p>
    {dialog && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(false) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="loan-dialog-title"><div className="modal-heading"><div><span className="modal-eyebrow">GROUP CREDIT</span><h2 id="loan-dialog-title">New loan application</h2></div><button className="icon-button" onClick={() => setDialog(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={apply}><label className="form-field">Member<select required value={memberId} onChange={(e) => setMemberId(e.target.value)}>{members.map((m) => <option value={m.id} key={m.id}>{m.name}</option>)}</select></label><div className="form-grid"><label className="form-field">Principal amount (₹)<input type="number" min="1" required value={principal} onChange={(e) => setPrincipal(e.target.value)} placeholder="25000" /></label><label className="form-field">Annual interest (%)<input type="number" min="0" max="100" step="0.1" required value={rate} onChange={(e) => setRate(e.target.value)} /></label></div><div className="form-grid"><label className="form-field">Repayment period (months)<input type="number" min="1" max="120" required value={months} onChange={(e) => setMonths(e.target.value)} /></label><label className="form-field">Application date<input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} /></label></div><label className="form-field">Loan purpose<input required value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Describe the member’s loan purpose" /></label>{calculation && <div className="loan-calculation"><span>Principal <strong>{money(principalValue)}</strong></span><span>Estimated interest <strong>{money(calculation.interest)}</strong></span><span>Estimated total payable <strong>{money(calculation.totalPayable)}</strong></span><span>Monthly installment <strong>{money(calculation.installment)}</strong></span></div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(false)}>Cancel</button><button type="submit" className="button button-primary">Submit application</button></div></form></section></div>}
  </div>
}
