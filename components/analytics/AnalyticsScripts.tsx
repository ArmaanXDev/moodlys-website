import Script from "next/script";
import { resolveMetaPixelId } from "@/lib/analytics/meta-pixel";
import { gtmContainerSrc } from "@/components/analytics/GoogleTagManager";

export function AnalyticsScripts() {
  const gtmSrc = gtmContainerSrc();
  const gtmEnabled = Boolean(gtmSrc);
  const ga4 = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim();
  const pixel = resolveMetaPixelId();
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
      {pixel ? (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixel}');
            fbq('track', 'PageView');
          `}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height={1}
              width={1}
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${pixel}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      ) : null}
    </>
  );
}
