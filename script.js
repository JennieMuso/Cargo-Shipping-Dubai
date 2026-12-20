function setupResponsiveMenu(button, nav) {
  const mobile = matchMedia('(max-width: 680px)');
  const enquiry = button.closest('.nav').querySelector('.nav-action');
  if (enquiry) {
    const link = enquiry.cloneNode(true);
    link.className = 'mobile-nav-action';
    nav.append(link);
  }

  button.querySelector('.menu-lines')?.remove();
  const background = [...document.body.children].filter(element =>
    element.matches('main, footer'));
  const logo = button.closest('.nav').querySelector('.logo');
  if (logo) background.push(logo);
  let locked = [];

  function setOpen(open, restoreFocus = false) {
    open = open && mobile.matches;
    nav.classList.toggle('open', open);
    document.documentElement.classList.toggle('mobile-menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';

    if (open) {
      locked = background.filter(element => !element.inert);
      locked.forEach(element => { element.inert = true; });
      nav.scrollTop = 0;
    } else {
      locked.forEach(element => { element.inert = false; });
      locked = [];
      if (restoreFocus) button.focus();
    }
  }

  button.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (nav.classList.contains('open') && event.target.closest('a')) setOpen(false, true);
  });
  mobile.addEventListener('change', () => setOpen(false));
  window.addEventListener('pageshow', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (!nav.classList.contains('open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false, true);
    } else if (event.key === 'Tab') {
      const stops = [button, ...nav.querySelectorAll('a[href]')];
      const active = document.activeElement;
      if ((active === stops[0] && event.shiftKey) ||
          (active === stops.at(-1) && !event.shiftKey)) {
        event.preventDefault();
        (event.shiftKey ? stops.at(-1) : stops[0]).focus();
      }
    }
  });
}
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const header = document.querySelector('.site-header');
const navAnchors = [...navLinks.querySelectorAll('a')];

function positionNavLiquid(link) {
  if (!link || window.innerWidth <= 680) return;
  const navRect = navLinks.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  navLinks.style.setProperty('--liquid-x', `${linkRect.left - navRect.left}px`);
  navLinks.style.setProperty('--liquid-width', `${linkRect.width}px`);
}

function setActiveLink(link) {
  navAnchors.forEach(item => item.classList.toggle('is-active', item === link));
  positionNavLiquid(link);
}

setupResponsiveMenu(menuButton, navLinks);
navAnchors.forEach(link => link.addEventListener('click', () => setActiveLink(link)));

const observedSections = navAnchors
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(entries => {
  const visible = entries
    .filter(entry => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  const link = navAnchors.find(item => item.getAttribute('href') === `#${visible.target.id}`);
  if (link) setActiveLink(link);
}, { rootMargin: '-30% 0px -55% 0px', threshold: [0, .25, .5, .75] });

observedSections.forEach(section => sectionObserver.observe(section));

const journeyAccordions = [...document.querySelectorAll('[data-accordion-group] .accordion-item[data-image-panel]')];
const journeyImages = [...document.querySelectorAll('.why-image-panel[data-panel]')];

function activateJourneyPanel(selectedItem) {
  const panelName = selectedItem.dataset.imagePanel;
  journeyAccordions.forEach(item => {
    const active = item === selectedItem;
    item.classList.toggle('is-active', active);
    item.querySelector('.accordion-trigger').setAttribute('aria-expanded', String(active));
  });
  journeyImages.forEach(image => {
    const active = image.dataset.panel === panelName;
    image.classList.toggle('is-active', active);
    image.setAttribute('aria-hidden', String(!active));
  });
}

journeyAccordions.forEach(item => {
  item.querySelector('.accordion-trigger').addEventListener('click', () => {
    if (!item.classList.contains('is-active')) activateJourneyPanel(item);
  });
});

const homeHero = document.querySelector('.hero');

function updateHeader() {
  if (!header) return;
  const heroBoundary = homeHero
    ? homeHero.offsetTop + homeHero.offsetHeight - header.offsetHeight
    : 48;
  header.classList.toggle('is-scrolled', window.scrollY >= heroBoundary);
}

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', () => {
  positionNavLiquid(document.querySelector('.nav-links .is-active'));
  updateHeader();
});
updateHeader();
requestAnimationFrame(() => positionNavLiquid(document.querySelector('.nav-links .is-active')));

document.querySelector('#quote-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const body = `Veyra shipment enquiry\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\n\nShipment details:\n${data.get('details')}`;
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'veyra-shipment-enquiry.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const faqMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.faq-list details').forEach(detail => {
  const summary = detail.querySelector('summary');
  let transitionToken = 0;

  summary.addEventListener('click', event => {
    event.preventDefault();
    const shouldOpen = !detail.classList.contains('is-expanded');
    const token = ++transitionToken;

    if (shouldOpen) {
      detail.open = true;
      requestAnimationFrame(() => {
        if (token === transitionToken) detail.classList.add('is-expanded');
      });
      return;
    }

    detail.classList.remove('is-expanded');
    window.setTimeout(() => {
      if (token === transitionToken && !detail.classList.contains('is-expanded')) {
        detail.open = false;
      }
    }, faqMotionReduced ? 180 : 460);
  });
});

const aboutCopy = document.querySelector('.about-scroll-copy');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (aboutCopy) {
  const words = aboutCopy.textContent.trim().split(/\s+/);
  aboutCopy.innerHTML = words.map(word => `<span class="copy-word">${word}</span>`).join(' ');
}

if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-intro > *', {
    y: reducedMotion ? 0 : 20,
    opacity: 0,
    stagger: reducedMotion ? .04 : .13,
    duration: reducedMotion ? .35 : .8,
    ease: 'power2.out'
  });
  gsap.from('.hero-name', reducedMotion
    ? { opacity: 0, duration: .4, delay: .1, ease: 'power2.out' }
    : { clipPath: 'inset(100% 0 0 0)', y: 28, duration: 1.05, delay: .25, ease: 'power3.out' });
  if (!reducedMotion) {
    gsap.to('.hero', { backgroundPosition: 'center 58%', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  gsap.to('.copy-word', { color: '#102c34', stagger: .035, ease: 'none', scrollTrigger: { trigger: '.about-scroll-copy', start: 'top 78%', end: 'bottom 46%', scrub: true } });
  gsap.from('.mosaic-main', reducedMotion
    ? { opacity: 0, duration: .35, ease: 'power2.out', scrollTrigger: { trigger: '.mosaic', start: 'top 82%' } }
    : { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.mosaic', start: 'top 82%' } });
  gsap.from('.mosaic-top, .mosaic-stat, .mosaic-small', {
    y: reducedMotion ? 0 : 24,
    opacity: 0,
    stagger: reducedMotion ? .04 : .09,
    duration: reducedMotion ? .35 : .62,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.mosaic', start: 'top 78%' }
  });
  for (const section of document.querySelectorAll('.section:not(.about)')) {
    gsap.from(section.querySelectorAll('h2, .section-intro p, .service-card, .process-card, .quote-checklist, .faq-list details'), {
      scrollTrigger: { trigger: section, start: 'top 88%' },
      y: reducedMotion ? 0 : 22,
      opacity: 0,
      stagger: reducedMotion ? .03 : .07,
      duration: reducedMotion ? .3 : .65,
      ease: 'power2.out'
    });
  }
} else if (aboutCopy) {
  aboutCopy.querySelectorAll('.copy-word').forEach(word => { word.style.color = '#102c34'; });
}
