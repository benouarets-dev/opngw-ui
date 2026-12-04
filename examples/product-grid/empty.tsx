import { ProductGrid } from "@/components/opngw/product-grid"

/** A shop without products shows the empty state. */
export default function ProductGridEmpty() {
  return <ProductGrid products={[]} />
}
