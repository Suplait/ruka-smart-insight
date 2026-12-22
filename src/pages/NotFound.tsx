import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { useLocation } from "react-router-dom";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3PageHead } from "@/components/v3/ds/V3PageHead";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404: ruta inexistente", location.pathname);
  }, [location.pathname]);

  return (
    <V3PageShell
      stickyAction={false}
      seo={
        <Helmet>
          <title>Página no encontrada | Ruka.ai</title>
          <meta name="robots" content="noindex, nofollow, noarchive" />
        </Helmet>
      }
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            className="min-h-[46svh] content-center"
            eyebrow="Error 404"
            title="Esta página no existe."
            lead="La dirección puede haber cambiado o el enlace está incompleto."
            actions={
              <>
                <V3ButtonLink to="/">Volver al inicio</V3ButtonLink>
                <V3TextLink to="/recursos">Ver recursos y herramientas</V3TextLink>
              </>
            }
          />
        </div>
      </div>
    </V3PageShell>
  );
};

export default NotFound;
