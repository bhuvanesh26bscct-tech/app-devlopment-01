export const money = (amount: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(amount)

export function calculateLoan(principal: number, annualRate: number, months: number) {
  const rate = annualRate / 1200
  const installment = rate === 0
    ? principal / months
    : principal * rate * (1 + rate) ** months / ((1 + rate) ** months - 1)
  const totalPayable = installment * months
  return { installment, interest: totalPayable - principal, totalPayable }
}

export const today = () => new Date().toISOString().slice(0, 10)
export const prettyDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
