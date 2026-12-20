import { period, ranking } from './rating.mjs'

const $ = selector => document.querySelector(selector)
const number = value => value.toLocaleString('ru-RU')
const date = value => value.split('-').reverse().join('.')
const percent = value => value > 0 && value < 0.005 ? '<0,01 %' :
  value.toLocaleString('ru-RU', {maximumFractionDigits: 2}) + ' %'
let rows = []

function draw() {
  const query = $('#search').value.trim().toLocaleLowerCase('ru')
  const body = $('tbody')
  body.replaceChildren()
  for (const row of rows) {
    if (!row.group_label.toLocaleLowerCase('ru').includes(query)) continue
    const tr = body.insertRow()
    tr.insertCell().textContent = row.rank
    tr.insertCell().textContent = row.group_label
    const tickets = tr.insertCell()
    tickets.className = 'extra'
    tickets.textContent = number(row.sold_tickets)
    tr.insertCell().textContent = number(row.revenue_rub) + ' ₽'
    const share = tr.insertCell()
    const bar = document.createElement('span')
    bar.className = 'bar'
    bar.style.setProperty('--share', row.share + '%')
    share.append(bar, percent(row.share))
  }
  $('#empty').hidden = !!body.rows.length
}

async function load() {
  const from = $('#from').value
  const to = $('#to').value
  $('#result').hidden = true
  $('#state').textContent = 'Загружаем бронирования…'
  $('form').inert = true
  try {
    const params = period(from, to)
    const res = await fetch('/api/v1/analytics/reservations?' + params, {
      signal: AbortSignal.timeout(15000), cache: 'no-store'
    })
    if (!res.ok) throw Error('Сервер вернул ошибку ' + res.status + '. Проверьте период и состояние контейнеров.')
    const report = ranking((await res.json()).data)
    rows = report.artists
    if (!rows.length) {
      $('#state').textContent = 'Нет подтверждённых бронирований за этот период. Выберите другие даты или нажмите «Пример периода».'
      return
    }
    $('#state').textContent = ''
    $('#total').textContent = number(report.total) + ' ₽'
    $('#count').textContent = number(report.count)
    $('#tickets').textContent = number(report.tickets)
    $('#artists').textContent = 'Артистов в рейтинге: ' + rows.length
    $('#range').textContent = date(from) + ' — ' + date(to)
    $('#search').value = ''
    draw()
    $('#result').hidden = false
  } catch (error) {
    $('#state').textContent = error.name === 'Error' ? error.message :
      'Не удалось получить данные. Проверьте Docker Compose и откройте приложение через http://localhost:8080.'
  } finally {
    $('form').inert = false
  }
}
function sample() {
  $('#from').value = '2027-02-01'
  $('#to').value = '2027-03-31'
  load()
}
$('form').onsubmit = event => { event.preventDefault(); load() }
$('#sample').onclick = sample
$('#search').oninput = draw
sample()
