import assert from 'node:assert/strict'
import { ranking, period } from '../frontend/rating.mjs'

const host = 'http://127.0.0.1:8080'
async function query(group) {
  const params = period('2027-02-01', '2027-03-31')
  params.set('group_by', group)
  const response = await fetch(host + '/api/v1/analytics/reservations?' + params)
  assert.ok(response.ok, await response.clone().text())
  return (await response.json()).data
}
const report = ranking(await query('artist'))
const [all] = await query('none')
console.log(report)
assert.ok(report.total > 0)
assert.equal(report.total, all.revenue_rub)
assert.equal(report.count, all.reservation_count)
assert.equal(report.tickets, all.sold_tickets)
assert.ok(Math.abs(report.artists.reduce((s,a) => s+a.share, 0) - 100) < 1e-8)
assert.match((await fetch(host + '/rating.mjs')).headers.get('content-type'), /javascript/)
