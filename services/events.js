// Never send the text of an enquiry, a file URL or an email address.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || location.hostname !== 'muenstudio.github.io' || typeof window.gtag !== 'function') return;
  const url = new URL(link.href);
  const eventName = url.protocol === 'mailto:' ? 'email_click'
    : url.origin === location.origin && url.hash === '#contact' ? 'service_inquiry_click'
    : url.origin === location.origin && url.pathname.startsWith('/bim-templates/') && url.pathname.endsWith('.csv') ? 'bim_template_download'
    : url.origin === location.origin && url.pathname.startsWith('/notes/') ? 'field_note_click'
    : url.origin === location.origin && location.pathname.startsWith('/notes/') && url.pathname.endsWith('.webp') ? 'note_image_open'
    : url.pathname === '/services/kayakoy-drawings.pdf' ? 'sample_pdf_click' : '';
  if (!eventName) return;
  const service = url.searchParams.get('service');
  window.gtag('event', eventName, {
    service_type: ['scan','hbim','revit','family','cadmodel','facade','training'].includes(service) ? service : 'general',
    entry_path: location.pathname,
    ...(eventName === 'bim_template_download' ? { template_name: url.pathname.split('/').pop() } : {}),
    ...(eventName === 'field_note_click' ? { note_path: url.pathname } : {})
  });
}, true);
