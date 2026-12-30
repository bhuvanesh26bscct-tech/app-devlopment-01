import { ArrowUpRight, HandCoins, Users, Wallet, CircleDollarSign } from 'lucide-react'

const icons = { savings: Wallet, loans: HandCoins, repayments: CircleDollarSign, members: Users }
export function MetricCard({ label, value, change, icon, tint }: { label: string; value: string; change: string; icon: keyof typeof icons; tint: string }) {
  const Icon = icons[icon]
  return <article className="metric-card"><div className="metric-top"><span className={`metric-icon metric-${tint}`}><Icon size={19} /></span><span className="metric-more">···</span></div><p className="metric-label">{label}</p><strong className="metric-value">{value}</strong><div className="metric-foot"><span className="metric-change"><ArrowUpRight size={14} />{change}</span><span className="metric-period">vs last month</span></div></article>
}
