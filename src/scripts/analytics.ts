import { cv } from '../data/site';
import { productionOrigin } from '../data/publication';

const token = import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.PUBLIC_POSTHOG_HOST;

async function start() {
  if (!token || !host) {
    if (import.meta.env.DEV) console.warn('PostHog is off. Set PUBLIC_POSTHOG_PROJECT_TOKEN and PUBLIC_POSTHOG_HOST to configure analytics.');
    return;
  }
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (
    import.meta.env.DEV || location.origin !== productionOrigin || window.top !== window.self || !canonical ||
    new URL(canonical.href).origin !== location.origin ||
    navigator.doNotTrack === '1' || ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
  ) return;

  const { default: posthog } = await import('posthog-js');
  const context = {
    site_id: 'fvila-dev',
    environment: 'production',
    locale: document.documentElement.lang,
    project_slug: new URL(canonical.href).pathname.match(/\/work\/([^/]+)\/$/)?.[1],
  };
  posthog.init(token, {
    api_host: host,
    defaults: '2026-08-30',
    cookieless_mode: 'always',
    person_profiles: 'never',
    respect_dnt: true,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    capture_exceptions: false,
    capture_pageview: true,
    capture_pageleave: true,
    capture_performance: { web_vitals: true },
    autocapture: { dom_event_allowlist: ['click'], element_allowlist: ['a', 'button'] },
    mask_all_text: true,
    mask_all_element_attributes: true,
    save_campaign_params: false,
    before_send(event) {
      if (!event) return null;
      const props = event.properties;
      // Keep gallery state, campaign parameters and contact details out of analytics.
      for (const key of Object.keys(props)) {
        if (/^\$?(initial_)?(utm_|gclid|fbclid)|^\$(elements|set)/i.test(key)) delete props[key];
        else if (key.endsWith('_url') || key.endsWith('referrer')) {
          try {
            const url = new URL(props[key]);
            props[key] = url.origin === location.origin ? canonical.href : url.origin;
          } catch {
            delete props[key];
          }
        }
      }
      Object.assign(props, context);
      return event;
    },
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    const link = event.target.closest('a');
    if (button?.matches('[data-copy]') || link?.protocol === 'mailto:') {
      posthog.capture('contact_intent', { contact_method: button ? 'copy' : 'mailto' });
    } else if (link?.href === cv) {
      posthog.capture('cv_opened', { placement: link.closest('footer') ? 'footer' : 'about' });
    } else if (button?.matches('.clip')) {
      posthog.capture('media_interaction', {
        action: 'open_clip',
        item_id: button.closest<HTMLElement>('[data-key]')?.dataset.key,
      });
    } else if (link && /^https?:$/.test(link.protocol) && link.origin !== location.origin) {
      posthog.capture('outbound_link_clicked', { destination_host: link.hostname });
    }
  });
}

// The site and its media are usable even if analytics is blocked.
void start().catch(() => {});
