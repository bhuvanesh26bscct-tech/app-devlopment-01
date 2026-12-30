import type { Role } from '../auth/types'

export const navItems = [
  { title: 'Dashboard', path: '/', icon: 'dashboard' },
  { title: 'Members', path: '/members', icon: 'members' },
  { title: 'Savings', path: '/savings', icon: 'savings' },
  { title: 'Loans', path: '/loans', icon: 'loans' },
  { title: 'Repayments', path: '/repayments', icon: 'repayments' },
  { title: 'Meetings', path: '/meetings', icon: 'meetings' },
  { title: 'Accounts', path: '/accounts', icon: 'accounts' },
  { title: 'Reports', path: '/reports', icon: 'reports' },
] as const
export type NavPath = typeof navItems[number]['path']

export const roleAccess: Record<Role, readonly string[]> = {
  administrator: navItems.map((item) => item.path),
  leader: ['/', '/members', '/savings', '/loans', '/repayments', '/meetings', '/reports'],
  accountant: ['/', '/members', '/savings', '/loans', '/repayments', '/accounts', '/reports'],
  member: ['/', '/savings', '/loans', '/repayments', '/meetings'],
}

export interface Member {
  id: string
  name: string
  phone: string
  address: string
  joinedAt: string
  status: 'Active' | 'Inactive'
  initials: string
}
export interface Saving {
  id: string
  memberId: string
  amount: number
  frequency: 'Daily' | 'Weekly' | 'Monthly'
  date: string
  note: string
}
export interface Loan {
  id: string
  memberId: string
  memberName: string
  amount: number
  interestRate: number
  durationMonths: number
  startDate: string
  status: 'Pending' | 'Approved' | 'Active' | 'Declined' | 'Paid'
  outstanding: number
  purpose: string
}
export interface Repayment {
  id: string
  loanId: string
  memberId: string
  amount: number
  date: string
  method: string
}
export interface AccountEntry {
  id: string
  type: 'Income' | 'Expense'
  category: string
  amount: number
  date: string
  description: string
  method: string
}

export const initialMembers: Member[] = [
  { id: 'RM-1024', name: 'Anita Kumari', phone: '+91 98765 43210', address: '12, Lake View Road, Chennai', joinedAt: '2024-02-14', status: 'Active', initials: 'AK' },
  { id: 'RM-1023', name: 'Rani Patel', phone: '+91 98765 43211', address: '4, Gandhi Street, Coimbatore', joinedAt: '2024-03-02', status: 'Active', initials: 'RP' },
  { id: 'RM-1022', name: 'Sunita Mehta', phone: '+91 98765 43212', address: '28, Market Road, Madurai', joinedAt: '2024-03-18', status: 'Active', initials: 'SM' },
  { id: 'RM-1021', name: 'Deepa Kumari', phone: '+91 98765 43213', address: '7, Temple Lane, Salem', joinedAt: '2024-04-04', status: 'Active', initials: 'DK' },
  { id: 'RM-1020', name: 'Lakshmi Devi', phone: '+91 98765 43214', address: '16, Station Road, Trichy', joinedAt: '2024-04-21', status: 'Inactive', initials: 'LD' },
  { id: 'RM-1019', name: 'Meena Sharma', phone: '+91 98765 43215', address: '3, South Street, Erode', joinedAt: '2024-05-10', status: 'Active', initials: 'MS' },
]

export const initialLoans: Loan[] = [
  { id: 'LN-2048', memberId: 'RM-1024', memberName: 'Anita Kumari', amount: 30000, interestRate: 12, durationMonths: 12, startDate: '2024-09-10', status: 'Active', outstanding: 22500, purpose: 'Small business inventory' },
  { id: 'LN-2047', memberId: 'RM-1023', memberName: 'Rani Patel', amount: 20000, interestRate: 10, durationMonths: 10, startDate: '2024-09-04', status: 'Active', outstanding: 16000, purpose: 'Home improvements' },
  { id: 'LN-2051', memberId: 'RM-1022', memberName: 'Sunita Mehta', amount: 25000, interestRate: 12, durationMonths: 12, startDate: '2024-12-10', status: 'Pending', outstanding: 0, purpose: 'Tailoring equipment' },
  { id: 'LN-2045', memberId: 'RM-1021', memberName: 'Deepa Kumari', amount: 15000, interestRate: 10, durationMonths: 8, startDate: '2024-08-20', status: 'Active', outstanding: 9000, purpose: 'Education expenses' },
]

export const initialSavings: Saving[] = [
  { id: 'SV-3104', memberId: 'RM-1024', amount: 2000, frequency: 'Monthly', date: '2024-12-10', note: 'December contribution' },
  { id: 'SV-3103', memberId: 'RM-1023', amount: 1500, frequency: 'Monthly', date: '2024-12-10', note: 'December contribution' },
  { id: 'SV-3102', memberId: 'RM-1022', amount: 2000, frequency: 'Weekly', date: '2024-12-09', note: 'Weekly contribution' },
  { id: 'SV-3101', memberId: 'RM-1021', amount: 1000, frequency: 'Monthly', date: '2024-12-08', note: 'December contribution' },
  { id: 'SV-3100', memberId: 'RM-1020', amount: 500, frequency: 'Daily', date: '2024-12-08', note: 'Daily contribution' },
]

export const initialRepayments: Repayment[] = [
  { id: 'RP-7104', loanId: 'LN-2048', memberId: 'RM-1024', amount: 2500, date: '2024-12-10', method: 'UPI' },
  { id: 'RP-7103', loanId: 'LN-2047', memberId: 'RM-1023', amount: 2000, date: '2024-12-09', method: 'Cash' },
  { id: 'RP-7102', loanId: 'LN-2045', memberId: 'RM-1021', amount: 2000, date: '2024-12-08', method: 'UPI' },
]

export const initialAccountEntries: AccountEntry[] = [
  { id: 'AC-4004', type: 'Expense', category: 'Meeting', amount: 1200, date: '2024-12-09', description: 'December group meeting refreshments', method: 'UPI' },
  { id: 'AC-4003', type: 'Income', category: 'Interest', amount: 850, date: '2024-12-08', description: 'Loan interest received', method: 'Cash' },
  { id: 'AC-4002', type: 'Expense', category: 'Operations', amount: 500, date: '2024-12-06', description: 'Ledger book and stationery', method: 'Cash' },
]
