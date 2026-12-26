/**
 * Cookie consent.
 *
 * Google Tag Manager, and so Google Analytics, is not requested from Google at
 * all until a visitor accepts. The choice lives in one first-party cookie,
 * which is itself strictly necessary and so needs no consent.
 */

export type ConsentChoice = 'accepted' | 'rejected'

export const CONSENT_COOKIE = 'cookie_consent'

/** Six months, then we ask again. */
const MAX_AGE = 60 * 60 * 24 * 182

/** The footer's "Cookie settings" button fires this to reopen the banner. */
export const OPEN_CONSENT_EVENT = 'open-cookie-settings'

declare global {
  interface Window {
    /** Defined by consentScript(). Safe to call twice; loads GTM once. */
    __loadGtm?: () => void
    __gtmLoaded?: boolean
  }
}

export function readConsent(): ConsentChoice | null {
  const value = document.cookie.match(/(?:^|; )cookie_consent=(accepted|rejected)(?:;|$)/)?.[1]
  return (value as ConsentChoice | undefined) ?? null
}

export function saveConsent(choice: ConsentChoice) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`

  if (choice === 'accepted') {
    window.__loadGtm?.()
  } else if (window.__gtmLoaded) {
    // A script that is already running can't be unloaded. Reloading starts a
    // page without it, and consentScript() then deletes the cookies it left.
    location.reload()
  }
}

/**
 * Inline script for <head>. For a returning visitor who has accepted, it loads
 * GTM straight away rather than waiting for React. For everyone else it loads
 * nothing and removes any Analytics cookies left from before (including those
 * set by the old WordPress site, which never asked). Google Ads cookies (_gcl_*)
 * are removed for everyone, because accepting doesn't cover advertising.
 *
 * Accepting covers visit statistics only. The advertising signals stay denied,
 * because the banner doesn't mention advertising. If Google Ads or a Meta Pixel
 * is ever added, change the banner's wording as well as the values here.
 */
export function consentScript(gtmId: string) {
  return `(function(w,d){
w.__loadGtm=function(){
if(w.__gtmLoaded)return;w.__gtmLoaded=true;
w.dataLayer=w.dataLayer||[];function gtag(){w.dataLayer.push(arguments)}
gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=${gtmId}';d.head.appendChild(j);
};
var ok=/(?:^|; )${CONSENT_COOKIE}=accepted(?:;|$)/.test(d.cookie);
d.cookie.split('; ').forEach(function(c){
var n=c.split('=')[0];if(!/^_gcl_/.test(n)&&(ok||!/^_ga(_|$)/.test(n)))return;
var gone=n+'=; Max-Age=0; Path=/',p=location.hostname.split('.');
d.cookie=gone;
for(;p.length>1;p.shift())d.cookie=gone+'; Domain='+p.join('.');
});
if(ok)w.__loadGtm();
})(window,document);`
}
