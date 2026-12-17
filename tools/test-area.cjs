const assert = require('node:assert/strict')
const fee = require('../services/area.js')
for (const file of ['index.html', 'scan-to-bim/index.html','scan-to-bim-calculator/index.html']) {
  const html = require('node:fs').readFileSync(file, 'utf8')
  const rows = [...html.matchAll(/data-area="(\d+)" data-cents="(\d+)".*?<td>€([\d.]+)\/m²/g)]
  const rates = rows.map(m => [+m[1], +m[2]])
  assert.deepEqual(rates, [[0,90],[500,70],[2000,40],[10000,30]])
  for (const row of rows) assert.equal(+row[3] * 100, +row[2])
  assert(!html.includes('data-mid-cents') && !html.includes('area.4"'))
  for (const n of [NaN,-1,0,Infinity,1000000000]) assert.equal(fee(n,rates),null)
  for (const [area,cents] of [[0.01,1],[124.5,11205],[499.99,44999],[500,35000],
    [500.01,35001],[1999.99,139999],[2000,80000],[2000.01,80000],
    [5000,200000],[9999.99,400000],[10000,300000],[10001,300030],[50000,1500000]]) {
    assert.equal(fee(area,rates),cents, file + ' ' + area)
  }
}
console.log('Three tables, four rates, boundary values and invalid inputs verified')
