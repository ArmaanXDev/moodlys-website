import Script from "next/script";

function resolveGtmId() {
  const raw = process.env.NEXT_PUBLIC_GTM_ID;
  if (raw === "false") return "";
  return raw?.trim() || "GTM-5FCVCVDL";
}

const GTM_ID = resolveGtmId();

/** Injected in <head> — dataLayer init, then GTM container. */
export function GoogleTagManagerHead() {
  if (!GTM_ID) return null;

  return (
    <>
      <Script id="gtm-datalayer" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
        `}
      </Script>
      <Script
        id="gtm-script"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
      />
    </>
  );
}

/** Place immediately after opening <body>. */
export function GoogleTagManagerBody() {
  if (!GTM_ID) return null;

  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}