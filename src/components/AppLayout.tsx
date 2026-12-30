import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeftRight, Bell, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleHelp, HandCoins, Landmark, LayoutDashboard, LogOut, Menu, Users, Wallet, X } from 'lucide-react'
import { Brand } from './Brand'
import { useAuth } from '../auth/AuthProvider'
import { navItems, roleAccess } from '../data/demo'

const icons = [LayoutDashboard, Users, Wallet, HandCoins, ArrowLeftRight, CalendarDays, Landmark, ChartNoAxesCombined]

export function AppLayout() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const title = navItems.find((item) => item.path === useLocation().pathname)?.title ?? 'Dashboard'
  const visibleItems = navItems.filter((item) => user && roleAccess[user.role].includes(item.path))
  const initials = user?.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() ?? 'RM'

  return <div className="app-shell">
    {mobileOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar${mobileOpen ? ' sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Brand /><button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button></div>
      <div className="workspace-switch"><span className="workspace-icon">S</span><span><strong>Sakhi Women’s Group</strong><small>Community group</small></span><ChevronDown size={16} /></div>
      <p className="nav-caption">WORKSPACE</p>
      <nav className="side-nav" aria-label="Main navigation">{visibleItems.map((item) => { const Icon = icons[navItems.indexOf(item)]; return <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}><Icon size={18} /><span>{item.title}</span>{item.title === 'Repayments' && <span className="nav-count">4</span>}</NavLink> })}</nav>
      <div className="sidebar-bottom"><div className="support-card"><span className="support-icon"><CircleHelp size={17} /></span><strong>Need a hand?</strong><p>We’re here to help you thrive.</p><button>Visit help center <span>↗</span></button></div><div className="sidebar-version">RideMint <span>v1.0</span></div></div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="topbar-left"><button className="icon-button menu-button" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={21} /></button><div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>{title}</strong></div></div><div className="topbar-right"><span className="today-label">Tuesday, December 10, 2024</span><button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><i /></button><div className="profile-wrap"><button className="profile-button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}><span className="avatar avatar-user">{initials}</span><span className="profile-copy"><strong>{user?.name}</strong><small>{user?.role}</small></span><ChevronDown size={15} /></button>{profileOpen && <div className="profile-menu"><NavLink to="/logout" onClick={() => setProfileOpen(false)}><LogOut size={16} /> Log out</NavLink></div>}</div></div></header>
      <main className="page-content"><Outlet /></main>
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">{visibleItems.slice(0, 4).map((item) => { const Icon = icons[navItems.indexOf(item)]; return <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `mobile-nav-link${isActive ? ' mobile-nav-active' : ''}`}><Icon size={18} /><span>{item.title}</span></NavLink> })}</nav>
    </div>
  </div>
}
