import test from 'node:test'
import assert from 'node:assert/strict'
import { period, ranking } from '../frontend/rating.mjs'

const row = (group_label, revenue_rub, reservation_count = 1) =>
  ({ group_label, revenue_rub, reservation_count, sold_tickets: reservation_count })

test('Рейтинг, доли и исключение групп только с отменами', () => {
  const report = ranking([row('А', 25), row('Б', 75), row('В', 0, 0)])
  assert.equal(report.total, 100)
  assert.deepEqual(report.artists.map(a => [a.group_label, a.share]), [['Б', 75], ['А', 25]])
})
test('Одинаковая выручка даёт общее место', () => {
  assert.deepEqual(ranking([row('А', 4), row('Б', 4), row('В', 1)]).artists.map(a => a.rank), [1,1,3])
})
test('Пустой период и бесплатные брони', () => {
  assert.equal(ranking([]).artists.length, 0)
  assert.equal(ranking([row('А', 0)]).artists[0].share, 0)
})
test('Последний день включён, переход через границу года', () => {
  const params = period('2026-12-31', '2026-12-31')
  assert.equal(params.get('booked_from'), '2026-12-31T00:00:00+03:00')
  assert.equal(params.get('booked_to'), '2027-01-01T00:00:00+03:00')
})
test('Ошибки ввода и формата', () => {
  assert.throws(() => period('2027-03-01', '2027-02-01'))
  assert.throws(() => ranking([{}]))
})
