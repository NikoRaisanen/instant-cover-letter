// Google Analytics 4. Does nothing unless REACT_APP_GA_MEASUREMENT_ID is set at
// build time (see .env.production), so local dev and tests never send data.
//
// Never pass resume text, filenames, job descriptions or error messages to
// trackEvent: they can contain personal information.

type InputType = 'resume' | 'text';

type AnalyticsEvents = {
  resume_uploaded: undefined;
  resume_upload_failed: undefined;
  cover_letter_generated: { input_type: InputType };
  cover_letter_failed: { input_type: InputType };
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const initAnalytics = (
  measurementId: string | undefined = process.env.REACT_APP_GA_MEASUREMENT_ID
): void => {
  if (!measurementId || window.gtag) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    // gtag.js only understands the `arguments` object here, not a plain array
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  // Page views on route changes come from GA4's enhanced measurement
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
};

export const trackEvent = <E extends keyof AnalyticsEvents>(
  name: E,
  ...params: AnalyticsEvents[E] extends undefined ? [] : [AnalyticsEvents[E]]
): void => {
  window.gtag?.('event', name, ...params);
};
