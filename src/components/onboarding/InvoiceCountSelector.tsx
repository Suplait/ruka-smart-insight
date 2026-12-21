
import React from 'react';
import { V3Callout } from "@/components/v3/ds/V3Surface";
import { Slider } from "@/components/ui/slider";

interface InvoiceCountSelectorProps {
  selectedCount: number;
  onChange: (count: number) => void;
}

const InvoiceCountSelector = ({
  selectedCount,
  onChange
}: InvoiceCountSelectorProps) => {
  // Define los 4 rangos con sus valores promedio para la base de datos
  const ranges = [
    { label: "Menos de 150 facturas", value: 75 },
    { label: "150 a 300 facturas", value: 225 },
    { label: "300 a 600 facturas", value: 450 },
    { label: "Más de 600 facturas", value: 750 }
  ];

  // Encontrar el rango actual basado en el valor seleccionado
  const getCurrentRangeIndex = (value: number) => {
    return ranges.findIndex(range => range.value === value);
  };

  const handleSliderChange = (value: number[]) => {
    const rangeIndex = value[0];
    onChange(ranges[rangeIndex].value);
  };

  const currentRangeIndex = getCurrentRangeIndex(selectedCount);
  const displayIndex = currentRangeIndex >= 0 ? currentRangeIndex : 0;

  return (
    <div className="grid gap-8">
      <V3Callout title="¿Por qué necesitamos esto?">
        El volumen de facturas determina la configuración óptima de tu plataforma.{" "}
        Si no estás seguro del número exacto, puedes poner un aproximado.
      </V3Callout>

      <div className="grid gap-6">
        <h3 className="v3-h3 text-center">{ranges[displayIndex].label}</h3>

        <div className="px-4">
          <Slider 
            value={[displayIndex]} 
            onValueChange={handleSliderChange} 
            max={3} 
            min={0} 
            step={1} 
            className="w-full" 
          />
          <div className="mt-3 flex justify-between text-[13px] text-v3-soft">
            <span>&lt;150</span>
            <span>150-300</span>
            <span>300-600</span>
            <span>&gt;600</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceCountSelector;
