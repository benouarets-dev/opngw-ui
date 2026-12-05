import { CustomerSiteCard } from "@/components/opngw/customer-site-card"

/**
 * A first-time private customer in German: no access notes and no job history yet, so the card
 * shows only contact, address and the empty history.
 */
export default function CustomerSiteCardNewCustomer() {
  return (
    <CustomerSiteCard
      customer={{
        id: "c-new",
        name: "Wohnungseigentümergemeinschaft Am Mühlenteich 14–18",
        number: "K-1042",
        contact: "Annegret Wiesenthal-Brockmann",
        phone: "+49 40 5550 2271",
        email: "verwaltung@muehlenteich.example",
      }}
      site={{
        street: "Am Mühlenteich 16",
        zip: "22359",
        city: "Hamburg",
      }}
      locale="de-DE"
      labels={{
        customer: "Kunde",
        site: "Einsatzort",
        contact: "Ansprechpartner",
        call: "Anrufen",
        email: "E-Mail",
        map: "In OpenStreetMap öffnen",
        navigate: "Route",
        access: "Zugang",
        keyBox: "Schlüsselbox",
        parking: "Parken",
        entrance: "Zugang",
        notes: "Hinweise",
        history: "Auftragshistorie",
        noHistory: "Noch keine Aufträge.",
      }}
      className="w-full max-w-xl"
    />
  )
}
