import { V3ProductPage } from "@/components/v3/marketing/V3ProductPage";
import { productPages } from "@/content/productPages";

export default function Stock() {
  return <V3ProductPage content={productPages.stock} />;
}
