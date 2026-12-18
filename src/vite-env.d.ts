
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LEAD_TRACEABILITY?: string;
  readonly VITE_RUKA_ONE_CALENDLY_URL?: string;
  readonly VITE_SELFONBOARDING_URL?: string;
  readonly VITE_LOGIN_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  dataLayer?: any[];
  Calendly?: {
    initInlineWidget: (options: {
      url: string;
      parentElement: HTMLElement;
      prefill?: {
        name?: string;
        email?: string;
        textReminderNumber?: string;
        customAnswers?: {
          [key: string]: string;
        };
      };
    }) => void;
  };
}
