// Per-partner settings. Everything a new partner page needs to change lives here.
const CONFIG = {
  partner: 'exposcale',
  partnerName: 'Exposcale',
  partnerWhopUrl: 'https://whop.com',
  // YouTube / Vimeo / Loom embed URL. Empty shows the placeholder poster.
  vslEmbedUrl: '',
  // HubSpot Meetings link (e.g. https://meetings.hubspot.com/<name>). Empty shows the placeholder.
  bookingUrl: '',
  // Endpoint that writes the lead to HubSpot. Empty = demo mode (saved in this browser only).
  submitUrl: '',
};

const COUNTRIES = [
  ['US', '1', '🇺🇸'], ['GB', '44', '🇬🇧'], ['CA', '1', '🇨🇦'], ['AU', '61', '🇦🇺'], ['NZ', '64', '🇳🇿'],
  ['IE', '353', '🇮🇪'], ['DE', '49', '🇩🇪'], ['FR', '33', '🇫🇷'], ['ES', '34', '🇪🇸'], ['IT', '39', '🇮🇹'],
  ['PT', '351', '🇵🇹'], ['NL', '31', '🇳🇱'], ['BE', '32', '🇧🇪'], ['LU', '352', '🇱🇺'], ['CH', '41', '🇨🇭'],
  ['AT', '43', '🇦🇹'], ['SE', '46', '🇸🇪'], ['NO', '47', '🇳🇴'], ['DK', '45', '🇩🇰'], ['FI', '358', '🇫🇮'],
  ['PL', '48', '🇵🇱'], ['CZ', '420', '🇨🇿'], ['HU', '36', '🇭🇺'], ['RO', '40', '🇷🇴'], ['BG', '359', '🇧🇬'],
  ['GR', '30', '🇬🇷'], ['HR', '385', '🇭🇷'], ['RS', '381', '🇷🇸'], ['CY', '357', '🇨🇾'], ['MT', '356', '🇲🇹'],
  ['AD', '376', '🇦🇩'], ['EE', '372', '🇪🇪'], ['LV', '371', '🇱🇻'], ['LT', '370', '🇱🇹'], ['TR', '90', '🇹🇷'],
  ['AE', '971', '🇦🇪'], ['SA', '966', '🇸🇦'], ['IL', '972', '🇮🇱'], ['IN', '91', '🇮🇳'], ['SG', '65', '🇸🇬'],
  ['HK', '852', '🇭🇰'], ['PH', '63', '🇵🇭'], ['MY', '60', '🇲🇾'], ['ID', '62', '🇮🇩'], ['TH', '66', '🇹🇭'],
  ['JP', '81', '🇯🇵'], ['KR', '82', '🇰🇷'], ['ZA', '27', '🇿🇦'], ['NG', '234', '🇳🇬'], ['BR', '55', '🇧🇷'],
  ['MX', '52', '🇲🇽'], ['AR', '54', '🇦🇷'], ['CO', '57', '🇨🇴'], ['CL', '56', '🇨🇱'],
];

const REVENUE_LABELS = {
  '0': 'Just getting started ($0)',
  under_10k: 'Under $10k',
  '10k_50k': '$10k – $50k',
  '50k_100k': '$50k – $100k',
  '100k_500k': '$100k – $500k',
  '500k_plus': '$500k+',
};

document.documentElement.classList.add('js');

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const params = new URLSearchParams(location.search);

// Partner badge link
$$('[data-partner-link]').forEach((a) => { a.href = CONFIG.partnerWhopUrl; });

// Reveal on scroll
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach((el) => revealObserver.observe(el));

// VSL
const vslFrame = $('[data-vsl]');
$('.vsl-play').addEventListener('click', () => {
  if (CONFIG.vslEmbedUrl) {
    const sep = CONFIG.vslEmbedUrl.includes('?') ? '&' : '?';
    vslFrame.innerHTML = `<iframe src="${CONFIG.vslEmbedUrl}${sep}autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Video"></iframe>`;
    return;
  }
  if ($('.vsl-toast', vslFrame)) return;
  const toast = document.createElement('div');
  toast.className = 'vsl-toast';
  toast.textContent = 'Video placeholder: add vslEmbedUrl in app.js';
  vslFrame.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
});

