function resolveGtmId() {  const raw = process.env.NEXT_PUBLIC_GTM_ID;
  if (raw === "false") return "";
  return raw?.trim() || "GTM-5FCVCVDL";
}

const GTM_ID = resolveGtmId();

/**
 * dataLayer bootstrap only — a ~120 byte inline script.
 *
 * `gtm.js` is deliberately NOT here. Rendering it in <head> (it used to use
 * `beforeInteractive`) made Next emit a <link rel="preload"> for the container,
 * so a third-party script was fetched ahead of the hero image and other LCP
 * resources. Next also warns that `beforeInteractive` is unsupported in the App
 * Router. The container now loads from AnalyticsScripts on window load; the
 * queue created below replays anything dispatched in the meantime.
 */
export function GoogleTagManagerHead() {
  if (!GTM_ID) return null;

  return (
    <script
      id="gtm-datalayer"
      // Fixed string, no user input — safe to inline.
      dangerouslySetInnerHTML={{
        __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`,
      }}
    />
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

export function gtmContainerSrc() {
  return GTM_ID ? `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}` : "";
}
