"use client"

import { ImageUpIcon } from "lucide-react"
import * as React from "react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The texts of the product form. */
export interface ProductFormLabels {
  name: string
  description: string
  price: string
  priceHint: string
  stock: string
  image: string
  imageHint: string
  chooseImage: string
  replaceImage: string
  submit: string
  pending: string
  saved: string
}

export const PRODUCT_FORM_LABELS: ProductFormLabels = {
  name: "Name",
  description: "Description",
  price: "Price",
  priceHint: "In the shop's currency, e.g. 24.90.",
  stock: "Stock",
  image: "Image",
  imageHint: "JPEG, PNG, WebP or SVG, at most 5 MB.",
  chooseImage: "Choose an image",
  replaceImage: "Replace image",
  submit: "Save product",
  pending: "Saving…",
  saved: "Product saved",
}

/** Values of a product being edited. */
export interface ProductFormValues {
  id?: string
  name?: string
  description?: string
  /** The price as typed, e.g. `24.90`. */
  price?: string
  stock?: number
  imageUrl?: string
}

/**
 * The admin form of a product: name, description, price, stock and an image with a preview of
 * the chosen file. Submits `id` (when editing), `name`, `description`, `price`, `stock` and
 * `image` (a `File`, empty when unchanged) to `save`, as `multipart/form-data`.
 */
export function ProductForm({
  save,
  values = {},
  currency = "€",
  labels: custom,
  className,
}: {
  save: Action
  values?: ProductFormValues
  /** Shown in front of the price field. */
  currency?: string
  labels?: Partial<ProductFormLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_FORM_LABELS, ...custom }
  const [preview, setPreview] = React.useState<string | undefined>()
  const shown = preview ?? values.imageUrl
  const choose = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old)
      return file ? URL.createObjectURL(file) : undefined
    })
  }
  return (
    <ActionForm
      action={save}
      submit={labels.submit}
      pendingLabel={labels.pending}
      success={labels.saved}
      onSuccess={() => setPreview(undefined)}
      className={className}
      layout={({ outcome, button }) => (
        <FieldGroup>
          {values.id && <input type="hidden" name="id" value={values.id} />}
          <div className="grid gap-6 md:grid-cols-[12rem_1fr]">
            <Field>
              <FieldLabel htmlFor="product-image">{labels.image}</FieldLabel>
              <label
                htmlFor="product-image"
                className={cn(
                  "group relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-dashed bg-muted/40 text-center text-xs text-muted-foreground transition-colors hover:bg-muted",
                  "has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50"
                )}
              >
                {shown ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shown}
                      alt=""
                      className="absolute inset-0 size-full object-cover"
                    />
                    <span className="absolute inset-x-2 bottom-2 rounded-md bg-background/90 px-2 py-1 text-foreground opacity-0 transition-opacity group-hover:opacity-100">
                      {labels.replaceImage}
                    </span>
                  </>
                ) : (
                  <>
                    <ImageUpIcon aria-hidden className="size-6" />
                    {labels.chooseImage}
                  </>
                )}
                <input
                  id="product-image"
                  name="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={choose}
                  className="sr-only"
                />
              </label>
              <FieldDescription>{labels.imageHint}</FieldDescription>
            </Field>
            <div className="flex flex-col gap-6">
              <Field>
                <FieldLabel htmlFor="product-name">{labels.name}</FieldLabel>
                <Input
                  id="product-name"
                  name="name"
                  defaultValue={values.name}
                  required
                  maxLength={120}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="product-price">
                    {labels.price}
                  </FieldLabel>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
                      {currency}
                    </span>
                    <Input
                      id="product-price"
                      name="price"
                      inputMode="decimal"
                      pattern="[0-9]+([.,][0-9]{1,2})?"
                      defaultValue={values.price}
                      required
                      className="pl-7 tabular-nums"
                    />
                  </div>
                  <FieldDescription>{labels.priceHint}</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="product-stock">
                    {labels.stock}
                  </FieldLabel>
                  <Input
                    id="product-stock"
                    name="stock"
                    type="number"
                    min={0}
                    max={100000}
                    defaultValue={values.stock ?? 0}
                    required
                    className="tabular-nums"
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="product-description">
                  {labels.description}
                </FieldLabel>
                <Textarea
                  id="product-description"
                  name="description"
                  rows={4}
                  maxLength={2000}
                  defaultValue={values.description}
                />
              </Field>
            </div>
          </div>
          {outcome}
          <div className="flex justify-end">{button}</div>
        </FieldGroup>
      )}
    />
  )
}