// Fee leak: 1% of a year of sales at the chosen monthly revenue
const leakRev = $('[data-leak-rev]');
const leakOut = $('[data-leak-out]');
leakRev.addEventListener('change', () => {
  leakOut.textContent = `$${(Number(leakRev.value) * 12 * 0.01).toLocaleString('en-US')}`;
  leakOut.classList.remove('bump');
  void leakOut.offsetWidth;
  leakOut.classList.add('bump');
  setTimeout(() => leakOut.classList.remove('bump'), 260);
});

// Sticky mobile CTA: shown once the hero CTA scrolls away, hidden while the form is on screen
const mobileCta = $('[data-mobile-cta]');
const visible = { hero: true, apply: false };
let submitted = false;
const ctaObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => { visible[e.target.dataset.watch] = e.isIntersecting; });
  mobileCta.classList.toggle('is-shown', !submitted && !visible.hero && !visible.apply);
});
$('.hero-ctas').dataset.watch = 'hero';
$('#apply').dataset.watch = 'apply';
ctaObserver.observe($('.hero-ctas'));
ctaObserver.observe($('#apply'));

// ── Intake form ──────────────────────────────────────────────────────────────
const form = $('[data-intake]');
const card = $('[data-form-card]');
const steps = $$('.q', form);
const backBtn = $('[data-back]', form);
const nextBtn = $('[data-next]', form);
const nextLabel = $('[data-next-label]', form);
const stepLabel = $('[data-step-label]');
const progress = $('[data-progress]');
const ccSelect = $('[data-cc]');
const siteInput = $('[data-site]');
const noSite = $('[data-no-site]');
const field = (name) => form.elements.namedItem(name);
let current = 0;

const guessRegion = () => {
  const lang = navigator.languages?.find((l) => l.includes('-')) || navigator.language || '';
  const region = lang.split('-')[1]?.toUpperCase();
  return COUNTRIES.some(([iso]) => iso === region) ? region : 'US';
};
const defaultRegion = guessRegion();
COUNTRIES.forEach(([iso, code, flag]) => {
  const opt = new Option(`${flag} +${code}`, `${iso}:${code}`);
  if (iso === defaultRegion) opt.selected = true;
  ccSelect.add(opt);
});

noSite.addEventListener('change', () => {
  siteInput.disabled = noSite.checked;
  if (noSite.checked) { siteInput.value = ''; clearError(steps[current]); }
  else siteInput.focus();
});

const firstName = (name) => name.trim().split(/\s+/)[0] || 'there';

function normalizePhone(raw, code) {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) return `+${cleaned.slice(1).replace(/\D/g, '')}`;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;
  return `+${code}${cleaned.replace(/^0+/, '')}`;
}

function normalizeWebsite(raw) {
  const value = raw.trim().replace(/\s+/g, '');
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!url.hostname.includes('.') || url.hostname.endsWith('.')) return null;
    return url.href.replace(/\/$/, '');
  } catch {
    return null;
  }
}

const validators = {
  name: () => {
    const v = field('name').value.trim();
    return v.length >= 2 ? null : 'Please enter your name.';
  },
  email: () => {
    const v = field('email').value.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : 'Please enter a valid email address.';
  },
  whatsapp: () => {
    const code = ccSelect.value.split(':')[1];
    const digits = normalizePhone(field('whatsapp').value, code).replace(/\D/g, '');
    return digits.length >= 8 && digits.length <= 15 ? null : 'Please enter a valid WhatsApp number.';
  },
  website: () => {
    if (noSite.checked) return null;
    if (!siteInput.value.trim()) return 'Add your website, or tick the box if you\'re brand new.';
    return normalizeWebsite(siteInput.value) ? null : 'That doesn\'t look like a website. Try yourbrand.com';
  },
  revenue: () => (form.querySelector('input[name="revenue"]:checked') ? null : 'Pick the closest range.'),
};

function setError(step, msg) {
  $('[data-error]', step).textContent = msg;
  $$('.field', step).forEach((f) => { if (!f.disabled && f.tagName !== 'SELECT') f.classList.add('is-invalid'); });
}
function clearError(step) {
  $('[data-error]', step).textContent = '';
  $$('.field', step).forEach((f) => f.classList.remove('is-invalid'));
}

