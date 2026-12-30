import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownWideNarrow, Download, Eye, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspace } from '../data/WorkspaceContext'
import type { Member } from '../data/demo'

type Draft = Pick<Member, 'name' | 'phone' | 'address' | 'joinedAt'>
const today = new Date().toISOString().slice(0, 10)
const blank: Draft = { name: '', phone: '', address: '', joinedAt: today }

export function MembersPage() {
  const { members, setMembers } = useWorkspace()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All members')
  const [dialog, setDialog] = useState<'add' | 'edit' | 'delete' | null>(null)
  const [selected, setSelected] = useState<Member | null>(null)
  const [draft, setDraft] = useState<Draft>(blank)
  const [notice, setNotice] = useState('')
  const canManage = user?.role === 'administrator' || user?.role === 'leader'
  const filtered = useMemo(() => members.filter((member) => `${member.name} ${member.phone} ${member.id}`.toLowerCase().includes(query.toLowerCase()) && (statusFilter === 'All members' || member.status === statusFilter)), [members, query, statusFilter])

  function showForm(mode: 'add' | 'edit', member?: Member) {
    setSelected(member ?? null)
    setDraft(member ? { name: member.name, phone: member.phone, address: member.address, joinedAt: member.joinedAt } : blank)
    setDialog(mode)
  }
  function save(event: FormEvent) {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) return
    const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
    if (dialog === 'edit' && selected) {
      setMembers((all) => all.map((item) => item.id === selected.id ? { ...item, ...draft, name, initials } : item))
      setNotice(`${name}’s details were updated.`)
    } else {
      const newMember: Member = { id: `RM-${Date.now().toString().slice(-5)}`, ...draft, name, initials, status: 'Active' }
      setMembers((all) => [newMember, ...all])
      setNotice(`${name} was added to the preview.`)
    }
    setDialog(null)
  }
  function remove() {
    if (!selected) return
    setMembers((all) => all.filter((item) => item.id !== selected.id))
    setNotice(`${selected.name} was removed from the preview.`)
    setDialog(null)
  }

  return <div className="members-page">
    <div className="page-title-row"><div><p className="greeting">YOUR COMMUNITY, AT A GLANCE</p><h1>Members</h1><p className="welcome-subtitle">Manage the people who make your group stronger.</p></div>{canManage && <button className="button button-primary" onClick={() => showForm('add')}><Plus size={17} /> Add member</button>}</div>
    <section className="member-stats"><div><span className="member-stat-icon"><Users size={18} /></span><div><small>Total members</small><strong>{members.length}</strong></div><span className="member-stat-change">+6 this month</span></div><div><span className="member-stat-icon member-stat-soft"><Users size={18} /></span><div><small>Active members</small><strong>{members.filter((item) => item.status === 'Active').length}</strong></div></div><div className="member-stat-note"><span className="status-dot" /> Your group is growing steadily</div></section>
    <section className="panel members-table-panel">
      <div className="member-toolbar"><div><h2>All members <span className="table-count">{filtered.length}</span></h2><p>Here’s everyone in your group.</p></div><div className="member-tools"><label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search members" aria-label="Search members" /></label><label className="filter-field"><ArrowDownWideNarrow size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter members"><option>All members</option><option>Active</option><option>Inactive</option></select></label><button className="button button-outline export-button" onClick={() => window.print()}><Download size={15} /><span>Export</span></button></div></div>
      {notice && <div className="inline-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14} /></button></div>}
      <div className="members-table-wrap"><table className="members-table"><thead><tr><th>MEMBER</th><th>PHONE NUMBER</th><th>ADDRESS</th><th>JOINING DATE</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map((member) => <tr key={member.id}><td><Link className="member-person" to={`/members/${member.id}`}><span className="avatar avatar-member">{member.initials}</span><span><strong>{member.name}</strong><small>{member.id}</small></span></Link></td><td>{member.phone}</td><td className="member-address">{member.address}</td><td>{new Date(`${member.joinedAt}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td><td><span className={`member-status${member.status === 'Inactive' ? ' inactive' : ''}`}><i />{member.status}</span></td><td><div className="member-actions"><Link to={`/members/${member.id}`} aria-label={`View ${member.name}`} title="View profile"><Eye size={16} /></Link>{canManage && <><button onClick={() => showForm('edit', member)} aria-label={`Edit ${member.name}`} title="Edit member"><Pencil size={15} /></button><button onClick={() => { setSelected(member); setDialog('delete') }} aria-label={`Delete ${member.name}`} title="Delete member"><Trash2 size={15} /></button></>}</div></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><Users size={28} /><strong>No members found</strong><span>Try a different search or filter.</span></div>}</div>
      <div className="table-footer"><span>Showing <strong>{filtered.length ? 1 : 0}–{filtered.length}</strong> of <strong>{members.length}</strong> members</span><div><button disabled aria-label="Previous page">‹</button><button className="page-selected">1</button><button disabled aria-label="Next page">›</button></div></div>
    </section>
    <p className="demo-caption">Sample member information is for preview only. Changes stay in this browser session until an API is connected.</p>
    {dialog && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="member-dialog-title"><div className="modal-heading"><div><span className="modal-eyebrow">GROUP DIRECTORY</span><h2 id="member-dialog-title">{dialog === 'add' ? 'Add a member' : dialog === 'edit' ? 'Edit member' : 'Remove this member?'}</h2></div><button className="icon-button" onClick={() => setDialog(null)} aria-label="Close dialog"><X size={19} /></button></div>{dialog === 'delete' ? <div className="delete-confirm"><p>This removes <strong>{selected?.name}</strong> from the current preview only.</p><div className="modal-actions"><button className="button button-outline" onClick={() => setDialog(null)}>Keep member</button><button className="button button-danger" onClick={remove}>Remove member</button></div></div> : <form onSubmit={save}><label className="form-field">Full name<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Ananya Kumar" /></label><label className="form-field">Phone number<input required type="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} placeholder="+91 98765 43210" /></label><label className="form-field">Address<textarea required rows={2} value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} placeholder="Street, city" /></label><label className="form-field">Joining date<input required type="date" value={draft.joinedAt} onChange={(event) => setDraft({ ...draft, joinedAt: event.target.value })} /></label><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" type="submit">{dialog === 'edit' ? 'Save changes' : 'Add member'}</button></div></form>}</section></div>}
  </div>
}
