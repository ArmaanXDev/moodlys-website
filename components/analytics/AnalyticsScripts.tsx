import Script from "next/script";
import { gtmContainerSrc } from "@/components/analytics/GoogleTagManager";

/**
 * Third-party analytics.
 *
 * Google Tag Manager only. The Meta pixel was removed deliberately: it loaded
 * fbevents.js on every page and emitted PageView, ViewContent, AddToCart,
 * InitiateCheckout and Purchase. If Meta tracking is needed again, add it inside
 * the GTM container rather than re-introducing a hard-coded pixel here — the
 * container can then be changed without a deploy, and consent can be handled in
 * one place.
 */
export function AnalyticsScripts() {
  const gtmSrc = gtmContainerSrc();
  const gtmEnabled = Boolean(gtmSrc);
  const ga4 = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim();
  const loadDirectGa4 = Boolean(ga4) && !gtmEnabled;

  return (
    <>
      {/*
        lazyOnload = fetch once the page has finished loading, off the critical path.
        Next emits a <link rel="preload"> for any script it renders, and with
        `beforeInteractive` that put gtm.js ahead of the hero image in the network
        queue. Nothing is lost: the dataLayer bootstrap in <head> is
        `beforeInteractive`, so events queued before the container arrives are
        replayed by GTM when it loads.
      */}
      {gtmEnabled ? <Script id="gtm-script" strategy="lazyOnload" src={gtmSrc} /> : null}
      {loadDirectGa4 ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`}
            strategy="lazyOnload"
          />
          <Script id="ga4-init" strategy="lazyOnload">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${ga4}');
            `}
          </Script>
        </>
      ) : null}
    </>
  );
}
