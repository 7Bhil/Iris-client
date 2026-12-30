import assert from 'node:assert/strict'
import test from 'node:test'
import { formatDecimal, getBalanceCheck, isZeroDecimal } from './balanceUtils.js'

test('le contrôle compare exactement les nombres décimaux, y compris les grandes valeurs', () => {
  assert.deepEqual(getBalanceCheck('9007199254740993.00', '9007199254740993.00'), {
    balanced: true,
    difference: '0',
  })
  assert.deepEqual(getBalanceCheck('9007199254740993.01', '9007199254740993.00'), {
    balanced: false,
    difference: '0.01',
  })
})

test('le formatage monétaire préserve la précision décimale', () => {
  assert.equal(formatDecimal('1180000.00', 'XOF'), '1 180 000')
  assert.equal(formatDecimal('123456789012345.67', 'EUR'), '123 456 789 012 345,67')
  assert.equal(isZeroDecimal('0.000'), true)
})

test('les nombres décimaux invalides sont rejetés au lieu d’être affichés comme zéro', () => {
  assert.throws(() => formatDecimal('1,25', 'EUR'), /Montant décimal invalide/)
  assert.throws(() => getBalanceCheck(1, '1.00'), /chaînes décimales/)
})
