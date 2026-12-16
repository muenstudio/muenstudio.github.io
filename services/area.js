// Interpolate the total fee, so that more floor area never costs less.
function areaEstimate(area, rates) {
  if (!Number.isFinite(area) || area < 0.01 || area > 999999999) return null;
  if (area <= rates[0][0]) return rates[0][0] * rates[0][1];
  let previous = rates[0];
  for (const point of rates.slice(1)) {
    if (area <= point[0]) {
      const start = previous[0] * previous[1];
      const end = point[0] * point[1];
      return Math.round(start + (end - start) * (area - previous[0]) / (point[0] - previous[0]));
    }
    previous = point;
  }
  return Math.round(area * previous[1]);
}
if (typeof module !== 'undefined') module.exports = areaEstimate;
if (typeof document !== 'undefined') {
  const box = document.querySelector('.area-fee');
  const input = box.querySelector('input');
  const output = box.querySelector('output');
  const cta = box.querySelector('a');
  const rates = Array.from(box.querySelectorAll('tr[data-area]'), row =>
    [Number(row.dataset.area),Number(row.dataset.cents)]);
  function showFee() {
    const area = input.valueAsNumber;
    const cents = areaEstimate(area,rates);
    const lang = box.closest('[lang]')?.lang || 'en';
    const currency = new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'});
    output.textContent = cents === null ? '—' :
      currency.format(cents/100) + (area <= rates[0][0] ? '' : ' · ≈ ' + currency.format(cents/area/100) + '/m²');
    cta.href = '/?service=scan' + (cents === null ? '' : '&area='+area) + '#contact';
  }
  input.addEventListener('input',showFee);
  document.querySelectorAll('.lang-link').forEach(button => button.addEventListener('click',()=>queueMicrotask(showFee)));
  showFee();
}
