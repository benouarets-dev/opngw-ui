"use client"

import * as React from "react"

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
  /** Shown when `collectEmail` is on. */
  email?: string
  emailHint?: string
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
  email: "Email",
  emailHint: "For the order confirmation and shipping updates.",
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
  email?: string
  address?: string
  postalCode?: string
  city?: string
  country?: string
}

/**
 * The checkout: name, shipping address and an optional note, then "Place order". Submits the
 * fields `name`, `address`, `postalCode`, `city`, `country` and `note` to `placeOrder` (a Server
 * Action that creates the order and redirects). `collectEmail` adds a required `email` field.
 * `payment` replaces the payment hint (e.g. a `PaymentMethodPicker` or a provider's element).
 */
export function CheckoutForm({
  placeOrder,
  defaults = {},
  collectEmail = false,
  payment,
  summary,
  labels: custom,
  className,
}: {
  /** A Server Action receiving the fields; it creates the order and redirects. */
  placeOrder: Action
  /** Prefilled values (a returning customer). */
  defaults?: CheckoutValues
  /** Asks for an email address (guest checkout). */
  collectEmail?: boolean
  /** The payment step's content; without it a hint says payment is simulated. */
  payment?: React.ReactNode
  /** Shown above the submit button, e.g. the order total and terms. */
  summary?: React.ReactNode
  labels?: Partial<CheckoutFormLabels>
  className?: string
}) {
  const labels = { ...CHECKOUT_FORM_LABELS, ...custom }
  const id = React.useId()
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
              <FieldLabel htmlFor={`${id}-name`}>{labels.name}</FieldLabel>
              <Input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                defaultValue={defaults.name}
                required
                maxLength={120}
              />
            </Field>
            {collectEmail && (
              <Field>
                <FieldLabel htmlFor={`${id}-email`}>{labels.email}</FieldLabel>
                <Input
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={defaults.email}
                  required
                  maxLength={254}
                  aria-describedby={`${id}-email-hint`}
                />
                {labels.emailHint && (
                  <FieldDescription id={`${id}-email-hint`}>
                    {labels.emailHint}
                  </FieldDescription>
                )}
              </Field>
            )}
          </FieldSet>
          <FieldSet>
            <FieldLegend>{labels.shipping}</FieldLegend>
            <Field>
              <FieldLabel htmlFor={`${id}-address`}>
                {labels.address}
              </FieldLabel>
              <Input
                id={`${id}-address`}
                name="address"
                autoComplete="street-address"
                defaultValue={defaults.address}
                required
                maxLength={200}
              />
            </Field>
            <div className="grid gap-4 @sm:grid-cols-[10rem_minmax(0,1fr)]">
              <Field>
                <FieldLabel htmlFor={`${id}-postal`}>
                  {labels.postalCode}
                </FieldLabel>
                <Input
                  id={`${id}-postal`}
                  name="postalCode"
                  autoComplete="postal-code"
                  defaultValue={defaults.postalCode}
                  required
                  maxLength={20}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={`${id}-city`}>{labels.city}</FieldLabel>
                <Input
                  id={`${id}-city`}
                  name="city"
                  autoComplete="address-level2"
                  defaultValue={defaults.city}
                  required
                  maxLength={100}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor={`${id}-country`}>
                {labels.country}
              </FieldLabel>
              <Input
                id={`${id}-country`}
                name="country"
                autoComplete="country-name"
                defaultValue={defaults.country}
                required
                maxLength={60}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-note`}>{labels.note}</FieldLabel>
              <Textarea
                id={`${id}-note`}
                name="note"
                rows={2}
                maxLength={500}
                aria-describedby={`${id}-note-hint`}
              />
              <FieldDescription id={`${id}-note-hint`}>
                {labels.noteHint}
              </FieldDescription>
            </Field>
          </FieldSet>
          <FieldSet>
            <FieldLegend>{labels.payment}</FieldLegend>
            {payment ?? (
              <FieldDescription>{labels.paymentHint}</FieldDescription>
            )}
          </FieldSet>
          {summary}
          {outcome}
          <div className="[&_button]:w-full">{button}</div>
        </FieldGroup>
      )}
    />
  )
}
