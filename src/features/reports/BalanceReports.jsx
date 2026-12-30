import { useState } from 'react'
import {
  formatDecimal,
  getBalanceCheck,
  isZeroDecimal,
} from './balanceUtils.js'
import './balance-reports.css'

const EMPTY_REPORT = { rows: [] }
const REPORT_TABS = [
  { id: 'general', label: 'Générale' },
  { id: 'clients', label: 'Clients' },
  { id: 'suppliers', label: 'Fournisseurs' },
]
const CLASSES = ['1', '2', '3', '4', '5', '6', '7']

function defaultFilters() {
  const year = new Date().getFullYear()
  return { from: `${year}-01-01`, to: `${year}-12-31`, accountClass: '', journalId: '', search: '' }
}

function readFiltersFromUrl() {
  const filters = defaultFilters()
  if (typeof window === 'undefined') return filters

  const params = new URLSearchParams(window.location.search)
  return {
    from: params.get('from') || filters.from,
    to: params.get('to') || filters.to,
    accountClass: params.get('class') || '',
    journalId: params.get('journal_id') || '',
    search: params.get('q') || '',
  }
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day
}

function formatCell(value, currency) {
  if (value === undefined || value === null) return 'Non fourni'
  return isZeroDecimal(value) ? '—' : formatDecimal(value, currency)
}

