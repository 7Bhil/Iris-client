export const trialBalance = {
  rows: [
    { account_id: 'acc_4111', account_number: '411001', account_label: 'Clients - Alpha SARL', total_debit: '1180000.00', total_credit: '250000.00', balance_debit: '930000.00', balance_credit: '0.00' },
    { account_id: 'acc_4011', account_number: '401001', account_label: 'Fournisseurs - Beta SARL', total_debit: '590000.00', total_credit: '590000.00', balance_debit: '0.00', balance_credit: '0.00' },
    { account_id: 'acc_4451', account_number: '4451', account_label: 'TVA collectee', total_debit: '0.00', total_credit: '180000.00', balance_debit: '0.00', balance_credit: '180000.00' },
    { account_id: 'acc_4456', account_number: '4456', account_label: 'TVA deductible', total_debit: '90000.00', total_credit: '0.00', balance_debit: '90000.00', balance_credit: '0.00' },
    { account_id: 'acc_512', account_number: '512', account_label: 'Banque', total_debit: '250000.00', total_credit: '590000.00', balance_debit: '0.00', balance_credit: '340000.00' },
    { account_id: 'acc_601', account_number: '601', account_label: 'Achats de marchandises', total_debit: '500000.00', total_credit: '0.00', balance_debit: '500000.00', balance_credit: '0.00' },
    { account_id: 'acc_701', account_number: '701', account_label: 'Ventes de marchandises', total_debit: '0.00', total_credit: '1000000.00', balance_debit: '0.00', balance_credit: '1000000.00' },
  ],
  totals: { total_debit: '2610000.00', total_credit: '2610000.00', balanced: true },
}

export const auxiliaryBalance = {
  rows: [
    { account_id: 'acc_4111', account_number: '411001', account_label: 'Clients - Alpha SARL', total_debit: '1180000.00', total_credit: '250000.00', balance_debit: '930000.00', balance_credit: '0.00' },
    { account_id: 'acc_4011', account_number: '401001', account_label: 'Fournisseurs - Beta SARL', total_debit: '590000.00', total_credit: '590000.00', balance_debit: '0.00', balance_credit: '0.00' },
  ],
  totals: { total_debit: '1770000.00', total_credit: '840000.00', balanced: false },
}

export const generalLedger = {
  account: {
    id: 'acc_4111',
    company_id: 'cmp_001',
    number: '411001',
    label: 'Clients - Alpha SARL',
    account_class: '4',
    nature: 'asset',
    type: 'auxiliary_client',
    active: true,
  },
  opening_balance: '0.00',
  closing_balance: '930000.00',
  lines: [
    { entry_id: 'ent_001', entry_date: '2026-01-10', journal_code: 'VE', piece_number: 'VE-2026-0001', label: 'Facture FA-2026-001', debit: '1180000.00', credit: '0.00', running_balance: '1180000.00', attachment_count: 1 },
    { entry_id: 'ent_003', entry_date: '2026-01-15', journal_code: 'OD', piece_number: 'OD-2026-0001', label: 'Encaissement partiel client Alpha', debit: '0.00', credit: '250000.00', running_balance: '930000.00', attachment_count: 0 },
  ],
}

export const financialStatements = {
  exercise_id: 'ex_2026',
  system: 'SN',
  model_version: 'SYSCOHADA-REVISE-2017-2026.1',
  generated_at: '2026-12-21T10:00:00Z',
  warnings: [],
  statements: {
    balance_sheet: {
      assets: [
        { code: 'BH', label: 'Clients et comptes rattaches', amount: '930000.00' },
        { code: 'BQ', label: 'Banques, caisses et equivalents', amount: '2060000.00' },
      ],
      liabilities: [
        { code: 'DA', label: 'Fournisseurs et comptes rattaches', amount: '0.00' },
        { code: 'CA', label: 'Capital', amount: '2500000.00' },
      ],
      total_assets: '2990000.00',
      total_liabilities: '2990000.00',
    },
    income_statement: {
      revenue: '1000000.00',
      expenses: '500000.00',
      result: '500000.00',
    },
    cash_flow: {
      operating: '250000.00',
      investing: '0.00',
      financing: '0.00',
      net_change: '250000.00',
    },
    notes: [
      { code: 'NOTE-1', label: 'Regles et methodes comptables', content: 'Comptabilite tenue selon le SYSCOHADA revise.' },
    ],
    previous_exercise: {
      revenue: '780000.00',
      expenses: '420000.00',
      result: '360000.00',
    },
  },
}

export const executiveDashboard = {
  treasury: { available: '2060000.00', forecast: '2440000.00' },
  revenue: '1000000.00',
  expenses: '500000.00',
  provisional_result: '500000.00',
  receivables: { due: '0.00', upcoming: '930000.00' },
  payables: { due: '0.00', upcoming: '0.00' },
  top_parties: [
    { party_id: 'party_cli_001', name: 'Client Alpha SARL', amount: '1180000.00' },
    { party_id: 'party_sup_001', name: 'Fournisseur Beta SARL', amount: '590000.00' },
  ],
  monthly_series: [
    { month: '2026-01', revenue: '1000000.00', expenses: '500000.00' },
    { month: '2026-02', revenue: '750000.00', expenses: '480000.00' },
    { month: '2026-03', revenue: '890000.00', expenses: '510000.00' },
  ],
  alerts: [
    { type: 'invoice_overdue', severity: 'warning', message: '1 facture echeance proche', target: '/tiers/factures' },
    { type: 'closing_pending', severity: 'info', message: 'Cloture de periode non lancee', target: '/cloture' },
  ],
}

export const accountingDashboard = {
  pending_entries: 1,
  missing_attachments: 1,
  unlettered_lines: 1,
  suspense_accounts: 0,
  unreconciled_banks: 1,
  closing_progress: {
    total: 8,
    completed: 5,
    percent: 62.5,
    tasks: [
      { label: 'Rapprochement bancaire', status: 'todo', target: '/tresorerie/rapprochement' },
      { label: 'Lettrage clients', status: 'todo', target: '/tiers/lettrage' },
      { label: 'Revue des immobilisations', status: 'done', target: '/immobilisations' },
    ],
  },
}

export const closingChecklist = {
  exercise_id: 'ex_2026',
  can_close: false,
  controls: [
    { id: 'ctrl_1', cycle: 'treasury', label: 'Banques rapprochees', status: 'blocked', blocking: true, detail: '1 compte bancaire non rapproche.', target: '/tresorerie/rapprochement' },
    { id: 'ctrl_2', cycle: 'receivables', label: 'Clients lettres', status: 'warning', blocking: false, detail: '1 ligne client non lettree.', target: '/tiers/lettrage' },
    { id: 'ctrl_3', cycle: 'payables', label: 'Fournisseurs lettres', status: 'ok', blocking: false, detail: 'Aucun ecart.', target: '/tiers/lettrage' },
    { id: 'ctrl_4', cycle: 'fixed_assets', label: 'Amortissements calcules', status: 'ok', blocking: false, detail: 'Plan a jour.', target: '/immobilisations' },
    { id: 'ctrl_5', cycle: 'inventories', label: 'Ecritures d\'inventaire saisies', status: 'todo', blocking: false, detail: 'Aucune ecriture d\'inventaire requise sur la periode.', target: '/cloture/inventaire' },
  ],
}

export const inventoryEntries = []
