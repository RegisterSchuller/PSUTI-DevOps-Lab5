export function period(from, to) {
  if (!from || !to || from > to) throw Error('Проверьте даты начала и окончания периода.')
  const next = new Date(to + 'T00:00:00Z')
  next.setUTCDate(next.getUTCDate() + 1)
  return new URLSearchParams({
    group_by: 'artist',
    booked_from: from + 'T00:00:00+03:00',
    booked_to: next.toISOString().slice(0, 10) + 'T00:00:00+03:00'
  })
}

export function ranking(data) {
  if (!Array.isArray(data) || !data.every(row => typeof row?.group_label === 'string'
      && ['revenue_rub', 'reservation_count', 'sold_tickets'].every(k =>
        Number.isSafeInteger(row[k]) && row[k] >= 0))) throw Error('Неожиданный формат ответа сервера.')
  const rows = data.filter(row => row.reservation_count > 0)
  rows.sort((a, b) => b.revenue_rub - a.revenue_rub ||
    a.group_label.localeCompare(b.group_label, 'ru'))
  const sum = key => rows.reduce((acc, row) => acc + row[key], 0)
  const total = sum('revenue_rub')
  let rank = 0
  return {
    total, tickets: sum('sold_tickets'), count: sum('reservation_count'),
    artists: rows.map((row, i) => {
      if (!i || rows[i-1].revenue_rub !== row.revenue_rub) rank = i + 1
      return { ...row, rank, share: total ? 100 * row.revenue_rub / total : 0 }
    })
  }
}
