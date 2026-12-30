import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { initialAccountEntries, initialLoans, initialMembers, initialRepayments, initialSavings, type AccountEntry, type Loan, type Member, type Repayment, type Saving } from './demo'

interface Workspace {
  members: Member[]
  savings: Saving[]
  loans: Loan[]
  repayments: Repayment[]
  accounts: AccountEntry[]
  setMembers: (next: Member[] | ((previous: Member[]) => Member[])) => void
  setSavings: (next: Saving[] | ((previous: Saving[]) => Saving[])) => void
  setLoans: (next: Loan[] | ((previous: Loan[]) => Loan[])) => void
  setRepayments: (next: Repayment[] | ((previous: Repayment[]) => Repayment[])) => void
  setAccounts: (next: AccountEntry[] | ((previous: AccountEntry[]) => AccountEntry[])) => void
}
const Context = createContext<Workspace | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState(initialMembers)
  const [savings, setSavings] = useState(initialSavings)
  const [loans, setLoans] = useState(initialLoans)
  const [repayments, setRepayments] = useState(initialRepayments)
  const [accounts, setAccounts] = useState(initialAccountEntries)
  const value = useMemo(() => ({ members, savings, loans, repayments, accounts, setMembers, setSavings, setLoans, setRepayments, setAccounts }), [members, savings, loans, repayments, accounts])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useWorkspace() {
  const value = useContext(Context)
  if (!value) throw new Error('useWorkspace must be used within WorkspaceProvider')
  return value
}
