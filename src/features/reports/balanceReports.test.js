import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let BalanceReports

before(async () => {
  server = await createServer({
    configFile: `${process.cwd()}\\vite.config.js`,
    server: { middlewareMode: true },
    appType: 'custom',
  })
  ;({ default: BalanceReports } = await server.ssrLoadModule('/src/features/reports/BalanceReports.jsx'))
})

after(async () => {
  await server?.close()
})

function renderReport(props) {
  return renderToStaticMarkup(React.createElement(BalanceReports, props))
}

test('la balance normale affiche les totaux, la devise et les colonnes attendues', () => {
  const html = renderReport({
    currency: 'XOF',
    reports: {
      general: {
        rows: [{
          account_id: 'acc_411',
          account_number: '411001',
          account_label: 'Client Alpha',
          total_debit: '100000.00',
          total_credit: '40000.00',
          balance_debit: '60000.00',
          balance_credit: '0.00',
        }],
        totals: {
          total_debit: '100000.00',
          total_credit: '100000.00',
          balance_debit: '60000.00',
          balance_credit: '60000.00',
        },
      },
    },
  })

  assert.match(html, /Balance équilibrée/)
  assert.match(html, /Client Alpha/)
  assert.match(html, /Total débit/)
  assert.match(html, /Solde créditeur/)
  assert.match(html, /Écritures comptabilisées uniquement/)
})

test('un déséquilibre affiche l’écart exact et l’action vers les écritures', () => {
  const html = renderReport({
    reports: {
      general: {
        rows: [],
        totals: { total_debit: '500.00', total_credit: '450.00' },
      },
    },
    onOpenEntries: () => {},
  })

  assert.match(html, /Déséquilibre détecté : écart de 50 XOF/)
  assert.match(html, /Voir les écritures concernées/)
})

test('les états de chargement, vide et erreur affichent des messages distincts', () => {
  const loading = renderReport({ status: 'loading' })
  const empty = renderReport({ status: 'success' })
  const error = renderReport({ status: 'error', error: 'Service indisponible' })

  assert.match(loading, /Calcul de la balance en cours/)
  assert.match(empty, /Aucune écriture comptabilisée/)
  assert.match(error, /Service indisponible/)
  assert.match(error, /Impossible de charger la balance/)
})
