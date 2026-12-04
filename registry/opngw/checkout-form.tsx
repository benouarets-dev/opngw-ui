"use client"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

/** The texts of the checkout form. */
export interface CheckoutFormLabels {
  contact: string
  name: string
  shipping: string
  address: string
  postalCode: string
  city: string
  country: string
  note: string
  noteHint: string
  payment: string
  paymentHint: string
  submit: string
  pending: string
}

export const CHECKOUT_FORM_LABELS: CheckoutFormLabels = {
  contact: "Contact",
  name: "Full name",
  shipping: "Shipping address",
  address: "Street and number",
  postalCode: "Postal code",
  city: "City",
  country: "Country",
  note: "Note",
  noteHint: "Optional: a delivery note.",
  payment: "Payment",
  paymentHint: "Payment is simulated: nothing is charged.",
  submit: "Place order",
  pending: "Placing order…",
}

/** Default values of the fields (a returning customer). */
export interface CheckoutValues {
  name?: string
  address?: string
  postalCode?: string
  city?: string
  country?: string
}

/**
 * The checkout: name, shipping address and an optional note, then "Place order". Submits the
 * fields `name`, `address`, `postalCode`, `city`, `country` and `note` to `placeOrder` (a Server
 * Action that creates the order and redirects). `payment` replaces the payment hint (e.g. a
 * provider's element).
 */
export function CheckoutForm({
  placeOrder,
  defaults = {},
  payment,
  labels: custom,
  className,
}: {
  placeOrder: Action
  defaults?: CheckoutValues
  payment?: React.ReactNode
  labels?: Partial<CheckoutFormLabels>
  className?: string
}) {
  const labels = { ...CHECKOUT_FORM_LABELS, ...custom }
  return (
    <ActionForm
      action={placeOrder}
      submit={labels.submit}
      pendingLabel={labels.pending}
      success={false}
      size="lg"
      className={className}
      layout={({ outcome, button }) => (
        <FieldGroup>
          <FieldSet>
            <FieldLegend>{labels.contact}</FieldLegend>
            <Field>
              <FieldLabel htmlFor="checkout-name">{labels.name}</FieldLabel>
              <Input
                id="checkout-name"
                name="name"
                autoComplete="name"
                defaultValue={defaults.name}
                required
                maxLength={120}
              />
            </Field>
          </FieldSet>
          <FieldSet>
            <FieldLegend>{labels.shipping}</FieldLegend>
            <Field>
              <FieldLabel htmlFor="checkout-address">
                {labels.address}
              </FieldLabel>
              <Input
                id="checkout-address"
                name="address"
                autoComplete="street-address"
                defaultValue={defaults.address}
                required
                maxLength={200}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
              <Field>
                <FieldLabel htmlFor="checkout-postal">
                  {labels.postalCode}
                </FieldLabel>
                <Input
                  id="checkout-postal"
                  name="postalCode"
                  autoComplete="postal-code"
                  defaultValue={defaults.postalCode}
                  required
                  maxLength={20}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="checkout-city">{labels.city}</FieldLabel>
                <Input
                  id="checkout-city"
                  name="city"
                  autoComplete="address-level2"
                  defaultValue={defaults.city}
                  required
                  maxLength={100}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="checkout-country">
                {labels.country}
              </FieldLabel>
              <Input
                id="checkout-country"
                name="country"
                autoComplete="country-name"
                defaultValue={defaults.country}
                required
                maxLength={60}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="checkout-note">{labels.note}</FieldLabel>
              <Textarea
                id="checkout-note"
                name="note"
                rows={2}
                maxLength={500}
              />
              <FieldDescription>{labels.noteHint}</FieldDescription>
            </Field>
          </FieldSet>
          <FieldSet>
            <FieldLegend>{labels.payment}</FieldLegend>
            {payment ?? (
              <FieldDescription>{labels.paymentHint}</FieldDescription>
            )}
          </FieldSet>
          {outcome}
          <div className="[&_button]:w-full">{button}</div>
        </FieldGroup>
      )}
    />
  )
}
