import { useState } from 'react'
import { auxiliaryBalance, trialBalance } from '../../mocks/fixtures/reports.js'
import { journals } from '../../mocks/fixtures/referentiel.js'
import BalanceReports from './BalanceReports.jsx'
import './balance-preview.css'

const PREVIEW_STATES = [
  { id: 'normal', label: 'Nominal' },
  { id: 'unbalanced', label: 'Déséquilibre' },
  { id: 'loading', label: 'Chargement' },
  { id: 'empty', label: 'Vide' },
  { id: 'error', label: 'Erreur' },
]

function getPreviewReports(state) {
  if (state === 'unbalanced') {
    return {
      general: {
        ...trialBalance,
        totals: { ...trialBalance.totals, total_debit: '2660000.00' },
      },
      auxiliary: auxiliaryBalance,
    }
  }

  if (state === 'empty') {
    return {
      general: { rows: [], totals: { total_debit: '0.00', total_credit: '0.00' } },
      auxiliary: { rows: [] },
    }
  }

  return { general: trialBalance, auxiliary: auxiliaryBalance }
}

export default function BalanceReportsPreviewPage() {
  const [previewState, setPreviewState] = useState('normal')
  const status = previewState === 'loading' || previewState === 'error'
    ? previewState
    : 'success'

  return (
    <>
      <aside className="balance-preview-toolbar" aria-label="États de démonstration">
        <span>APERÇU UI · Données fictives</span>
        <div>
          {PREVIEW_STATES.map((state) => (
            <button
              aria-pressed={previewState === state.id}
              className={previewState === state.id ? 'is-selected' : ''}
              key={state.id}
              onClick={() => setPreviewState(state.id)}
              type="button"
            >
              {state.label}
            </button>
          ))}
        </div>
      </aside>
      <BalanceReports
        companyName="SARL Exemple Bénin"
        currency="XOF"
        error="Le service de rapports est temporairement indisponible."
        journals={journals}
        onRetry={() => setPreviewState('normal')}
        reports={getPreviewReports(previewState)}
        status={status}
      />
    </>
  )
}
