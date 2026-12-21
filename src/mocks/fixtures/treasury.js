export const treasuryAccounts = [
  {
    id: 'tr_bank_001',
    company_id: 'cmp_001',
    establishment_id: 'est_001',
    type: 'bank',
    name: 'Banque Principale',
    bank_name: 'Bank of Africa Benin',
    account_number: 'BJ00 0000 0000 0000',
    currency: 'XOF',
    account_id: 'acc_512',
    opening_balance: '2500000.00',
    balance: '1910000.00',
    negative_balance_alert: true,
  },
  {
    id: 'tr_cash_001',
    company_id: 'cmp_001',
    establishment_id: 'est_001',
    type: 'cash',
    name: 'Caisse Siege',
    bank_name: '',
    account_number: '',
    currency: 'XOF',
    account_id: 'acc_521',
    opening_balance: '150000.00',
    balance: '150000.00',
    negative_balance_alert: true,
  },
]

export const treasuryMovements = [
  {
    id: 'mv_001',
    company_id: 'cmp_001',
    treasury_account_id: 'tr_bank_001',
    type: 'receipt',
    amount: '250000.00',
    date: '2026-01-15',
    label: 'Encaissement client Alpha',
    reference: 'VIR-2026-002',
    party_id: 'party_cli_001',
    source_document_id: 'doc_inv_001',
    reconciliation_status: 'reconciled',
    status: 'posted',
    running_balance: '2750000.00',
    entry_id: 'ent_003',
    created_at: '2026-01-15T14:00:00Z',
  },
  {
    id: 'mv_002',
    company_id: 'cmp_001',
    treasury_account_id: 'tr_bank_001',
    type: 'disbursement',
    amount: '590000.00',
    date: '2026-01-20',
    label: 'Reglement fournisseur Beta',
    reference: 'BQ-2026-0001',
    party_id: 'party_sup_001',
    source_document_id: null,
    reconciliation_status: 'unreconciled',
    status: 'posted',
    running_balance: '1910000.00',
    entry_id: 'ent_004',
    created_at: '2026-01-20T09:00:00Z',
  },
]

export const reconciliations = [
  {
    id: 'recon_001',
    company_id: 'cmp_001',
    treasury_account_id: 'tr_bank_001',
    statement_date: '2026-01-31',
    opening_balance: '2500000.00',
    closing_balance: '1910000.00',
    matches: [{ movement_id: 'mv_001', statement_line_reference: 'RELEVE-001-L3' }],
    differences: [
      { label: 'Virement en transit', amount: '590000.00', justification: 'Emis le 30/01, non debite au releve' },
    ],
    status: 'draft',
    created_at: '2026-02-01T09:00:00Z',
  },
]

export const treasuryForecast = {
  periods: [
    { period: '2026-02', opening_balance: '1910000.00', inflows: '930000.00', outflows: '400000.00', closing_balance: '2440000.00' },
    { period: '2026-03', opening_balance: '2440000.00', inflows: '600000.00', outflows: '500000.00', closing_balance: '2540000.00' },
  ],
  accounts: treasuryAccounts,
}
