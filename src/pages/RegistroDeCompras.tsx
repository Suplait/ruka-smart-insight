import { V3Band, V3ProductPage } from "@/components/v3/marketing/V3ProductPage";
import { PurchaseRegistrationTour } from "@/components/seo/PurchaseRegistrationTour";
import { productPages } from "@/content/productPages";

export default function RegistroDeCompras() {
  return (
    <V3ProductPage
      content={productPages.registro}
      demo={
        <V3Band id="en-accion" label="Producto en acción">
          <PurchaseRegistrationTour />
        </V3Band>
      }
    />
  );
}