function render(direction = 1, focus = true) {
  steps.forEach((s, i) => {
    s.classList.toggle('is-active', i === current);
    s.classList.toggle('is-back', i === current && direction < 0);
  });
  const name = field('name').value.trim();
  $$('[data-first-name]').forEach((el) => { el.textContent = firstName(name); });
  stepLabel.textContent = `Question ${current + 1} of ${steps.length}`;
  progress.style.width = `${((current + 1) / steps.length) * 100}%`;
  backBtn.hidden = current === 0;
  nextLabel.textContent = current === steps.length - 1 ? 'Submit' : 'Continue';
  if (!focus) return;
  const target = $('input:not([type=checkbox]):not([type=radio]):not(:disabled)', steps[current]);
  if (target) target.focus({ preventScroll: true });
  const top = card.getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight * 0.6) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$$('input, select', form).forEach((el) => {
  el.addEventListener('input', () => clearError(el.closest('.q')));
});
$$('input[name="revenue"]', form).forEach((r) => r.addEventListener('change', () => clearError(steps[current])));

backBtn.addEventListener('click', () => {
  if (current === 0) return;
  current -= 1;
  render(-1);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const step = steps[current];
  const error = validators[step.dataset.step]();
  if (error) { setError(step, error); return; }
  clearError(step);

  if (current < steps.length - 1) {
    current += 1;
    render(1);
    return;
  }

  nextBtn.classList.add('is-loading');
  nextLabel.textContent = 'Submitting';
  const lead = buildLead();
  try {
    await submitLead(lead);
    showDone(lead);
  } catch (err) {
    setError(step, 'Something went wrong sending your details. Please try again.');
    console.error(err);
  } finally {
    nextBtn.classList.remove('is-loading');
    nextLabel.textContent = 'Submit';
  }
});

function buildLead() {
  const name = field('name').value.trim().replace(/\s+/g, ' ');
  const [iso, code] = ccSelect.value.split(':');
  const revenue = form.querySelector('input[name="revenue"]:checked').value;
  const tracking = Object.fromEntries(params.entries());
  delete tracking.debug;
  return {
    name,
    first_name: name.split(' ')[0],
    last_name: name.split(' ').slice(1).join(' '),
    email: field('email').value.trim().toLowerCase(),
    whatsapp: normalizePhone(field('whatsapp').value, code),
    whatsapp_country: iso,
    website: noSite.checked ? null : normalizeWebsite(siteInput.value),
    no_website: noSite.checked,
    monthly_revenue_band: revenue,
    monthly_revenue_label: REVENUE_LABELS[revenue],
    partner: params.get('ref') || CONFIG.partner,
    tracking,
    page_url: location.href,
    referrer: document.referrer || null,
    submitted_at: new Date().toISOString(),
  };
}

async function submitLead(lead) {
  if (CONFIG.submitUrl) {
    const res = await fetch(CONFIG.submitUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    });
    if (!res.ok) throw new Error(`Submit failed: ${res.status}`);
    return;
  }
  const saved = JSON.parse(localStorage.getItem('intake_leads') || '[]');
  saved.push(lead);
  localStorage.setItem('intake_leads', JSON.stringify(saved));
  await new Promise((r) => setTimeout(r, 650));
}

function showDone(lead) {
  submitted = true;
  mobileCta.classList.remove('is-shown');
  form.hidden = true;
  $('.form-top', card).hidden = true;
  const done = $('[data-done]');
  done.hidden = false;
  $$('[data-first-name]', done).forEach((el) => { el.textContent = lead.first_name; });

  if (CONFIG.bookingUrl) {
    const url = new URL(CONFIG.bookingUrl);
    url.searchParams.set('embed', 'true');
    url.searchParams.set('firstName', lead.first_name);
    if (lead.last_name) url.searchParams.set('lastName', lead.last_name);
    url.searchParams.set('email', lead.email);
    $('[data-booking]').innerHTML = `<iframe src="${url.href}" title="Book your intro call"></iframe>`;
  }

  if (params.has('debug')) {
    const pre = $('[data-debug]');
    pre.hidden = false;
    pre.textContent = `Lead payload (what HubSpot would receive):\n${JSON.stringify(lead, null, 2)}`;
  }
  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

render(1, false);
