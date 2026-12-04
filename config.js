/* Site config: the one place to change prices, availability and the chat webhook.
 *
 * services  - every "from" price on the page, and the list the estimate uses.
 *             Change a number here and it updates the service cards and the
 *             calculator together.
 * quote     - how the estimate range is worked out: scope and timeline
 *             multipliers, and how far above the low end the high end sits.
 * available / availableFrom - the availability pill under the hero buttons.
 * supportWebhook - the n8n chat webhook URL. Empty means the chat shows the
 *             email and WhatsApp links and never pretends to answer.
 */
window.SITE_CONFIG = {
  supportWebhook: '',
  available: true,
  availableFrom: 'December',
  services: [
    { id: 'brand',      name: 'Brand identity',                      from: 6000 },
    { id: 'social',     name: 'Social media pack, 12 posts a month',  from: 3500 },
    { id: 'onepage',    name: 'One-page website',                     from: 8000 },
    { id: 'landing',    name: 'Landing page',                         from: 5000 },
    { id: 'video',      name: 'Video and reels editing',              from: 2500 },
    { id: 'automation', name: 'n8n automation setup',                 from: 5000 }
  ],
  quote: {
    scopes: [
      { label: 'Small',    note: 'one piece',      factor: 1 },
      { label: 'Standard', note: 'a few pieces',   factor: 1.6 },
      { label: 'Large',    note: 'a full set',     factor: 2.4 }
    ],
    timelines: [
      { label: 'Flexible', note: 'three weeks or more', factor: 1 },
      { label: 'Normal',   note: 'one to two weeks',    factor: 1.15 },
      { label: 'Rush',     note: 'under a week',        factor: 1.4 }
    ],
    spread: 1.35
  }
};
