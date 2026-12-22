import { useEffect, useRef, useState } from "react";

const scriptUrl = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Widget = {
  render: (element: HTMLElement, options: {
    sitekey: string;
    action: string;
    appearance: "interaction-only";
    size: "compact";
    theme: "dark";
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
  }) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

export function useTurnstile() {
  const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: Widget; id: string }>();
  const [token, setToken] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sitekey) return;
    function render() {
      const api = (window as Window & { turnstile?: Widget }).turnstile;
      if (!api || !container.current || widget.current) return;
      const id = api.render(container.current, {
        sitekey,
        action: "sii_exchange_lookup",
        appearance: "interaction-only",
        size: "compact",
        theme: "dark",
        callback: (value) => { setToken(value); setFailed(false); },
        "expired-callback": () => setToken(""),
        "error-callback": () => { setToken(""); setFailed(true); },
      });
      widget.current = { api, id };
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${scriptUrl}"]`);
    const script = existing ?? document.createElement("script");
    const fail = () => { script.remove(); setFailed(true); };
    script.addEventListener("load", render);
    script.addEventListener("error", fail);
    if (!existing) {
      script.src = scriptUrl;
      script.async = true;
      document.head.append(script);
    }
    render();

    return () => {
      script.removeEventListener("load", render);
      script.removeEventListener("error", fail);
      if (widget.current) widget.current.api.remove(widget.current.id);
      widget.current = undefined;
    };
  }, [attempt, sitekey]);

  function reset() {
    setToken("");
    if (widget.current) widget.current.api.reset(widget.current.id);
    else if (failed) setAttempt((previous) => previous + 1);
  }

  return { container, enabled: Boolean(sitekey), token, failed, reset };
}
