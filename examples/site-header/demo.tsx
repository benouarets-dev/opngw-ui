import { CartButton } from "@/components/opngw/product-grid"
import { SiteHeader } from "@/components/opngw/site-header"

export default function SiteHeaderDemo() {
  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <SiteHeader
        brand="Northwind Goods"
        brandHref="#"
        nav={[
          { href: "#", label: "Shop", current: true },
          { href: "#orders", label: "Orders" },
          { href: "#admin", label: "Admin" },
        ]}
        actions={<CartButton href="#cart" count={3} />}
        className="static"
      />
    </div>
  )
}
