import { useRef, useState, type ReactNode } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight, CreditCard, Clock4, ShieldCheck, Info, HelpCircle, Tag } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { createLeadSubmission, prepareClassicLead, persistClassicLead, finishClassicSlack, type LeadSubmission, type ClassicLeadInput } from "@/services/leadIntake";
import { pushToDataLayer, trackFormSubmission, trackRegistration } from "@/utils/dataLayer";
import { getStoredUTMParams } from "@/utils/utmTracker";
interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  nombreRestaurante: string;
  ciudad: string;
  whatsapp: string;
  codigoPromocional: string;
  acceptTerms: boolean;
}
interface RegistrationFormProps {
  highlightForm: boolean;
  timeLeft: string;
  pagePath?: string;
}
export default function RegistrationForm({
  highlightForm,
  timeLeft,
  pagePath
}: RegistrationFormProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    nombreRestaurante: "",
    ciudad: "",
    whatsapp: "",
    codigoPromocional: "",
    acceptTerms: false
  });
  const submissionRef = useRef<LeadSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    pushToDataLayer('registration_form_submit_attempt', {
      has_terms_accepted: formData.acceptTerms
    });
    if (!formData.acceptTerms) {
      pushToDataLayer('registration_validation_error', {
        error_type: 'terms_not_accepted'
      });
      toast({
        title: "Error",
        description: "Debes aceptar los términos y condiciones para continuar.",
        variant: "destructive"
      });
      return;
    }
    try {
      setIsSubmitting(true);
      const whatsappNumber = formData.whatsapp ? `+56${formData.whatsapp.replace(/^\+56/, '')}` : '';
      trackFormSubmission('restaurant_registration', {
        email_domain: formData.email.split('@')[1],
        has_whatsapp: !!formData.whatsapp,
        city: formData.ciudad,
        company_name: formData.nombreRestaurante,
        has_promo_code: !!formData.codigoPromocional
      }, true);

      // Get stored UTM parameters
      const utmParams = getStoredUTMParams();

      // Create the lead data object
      const leadDataToInsert: ClassicLeadInput = {
        company_name: formData.nombreRestaurante,
        name: `${formData.firstName} ${formData.lastName}`,
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        ccity: formData.ciudad,
        whatsapp: whatsappNumber,
        codigo_promocional: formData.codigoPromocional || null,
        page_path: pagePath || window.location.pathname,
        utm_source: utmParams.utm_source,
        utm_medium: utmParams.utm_medium,
        utm_campaign: utmParams.utm_campaign,
        utm_content: utmParams.utm_content
      };

      submissionRef.current ??= createLeadSubmission();
      const submission = submissionRef.current;
      const slackLead = {
        company_name: formData.nombreRestaurante,
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        ccity: formData.ciudad,
        whatsapp: whatsappNumber,
      };

      // First, try to send Slack notification and get the timestamp
      let slackTimestamp: string | null = null;
      try {
        // Send Slack notification
        const slackPromise = prepareClassicLead(submission, leadDataToInsert, slackLead);

        // Create a timeout promise (10 seconds)
        const timeoutPromise = new Promise<null>(resolve => {
          setTimeout(() => resolve(null), 10000);
        });

        // Race between Slack response and timeout
        const slackResult = await Promise.race([slackPromise, timeoutPromise]);

        // If Slack responded in time and has a timestamp, store it
        if (slackResult && !slackResult.error && slackResult.data?.ts) {
          slackTimestamp = slackResult.data.ts;
          console.log('Slack timestamp received in time:', slackTimestamp);
        } else {
          console.log('Slack notification timed out or failed, proceeding without timestamp');
        }
      } catch (slackError) {
        console.log('Slack notification error, proceeding without timestamp:', slackError);
      }

      // Add slack_message_ts if we got it in time
      if (slackTimestamp) {
        leadDataToInsert.slack_message_ts = slackTimestamp;
      }

      // Insert the lead record with or without the timestamp
      const {
        data: leadData,
        error: leadError
      } = await persistClassicLead(submission, leadDataToInsert);
      if (leadError) {
        throw leadError;
      }
      const leadId = leadData.id;
      pushToDataLayer('lead_created', {
        lead_id: leadId,
        company_name: formData.nombreRestaurante
      });

      // If we didn't get the timestamp in time, handle the update asynchronously
      if (!slackTimestamp) {
        void finishClassicSlack(submission, leadDataToInsert, slackLead, leadId);
      }

      trackRegistration({
        lead_id: leadId,
        restaurant_name: formData.nombreRestaurante
      }, true);

      // Navigate to onboarding with restaurant name and leadId in state
      navigate('/onboarding-success', {
        state: {
          restaurantName: formData.nombreRestaurante,
          leadId: leadId,
          ...(submission ? { continuation: submission.continuation } : {})
        }
      });
    } catch (error) {
      trackRegistration({
        error_message: error instanceof Error ? error.message : 'Unknown error'
      }, false);
      toast({
        title: "Error",
        description: "Hubo un problema al enviar tu información. Por favor intenta nuevamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {
      name,
      value
    } = e.target;
    if (name === 'whatsapp') {
      const cleanedValue = value.replace(/^\+56/, '').replace(/[^0-9]/g, '');
      setFormData(prev => ({
        ...prev,
        [name]: cleanedValue
      }));
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  return (
    <section
      aria-labelledby="registration-title"
      className={cn(
        "v3-card v3-card--panel w-full !p-5 motion-safe:transition-[border-color,box-shadow] motion-safe:duration-300 sm:!p-7",
        highlightForm && "!border-v3-accent shadow-[0_0_0_3px_var(--v3-brand-wash)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 id="registration-title" className="v3-h3">
          Agenda una llamada con nuestro equipo
        </h2>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Sobre la llamada"
                className="-mr-3 -mt-2 grid h-11 w-11 shrink-0 cursor-help place-items-center rounded-full text-v3-muted hover:text-v3-fg"
              >
                <HelpCircle className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-[240px] p-3">
              <p>En 30 minutos revisamos tu proceso y cómo podría ayudarte Ruka.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <p className="mt-2 text-[15px] leading-6 text-v3-soft">
        Cuéntanos tu proceso. En la llamada revisamos qué trabajo puede tomar Ruka y cómo partir.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-3.5 sm:grid-cols-2 sm:gap-x-3">
        <Field id="registration-first-name" label="Nombre">
          <input id="registration-first-name" name="firstName" placeholder="Nombre" value={formData.firstName} onChange={handleChange} required className={inputClass} disabled={isSubmitting} />
        </Field>
        <Field id="registration-last-name" label="Apellido">
          <input id="registration-last-name" name="lastName" placeholder="Apellido" value={formData.lastName} onChange={handleChange} required className={inputClass} disabled={isSubmitting} />
        </Field>
        <Field id="registration-email" label="Email" wide>
          <input id="registration-email" name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required className={inputClass} disabled={isSubmitting} />
        </Field>
        <Field id="registration-whatsapp" label="WhatsApp" wide>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative">
                  <input id="registration-whatsapp" name="whatsapp" placeholder="WhatsApp" value={formData.whatsapp} onChange={handleChange} className={cn(inputClass, "!pl-14 !pr-11")} disabled={isSubmitting} />
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-v3-soft">+56</span>
                  <Info className="pointer-events-none absolute right-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-v3-muted" aria-hidden="true" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Déjanos tu WhatsApp para contactarte más rápido</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </Field>
        <Field id="registration-city" label="Ciudad">
          <input id="registration-city" name="ciudad" placeholder="Ciudad" value={formData.ciudad} onChange={handleChange} required className={inputClass} disabled={isSubmitting} />
        </Field>
        <Field id="registration-restaurant-name" label="Nombre de tu Empresa">
          <input id="registration-restaurant-name" name="nombreRestaurante" placeholder="Nombre de tu Empresa" value={formData.nombreRestaurante} onChange={handleChange} required className={inputClass} disabled={isSubmitting} />
        </Field>
        <Field id="registration-promo-code" label="Código promocional (opcional)" wide>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative">
                  <input id="registration-promo-code" name="codigoPromocional" placeholder="Código promocional (opcional)" value={formData.codigoPromocional} onChange={handleChange} className={cn(inputClass, "!pl-11")} disabled={isSubmitting} />
                  <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-v3-muted" aria-hidden="true" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>¿Tienes un código promocional? Ingrésalo aquí</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </Field>

        <div className="flex items-center gap-3 sm:col-span-2">
          <Checkbox
            id="registration-terms"
            checked={formData.acceptTerms}
            onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, acceptTerms: checked as boolean }))}
            disabled={isSubmitting}
            className="relative h-6 w-6 rounded-md border-v3-control bg-v3-sunk before:absolute before:-inset-[11px] data-[state=checked]:border-v3-brand"
          />
          <label htmlFor="registration-terms" className="flex min-h-11 items-center text-[13px] leading-relaxed text-v3-soft">
            <span>
              Acepto los{" "}
              <Link to="/terms" className="text-v3-accent underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                términos y condiciones
              </Link>{" "}
              y las{" "}
              <Link to="/privacy" className="text-v3-accent underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                políticas de privacidad
              </Link>
            </span>
          </label>
        </div>

        <div className="sm:col-span-2">
          <button id="registration-submit" type="submit" className="v3-btn v3-btn--block" disabled={!formData.acceptTerms || isSubmitting}>
            {isSubmitting ? <>Procesando...</> : <>
                Agendar Llamada <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" />
              </>}
          </button>

          <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-v3-muted">
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Datos seguros
            </li>
            <li className="flex items-center gap-1.5">
              <Clock4 className="h-4 w-4" aria-hidden="true" />
              Sin compromiso
            </li>
            <li className="flex items-center gap-1.5">
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Sin tarjeta
            </li>
          </ul>
        </div>
      </form>
    </section>
  );
}

/** The visible label says the same as the placeholder, which stays in the markup without being drawn twice. */
const inputClass = "v3-input placeholder:!text-transparent";

function Field({ id, label, wide = false, children }: { id: string; label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label className="v3-label !mb-1.5" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}
