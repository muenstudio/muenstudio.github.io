// Never send the text of an enquiry, a file URL or an email address.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || location.hostname !== 'muenstudio.github.io' || typeof window.gtag !== 'function') return;
  const url = new URL(link.href);
  const eventName = url.protocol === 'mailto:' ? 'email_click'
    : url.origin === location.origin && url.hash === '#contact' ? 'service_inquiry_click'
    : url.pathname === '/services/kayakoy-drawings.pdf' ? 'sample_pdf_click' : '';
  if (!eventName) return;
  const service = url.searchParams.get('service');
  window.gtag('event', eventName, {
    service_type: ['scan','hbim','revit','family','cadmodel','facade','training'].includes(service) ? service : 'general',
    entry_path: location.pathname
  });
}, true);
const slider = document.querySelector('#compare');
if (slider) {
  const update = () => {
    document.querySelector('.compare').style.setProperty('--cut', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% point cloud, ' + (100-slider.value) + '% wireframe');
  };
  slider.addEventListener('input', update);
  update();
}
