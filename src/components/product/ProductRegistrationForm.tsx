import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { cn } from "@/lib/utils";
import { createLeadSubmission, prepareClassicLead, persistClassicLead, finishClassicSlack, type LeadSubmission, type ClassicLeadInput } from "@/services/leadIntake";
import { toast } from "sonner";
import { trackRegistration, pushToDataLayer } from "@/utils/dataLayer";
import { getStoredUTMParams } from "@/utils/utmTracker";
import { ArrowRight, Check, Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Correo electrónico inválido"),
  whatsapp: z.string().min(8, "El número de WhatsApp debe tener al menos 8 dígitos"),
  company_name: z.string().min(2, "El nombre de la empresa debe tener al menos 2 caracteres"),
  ccity: z.string().min(2, "La ciudad debe tener al menos 2 caracteres"),
});

type FormData = z.infer<typeof formSchema>;

interface ProductRegistrationFormProps {
  pagePath?: string;
  highlightForm?: boolean;
  timeLeft?: string;
}

export default function ProductRegistrationForm({ 
  pagePath,
  highlightForm = false,
  timeLeft = ""
}: ProductRegistrationFormProps) {
  const submissionRef = useRef<LeadSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    // Track form submission for specific product pages
    if (pagePath === '/productos/cuentas-por-pagar') {
      pushToDataLayer('cuentas_por_pagar_form_submit', {
        form_name: 'product_registration',
        page_path: pagePath,
        company_name: data.company_name,
        city: data.ccity
      });
    } else if (pagePath === '/productos/stock') {
      pushToDataLayer('stock_form_submit', {
        form_name: 'product_registration',
        page_path: pagePath,
        company_name: data.company_name,
        city: data.ccity
      });
    } else if (pagePath === '/productos/panel-control') {
      pushToDataLayer('panel_control_form_submit', {
        form_name: 'product_registration',
        page_path: pagePath,
        company_name: data.company_name,
        city: data.ccity
      });
    }

    try {
      const utmParams = getStoredUTMParams();
      
      // Create the lead data object
      const leadDataToInsert: ClassicLeadInput = {
        name: data.name,
        email: data.email,
        whatsapp: data.whatsapp,
        company_name: data.company_name,
        ccity: data.ccity,
        page_path: pagePath || window.location.pathname,
        ...utmParams,
      };

      submissionRef.current ??= createLeadSubmission();
      const submission = submissionRef.current;
      const slackLead = {
        company_name: data.company_name,
        name: data.name,
        email: data.email,
        ccity: data.ccity,
        whatsapp: data.whatsapp,
        page_path: pagePath || window.location.pathname,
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
      const { data: leadData, error } = await persistClassicLead(submission, leadDataToInsert);

      if (error) throw error;

      const leadId = leadData.id;

      // If we didn't get the timestamp in time, handle the update asynchronously
      if (!slackTimestamp) {
        void finishClassicSlack(submission, leadDataToInsert, slackLead, leadId);
      }

      trackRegistration({ lead_id: leadId, company_name: data.company_name }, true);
      
      setShowSuccess(true);
      toast.success("¡Registro exitoso! Nos pondremos en contacto contigo pronto.");
      reset();
      submissionRef.current = null;
      
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (error) {
      console.error("Error al registrar:", error);
      trackRegistration({}, false);
      toast.error("Hubo un error al procesar tu solicitud. Por favor, intenta nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccess) {
    return (
      <V3Card variant="panel" role="status" className="text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-v3-ok-wash text-v3-ok">
          <Check className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="v3-h3 mt-5">¡Gracias por tu interés!</h3>
        <p className="mx-auto mt-2 max-w-md text-v3-soft">
          Hemos recibido tu información. Nuestro equipo se pondrá en contacto contigo en las próximas 24 horas.
        </p>
      </V3Card>
    );
  }

  return (
    <V3Card
      variant="panel"
      className={cn(
        "motion-safe:transition-[border-color,box-shadow] motion-safe:duration-300",
        highlightForm && "!border-v3-accent shadow-[0_0_0_3px_var(--v3-brand-wash)]",
      )}
    >
      <h3 className="v3-h3">Comienza tu transformación digital</h3>
      <p className="mt-2 text-v3-soft">Completa el formulario y te contactaremos en 24 horas</p>
      {timeLeft && <p className="mt-2 text-sm font-medium text-v3-accent">Respuesta garantizada en {timeLeft}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-5">
        <div>
          <label className="v3-label" htmlFor="name">Nombre completo *</label>
          <input
            id="name"
            {...register("name")}
            placeholder="Juan Pérez"
            className="v3-input"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <p id="name-error" role="alert" data-tone="danger" className="v3-hint">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="v3-label" htmlFor="email">Correo electrónico *</label>
          <input
            id="email" type="email"
            {...register("email")}
            placeholder="juan@empresa.com"
            className="v3-input"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && (
            <p id="email-error" role="alert" data-tone="danger" className="v3-hint">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="v3-label" htmlFor="whatsapp">WhatsApp *</label>
          <input
            id="whatsapp"
            {...register("whatsapp")}
            placeholder="+56912345678"
            className="v3-input"
            aria-invalid={errors.whatsapp ? true : undefined}
            aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
          />
          {errors.whatsapp && (
            <p id="whatsapp-error" role="alert" data-tone="danger" className="v3-hint">{errors.whatsapp.message}</p>
          )}
        </div>

        <div>
          <label className="v3-label" htmlFor="company_name">Empresa *</label>
          <input
            id="company_name"
            {...register("company_name")}
            placeholder="Mi Empresa S.A."
            className="v3-input"
            aria-invalid={errors.company_name ? true : undefined}
            aria-describedby={errors.company_name ? "company_name-error" : undefined}
          />
          {errors.company_name && (
            <p id="company_name-error" role="alert" data-tone="danger" className="v3-hint">{errors.company_name.message}</p>
          )}
        </div>

        <div>
          <label className="v3-label" htmlFor="ccity">Ciudad *</label>
          <input
            id="ccity"
            {...register("ccity")}
            placeholder="Santiago"
            className="v3-input"
            aria-invalid={errors.ccity ? true : undefined}
            aria-describedby={errors.ccity ? "ccity-error" : undefined}
          />
          {errors.ccity && (
            <p id="ccity-error" role="alert" data-tone="danger" className="v3-hint">{errors.ccity.message}</p>
          )}
        </div>

        <button type="submit" className="v3-btn v3-btn--block" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Procesando...
            </>
          ) : (
            <>
              Comenzar ahora
              <ArrowRight className="v3-btn__icon" strokeWidth={2.25} aria-hidden="true" />
            </>
          )}
        </button>

        <p className="text-center text-[13px] leading-5 text-v3-muted">
          Al enviar este formulario, aceptas nuestros términos y condiciones.
        </p>
      </form>
    </V3Card>
  );
}