function TableSkeleton() {
  return (
    <div className="balance-skeleton" role="status" aria-label="Chargement de la balance">
      <p>Calcul de la balance en cours…</p>
      {Array.from({ length: 5 }, (_, index) => (
        <div className="balance-skeleton-row" key={index}>
          <span />
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  )
}

function ReportTable({ rows, totals, currency, onOpenAccount, caption }) {
  return (
    <div className="balance-table-scroll">
      <table className="balance-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">N° compte</th>
            <th scope="col">Intitulé</th>
            <th scope="col" className="balance-number">Total débit</th>
            <th scope="col" className="balance-number">Total crédit</th>
            <th scope="col" className="balance-number">Solde débiteur</th>
            <th scope="col" className="balance-number">Solde créditeur</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.account_id || row.account_number}>
              <th scope="row" className="balance-account">
                {onOpenAccount ? (
                  <button
                    className="balance-account-link"
                    onClick={() => onOpenAccount(row.account_id, row)}
                    type="button"
                  >
                    {row.account_number}
                  </button>
                ) : row.account_number}
              </th>
              <td data-label="Intitulé">{row.account_label}</td>
              <td data-label="Total débit" className="balance-number">{formatCell(row.total_debit, currency)}</td>
              <td data-label="Total crédit" className="balance-number">{formatCell(row.total_credit, currency)}</td>
              <td data-label="Solde débiteur" className="balance-number">{formatCell(row.balance_debit, currency)}</td>
              <td data-label="Solde créditeur" className="balance-number">{formatCell(row.balance_credit, currency)}</td>
            </tr>
          ))}
        </tbody>
        {totals && (
          <tfoot>
            <tr>
              <th scope="row" colSpan="2">Totaux</th>
              <td className="balance-number" data-label="Total débit">{formatCell(totals.total_debit, currency)}</td>
              <td className="balance-number" data-label="Total crédit">{formatCell(totals.total_credit, currency)}</td>
              <td className="balance-number" data-label="Solde débiteur">{formatCell(totals.balance_debit, currency)}</td>
              <td className="balance-number" data-label="Solde créditeur">{formatCell(totals.balance_credit, currency)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}

function EmptyState({ onReset }) {
  return (
    <div className="balance-empty">
      <h2>Aucune écriture comptabilisée</h2>
      <p>Aucun mouvement ne correspond à la période et aux filtres choisis.</p>
      <button className="balance-button balance-button-secondary" onClick={onReset} type="button">
        Réinitialiser les filtres
      </button>
    </div>
  )
}

export default function BalanceReports({
  companyName = 'Société',
  currency = 'XOF',
  reports = {},
  journals = [],
  status = 'success',
  error,
  onApplyFilters,
  onExport,
  onRetry,
  onOpenEntries,
  onOpenAccount,
}) {
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window === 'undefined') return 'general'
    const tab = new URLSearchParams(window.location.search).get('tab')
    return REPORT_TABS.some((item) => item.id === tab) ? tab : 'general'
  })
  const [filters, setFilters] = useState(readFiltersFromUrl)
  const [appliedFilters, setAppliedFilters] = useState(readFiltersFromUrl)
  const [validationError, setValidationError] = useState('')

  const generalReport = reports.general || reports.trialBalance || EMPTY_REPORT
  const auxiliaryReport = reports.auxiliary || reports.auxiliaryBalance || EMPTY_REPORT
  const currentReport = activeTab === 'general'
    ? generalReport
    : reports[activeTab] || {
      ...auxiliaryReport,
      rows: (auxiliaryReport.rows || []).filter((row) => (
        activeTab === 'clients'
          ? row.account_number?.startsWith('411')
          : row.account_number?.startsWith('401')
      )),
      totals: undefined,
    }
  const rows = currentReport.rows || []
  const dateRangeLabel = `${appliedFilters.from.split('-').reverse().join('/')} au ${appliedFilters.to.split('-').reverse().join('/')}`
  const balanceCheck = activeTab === 'general' && currentReport.totals
    ? getBalanceCheck(currentReport.totals.total_debit, currentReport.totals.total_credit)
    : null

  function updateUrl(nextFilters, nextTab = activeTab) {
    if (typeof window === 'undefined') return

    const params = new URLSearchParams(window.location.search)
    params.set('from', nextFilters.from)
    params.set('to', nextFilters.to)
    params.set('tab', nextTab)
    if (nextFilters.accountClass) params.set('class', nextFilters.accountClass)
    else params.delete('class')
    if (nextFilters.journalId) params.set('journal_id', nextFilters.journalId)
    else params.delete('journal_id')
    if (nextFilters.search) params.set('q', nextFilters.search)
    else params.delete('q')

    const query = params.toString()
    window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`)
  }

  function applyFilters(event) {
    event.preventDefault()
    if (!isValidDate(filters.from) || !isValidDate(filters.to) || filters.from > filters.to) {
      setValidationError('Vérifiez les dates : la date de début doit précéder la date de fin.')
      return
    }
    if (filters.search.length > 100) {
      setValidationError('La recherche ne peut pas dépasser 100 caractères.')
      return
    }
    if (filters.accountClass && !CLASSES.includes(filters.accountClass)) {
      setValidationError('La classe comptable sélectionnée est invalide.')
      return
    }
    if (filters.journalId && journals.length && !journals.some((journal) => journal.id === filters.journalId)) {
      setValidationError('Le journal sélectionné est invalide.')
      return
    }

    setValidationError('')
    setAppliedFilters(filters)
    updateUrl(filters)
    onApplyFilters?.({ ...filters, tab: activeTab })
  }

  function resetFilters() {
    const nextFilters = defaultFilters()
    setFilters(nextFilters)
    setAppliedFilters(nextFilters)
    setValidationError('')
    updateUrl(nextFilters)
    onApplyFilters?.({ ...nextFilters, tab: activeTab })
  }

  function selectTab(tab) {
    setActiveTab(tab)
    updateUrl(appliedFilters, tab)
    onApplyFilters?.({ ...appliedFilters, tab })
  }

  const viewLabel = activeTab === 'general'
    ? 'Balance générale'
    : `Balance auxiliaire ${activeTab === 'clients' ? 'clients' : 'fournisseurs'}`
  const hasRows = status === 'success' && rows.length > 0
  const totals = currentReport.totals

  return (
    <main className="balance-page">
      <div className="balance-content">
        <div className="balance-heading">
          <div>
            <p className="balance-breadcrumb">Comptabilité <span aria-hidden="true">›</span> Consultation <span aria-hidden="true">›</span> {companyName}</p>
            <h1>{viewLabel}</h1>
          </div>
          <div className="balance-export-actions" aria-label="Exporter la balance">
            {[
              { format: 'pdf', label: 'Exporter en PDF' },
              { format: 'xlsx', label: 'Exporter en Excel' },
              { format: 'csv', label: 'Exporter en CSV' },
            ].map(({ format, label }) => (
              <button
                className={`balance-button ${format === 'xlsx' ? 'balance-button-primary' : 'balance-button-secondary'}`}
                disabled={!onExport || status !== 'success'}
                key={format}
                onClick={() => onExport?.({ format, filters: appliedFilters, tab: activeTab })}
                title={!onExport ? 'L’export sera disponible après raccordement au service de rapports.' : undefined}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <nav className="balance-tabs" aria-label="Type de balance">
          {REPORT_TABS.map((tab) => (
            <button
              aria-current={activeTab === tab.id ? 'page' : undefined}
              className={`balance-tab${activeTab === tab.id ? ' is-active' : ''}`}
              key={tab.id}
              onClick={() => selectTab(tab.id)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <form className="balance-filters" onSubmit={applyFilters}>
          <label className="balance-field">
            <span>Du</span>
            <input
              aria-label="Date de début"
              onChange={(event) => setFilters({ ...filters, from: event.target.value })}
              type="date"
              value={filters.from}
            />
          </label>
          <label className="balance-field">
            <span>Au</span>
            <input
              aria-label="Date de fin"
              onChange={(event) => setFilters({ ...filters, to: event.target.value })}
              type="date"
              value={filters.to}
            />
          </label>
          {activeTab === 'general' ? (
            <label className="balance-field">
              <span>Classe</span>
              <select
                onChange={(event) => setFilters({ ...filters, accountClass: event.target.value })}
                value={filters.accountClass}
              >
                <option value="">Toutes les classes</option>
                {CLASSES.map((accountClass) => <option key={accountClass} value={accountClass}>Classe {accountClass}</option>)}
              </select>
            </label>
          ) : (
            <label className="balance-field balance-field-search">
              <span>Rechercher un tiers</span>
              <input
                autoComplete="off"
                maxLength={100}
                onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                placeholder="Nom ou numéro de compte"
                type="search"
                value={filters.search}
              />
            </label>
          )}
          <label className="balance-field">
            <span>Journal</span>
            <select
              onChange={(event) => setFilters({ ...filters, journalId: event.target.value })}
              value={filters.journalId}
            >
              <option value="">Tous les journaux</option>
              {journals.map((journal) => (
                <option key={journal.id} value={journal.id}>{journal.code} · {journal.label}</option>
              ))}
            </select>
          </label>
          <button className="balance-button balance-button-dark" disabled={status === 'loading'} type="submit">
            Appliquer
          </button>
          {validationError && <p className="balance-validation-error" role="alert">{validationError}</p>}
        </form>

        {status === 'loading' && <TableSkeleton />}

        {status === 'error' && (
          <section className="balance-state balance-state-error" role="alert">
            <div>
              <h2>Impossible de charger la balance</h2>
              <p>{typeof error === 'string' ? error : error?.message || 'Une erreur est survenue. Vos filtres sont conservés.'}</p>
            </div>
            {onRetry && <button className="balance-button balance-button-primary" onClick={onRetry} type="button">Réessayer</button>}
          </section>
        )}

        {status === 'success' && activeTab === 'general' && balanceCheck && (
          <section className={`balance-notice ${balanceCheck.balanced ? 'is-success' : 'is-error'}`} aria-live="polite">
            <span className="balance-notice-icon" aria-hidden="true">{balanceCheck.balanced ? '✓' : '!'}</span>
            <div>
              <h2>{balanceCheck.balanced ? 'Balance équilibrée' : `Déséquilibre détecté : écart de ${formatDecimal(balanceCheck.difference, currency)} ${currency}`}</h2>
              <p>
                Total débit : {formatDecimal(totals.total_debit, currency)} {currency}
                {' · '}
                Total crédit : {formatDecimal(totals.total_credit, currency)} {currency}
              </p>
            </div>
            {!balanceCheck.balanced && (
              onOpenEntries ? (
                <button className="balance-button balance-button-danger" onClick={() => onOpenEntries({ filters: appliedFilters, report: currentReport })} type="button">
                  Voir les écritures concernées
                </button>
              ) : (
                <span className="balance-notice-unavailable">Détail des écritures non disponible</span>
              )
            )}
          </section>
        )}

        {status === 'success' && activeTab !== 'general' && (
          <section className="balance-notice is-neutral">
            <span className="balance-notice-icon" aria-hidden="true">i</span>
            <div>
              <h2>{activeTab === 'clients' ? 'Comptes auxiliaires clients · compte collectif 411' : 'Comptes auxiliaires fournisseurs · compte collectif 401'}</h2>
              <p>
                {currentReport.reconciliation
                  ? currentReport.reconciliation.message
                  : 'La concordance avec le compte collectif doit être fournie par le service de rapports.'}
              </p>
            </div>
          </section>
        )}

        {status === 'success' && !hasRows && (
          <EmptyState onReset={resetFilters} />
        )}

        {hasRows && (
          <>
            <ReportTable
              caption={`${viewLabel} du ${dateRangeLabel} · ${currency}`}
              currency={currency}
              onOpenAccount={onOpenAccount}
              rows={rows}
              totals={totals}
            />
            <p className="balance-footnote">Montants en {currency} · Écritures comptabilisées uniquement</p>
          </>
        )}
      </div>
    </main>
  )
}
