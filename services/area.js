// Lower bounds are inclusive. Apply the selected rate to the whole area.
function areaEstimate(area, rates) {
  if (!Number.isFinite(area) || area < 0.01 || area > 999999999) return null;
  let unit = rates[0][1];
  for (const [minimum, cents] of rates) {
    if (area < minimum) break;
    unit = cents;
  }
  return Math.round((area + Number.EPSILON * area) * unit);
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
    const cents = areaEstimate(area, rates);
    const lang = box.closest('[lang]')?.lang || 'en';
    const currency = new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'});
    output.textContent = cents === null ? '—' : currency.format(cents / 100);
    cta.href = '/?service=scan' + (cents === null ? '' : '&area='+area) + '#contact';
  }
  input.addEventListener('input',showFee);
  document.querySelectorAll('.lang-link').forEach(button => button.addEventListener('click',()=>queueMicrotask(showFee)));
  showFee();
}
