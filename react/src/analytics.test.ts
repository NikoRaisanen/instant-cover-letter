import { initAnalytics, trackEvent } from './analytics';

const queued = () => (window.dataLayer || []).map((args) => Array.from(args as IArguments));

beforeEach(() => {
  delete window.gtag;
  delete window.dataLayer;
  document.head.innerHTML = '';
});

test('does nothing without a measurement id', () => {
  initAnalytics('');
  trackEvent('resume_uploaded');
  expect(window.gtag).toBeUndefined();
  expect(document.querySelector('script')).toBeNull();
});

test('loads gtag once and queues events', () => {
  initAnalytics('G-TEST');
  initAnalytics('G-TEST');
  trackEvent('cover_letter_generated', { input_type: 'resume' });

  expect(document.querySelectorAll('script')).toHaveLength(1);
  expect(document.querySelector('script')!.src).toBe('https://www.googletagmanager.com/gtag/js?id=G-TEST');
  expect(queued().map((args) => args[0])).toEqual(['js', 'config', 'event']);
  expect(queued()[2]).toEqual(['event', 'cover_letter_generated', { input_type: 'resume' }]);
});

test('queues arguments objects, which gtag.js requires', () => {
  initAnalytics('G-TEST');
  expect(Object.prototype.toString.call(window.dataLayer![0])).toBe('[object Arguments]');
});
