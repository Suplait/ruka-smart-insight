import { Link } from "react-router-dom";
import { Calculator, ArrowLeftRight, Percent, Files } from "lucide-react";

const tools = [
  { path: "/herramientas/costo-unitario", label: "Costo unitario" },
  { path: "/herramientas/variacion-costos", label: "Variación de costos" },
  { path: "/herramientas/margen-markup", label: "Margen / markup" },
  {
    path: "/herramientas/conciliar-factura-orden-recepcion",
    label: "Conciliar CSV",
  },
];

export function ToolNavigation({ path }: { path: string }) {
  if (!tools.some((tool) => tool.path === path)) return null;
  return (
    <nav
      aria-label="Herramientas"
      className="v3-seg v3-seg--tools mb-6"
    >
      {tools.map((tool, index) => {
        const Icon = [Calculator, ArrowLeftRight, Percent, Files][index];
        return (
          <Link
            key={tool.path}
            to={tool.path}
            aria-current={path === tool.path ? "page" : undefined}
            className="v3-seg__item max-sm:!gap-1.5 max-sm:!px-1 max-sm:!tracking-tight"
          >
            <Icon size={16} className="shrink-0" aria-hidden="true" />
            {tool.label}
          </Link>
        );
      })}
    </nav>
  );
}
