import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useLocation } from "react-router-dom";
import { PromiseScreen } from "@/components/promises/PromiseScreen";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { V3CtaBlock } from "@/components/v3/ui/V3Button";
import { useV3Journey } from "@/components/v3/ui/V3Journey";
import { promiseByPath, promiseCopy, promisePath, promiseShareUrl, promiseSizes, type V3Promise } from "@/content/v3/promises";
import NotFound from "@/pages/NotFound";
import { socialAppBrowser, trackV3 } from "@/utils/v3Onboarding";

const origin = "https://www.ruka.ai";
const appNames: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn" };

/** Pages of the paid test: they answer an ad and stay out of search, the sitemap and llms.txt. */
function PromiseSeo({ promise }: { promise: V3Promise }) {
  const url = `${origin}${promisePath(promise.slug)}`;
  const image = `${origin}/og-v3/promesa-${promise.slug}.png`;
  const heading = promise.headline.join(" ");
  return (
    <Helmet>
      <title>{promise.title}</title>
      <meta name="description" content={promise.lead} />
      <meta name="robots" content="noindex, follow" />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Ruka.ai" />
      <meta property="og:locale" content="es_CL" />
      <meta property="og:title" content={heading} />
      <meta property="og:description" content={promise.lead} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={heading} />
      <meta name="twitter:description" content={promise.lead} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  );
}

/** Google may refuse its sign-in inside the browser of a social app; the portal's e-mail code works there. */
function AppBrowserNote() {
  const [app, setApp] = useState<string>();
  useEffect(() => setApp(socialAppBrowser()), []);
  return app ? <p className="v3-hint">{promiseCopy.appBrowser(appNames[app] ?? app)}</p> : null;
}

function ShareLink({ promise }: { promise: V3Promise }) {
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(`${promise.share} ${promiseShareUrl(promise)}`)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="v3-btn v3-btn--ghost max-sm:w-full"
      onClick={() => trackV3("v3_page_share", { channel: "whatsapp" })}
    >
      <MessageCircle aria-hidden="true" className="v3-btn__icon" strokeWidth={2} />
      {promiseCopy.share}
    </a>
  );
}

/** One tap that tells a business from a curious visitor, and answers with the plan that would apply. */
function SizeQuestion({ promise }: { promise: V3Promise }) {
  const { setTerm } = useV3Journey();
  const [size, setSize] = useState<string>();
  const chosen = promiseSizes.find((item) => item.key === size);
  return (
    <section data-v3-section="promise_size" className="v3-block" aria-labelledby="tamano-titulo">
      <V3Card variant="panel">
        <h2 id="tamano-titulo" className="v3-h3">{promiseCopy.sizeQuestion}</h2>
        <div role="group" aria-labelledby="tamano-titulo" className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {promiseSizes.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={item.key === size}
              className="v3-seg__item min-h-[52px] !border !border-solid !border-v3-line-strong"
              onClick={() => {
                if (item.key !== size) trackV3("v3_size_select", { size: item.key });
                setSize(item.key);
                setTerm(`facturas-${item.key}`);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {chosen ? (
            <>
              <p className="v3-body mt-6 max-w-2xl">{chosen.answer}</p>
              <V3CtaBlock className="mt-5" location="promise_size" objective={promise.objective} campaign={promise.campaign} offer="none" />
            </>
          ) : null}
        </div>
      </V3Card>
    </section>
  );
}

export default function PromiseLanding() {
  const { pathname } = useLocation();
  const promise = promiseByPath(pathname);
  if (!promise) return <NotFound />;
  const [before, accent] = promise.headline;
  return (
    <V3PageShell objective={promise.objective} door="access" campaign={promise.campaign} seo={<PromiseSeo promise={promise} />}>
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            title={<>{before} <em className="v3-accent">{accent}</em></>}
            lead={promise.lead}
            actions={
              <V3CtaBlock location="promise_hero" size="lg" objective={promise.objective} campaign={promise.campaign} offer="long" note={promiseCopy.heroNote}>
                <AppBrowserNote />
              </V3CtaBlock>
            }
            aside={<PromiseScreen promise={promise} />}
          />

          <SizeQuestion promise={promise} />

          <section data-v3-section="promise_result" className="v3-block" aria-labelledby="ver-titulo">
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 id="ver-titulo" className="v3-h2">{promiseCopy.seesTitle}</h2>
                <ul className="mt-6 grid gap-4">
                  {promise.sees.map((item) => (
                    <li key={item} className="v3-body border-l-2 border-v3-brand pl-4">{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="v3-h2">{promiseCopy.needsTitle}</h2>
                <ul className="mt-6 grid gap-4">
                  {promise.needs.map((item) => (
                    <li key={item} className="v3-body border-l-2 border-v3-brand pl-4">{item}</li>
                  ))}
                </ul>
                <h3 className="v3-h3 mt-8">{promiseCopy.noKeyTitle}</h3>
                <p className="v3-body mt-3">{promiseCopy.noKey}</p>
                <div className="mt-5"><ShareLink promise={promise} /></div>
              </div>
            </div>
          </section>

          <section data-v3-section="promise_trust" className="v3-block" aria-labelledby="clave-titulo">
            <h2 id="clave-titulo" className="v3-h2">{promiseCopy.trustTitle}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {promiseCopy.trust.map((text) => (
                <V3Card key={text} as="li" className="!p-5"><p className="v3-body">{text}</p></V3Card>
              ))}
            </ul>
            <p className="v3-small mt-5 max-w-2xl text-v3-soft">{promiseCopy.private}</p>
            <p className="v3-small mt-3 max-w-2xl text-v3-soft">
              {promiseCopy.siiAdvice} <Link to="/seguridad" className="v3-text-link">{promiseCopy.securityLink}</Link>
            </p>
          </section>

          <section data-v3-section="promise_faq" className="v3-block" aria-labelledby="dudas-titulo">
            <h2 id="dudas-titulo" className="v3-h2">{promiseCopy.faqTitle}</h2>
            <div className="v3-disclosures mt-6">
              {[...promise.questions, ...promiseCopy.questions].map((item) => (
                <V3Disclosure key={item.question} heading="h3" summary={item.question}><p>{item.answer}</p></V3Disclosure>
              ))}
            </div>
          </section>

          <section data-v3-section="promise_close" className="v3-block" aria-labelledby="cierre-titulo">
            <h2 id="cierre-titulo" className="v3-h2">{promise.close}</h2>
            <V3CtaBlock className="mt-6" location="promise_close" size="lg" objective={promise.objective} campaign={promise.campaign} offer="long" />
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}
