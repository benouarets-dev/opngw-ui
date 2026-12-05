"use client"

import * as React from "react"
import {
  BadgeCheckIcon,
  CameraIcon,
  MessageSquareIcon,
  StarIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  XIcon,
} from "lucide-react"

import {
  formatDate,
  formatNumber,
  pluralLabel,
} from "@/components/opngw/commerce-format"
import { Rating } from "@/components/opngw/rating"
import { RatingStars } from "@/components/opngw/storefront-product-card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A customer review of a product. */
export interface ProductReview {
  id: string
  author: string
  /** 1–5. */
  rating: number
  title?: string
  body: string
  /** ISO date. */
  date: string
  /** Bought the product (a verified buyer). */
  verified?: boolean
  /** e.g. "Size M, Navy". */
  variant?: string
  photos?: string[]
  helpful?: number
  unhelpful?: number
  /** The shop's answer. */
  reply?: { author: string; body: string; date: string }
}

/** A review as written in the form; photos are the chosen files. */
export interface ReviewDraft {
  rating: number
  title: string
  body: string
  name: string
  email: string
  photos: File[]
  recommend: boolean
}

/** The texts of the reviews; `{count}`, `{stars}` and `{rating}` are filled in. */
export interface ProductReviewsLabels {
  title: string
  basedOn: string
  /** `basedOn` when the count is singular. */
  basedOnOne?: string
  stars: string
  filterStars: string
  clearFilter: string
  withPhotos: string
  sort: string
  sortNewest: string
  sortHighest: string
  sortLowest: string
  sortHelpful: string
  verified: string
  helpful: string
  wasHelpful: string
  yes: string
  no: string
  reply: string
  showMore: string
  noReviews: string
  noMatches: string
  write: string
  writeTitle: string
  writeDescription: string
  yourRating: string
  reviewTitle: string
  reviewBody: string
  bodyHint: string
  name: string
  email: string
  emailHint: string
  addPhotos: string
  removePhoto: string
  recommend: string
  submit: string
  cancel: string
  thanks: string
  thanksDescription: string
  required: string
  tooShort: string
  photo: string
}

export const PRODUCT_REVIEWS_LABELS: ProductReviewsLabels = {
  title: "Customer reviews",
  basedOn: "Based on {count} reviews",
  basedOnOne: "Based on {count} review",
  stars: "{stars} stars",
  filterStars: "Show {stars}-star reviews ({count})",
  clearFilter: "Show all reviews",
  withPhotos: "With photos",
  sort: "Sort reviews",
  sortNewest: "Newest",
  sortHighest: "Highest rated",
  sortLowest: "Lowest rated",
  sortHelpful: "Most helpful",
  verified: "Verified buyer",
  helpful: "{count} found this helpful",
  wasHelpful: "Was this helpful?",
  yes: "Yes",
  no: "No",
  reply: "Reply from {author}",
  showMore: "Show more reviews",
  noReviews: "No reviews yet. Be the first to write one.",
  noMatches: "No reviews match the filter.",
  write: "Write a review",
  writeTitle: "Write a review",
  writeDescription: "Share your experience with other customers.",
  yourRating: "Your rating",
  reviewTitle: "Title",
  reviewBody: "Review",
  bodyHint: "At least 20 characters.",
  name: "Name",
  email: "Email",
  emailHint: "Not published.",
  addPhotos: "Add photos",
  removePhoto: "Remove photo",
  recommend: "I would recommend this product",
  submit: "Submit review",
  cancel: "Cancel",
  thanks: "Thank you for your review!",
  thanksDescription: "It will appear once it has been checked.",
  required: "Required",
  tooShort: "Too short",
  photo: "Photo {count}",
}

/** Average and count per star (5 → 1) of a list of reviews. */
export function reviewStats(reviews: Pick<ProductReview, "rating">[]) {
  const counts = [5, 4, 3, 2, 1].map(
    (s) => reviews.filter((r) => Math.round(r.rating) === s).length
  )
  const average = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0
  return { average, count: reviews.length, counts }
}

/**
 * The summary of a product's reviews: the average with stars, the count and a histogram of
 * 5 → 1 stars. Each bar is a button that filters the list (`onFilter`); the chosen one stays
 * highlighted.
 */
export function ReviewSummary({
  average,
  count,
  counts,
  filter,
  onFilter,
  action,
  locale,
  labels: custom,
  className,
}: {
  average: number
  count: number
  /** Counts of 5, 4, 3, 2 and 1 stars. */
  counts: number[]
  filter?: number | null
  onFilter?: (stars: number | null) => void
  /** Under the histogram, e.g. the Write a review button. */
  action?: React.ReactNode
  locale?: string
  labels?: Partial<ProductReviewsLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_REVIEWS_LABELS, ...custom }
  const max = Math.max(1, ...counts)
  return (
    <div
      data-slot="review-summary"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex items-center gap-3">
        <span className="text-4xl font-semibold tabular-nums">
          {formatNumber(average, locale, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}
        </span>
        <div className="flex flex-col gap-1">
          <RatingStars rating={average} size="default" locale={locale} />
          <span className="text-sm text-muted-foreground">
            {pluralLabel(
              count,
              labels.basedOn,
              labels.basedOnOne,
              locale
            ).replace("{count}", formatNumber(count, locale))}
          </span>
        </div>
      </div>
      <ul className="flex flex-col gap-1">
        {counts.map((n, i) => {
          const stars = 5 - i
          const active = filter === stars
          const row = (
            <>
              <span className="flex w-8 items-center gap-0.5 tabular-nums">
                {stars}
                <StarIcon
                  aria-hidden
                  className="size-3 fill-warning text-warning"
                />
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-warning"
                  style={{ width: `${(n / max) * 100}%` }}
                />
              </span>
              <span className="w-8 text-right text-muted-foreground tabular-nums">
                {n}
              </span>
            </>
          )
          return (
            <li key={stars}>
              {onFilter ? (
                <button
                  type="button"
                  aria-pressed={active}
                  aria-label={labels.filterStars
                    .replace("{stars}", String(stars))
                    .replace("{count}", String(n))}
                  disabled={n === 0}
                  onClick={() => onFilter(active ? null : stars)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-sm transition outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50",
                    active && "bg-muted"
                  )}
                >
                  {row}
                </button>
              ) : (
                <div className="flex items-center gap-2 px-1 py-0.5 text-sm">
                  {row}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {filter != null && onFilter && (
        <Button
          variant="link"
          size="sm"
          className="self-start px-0"
          onClick={() => onFilter(null)}
        >
          {labels.clearFilter}
        </Button>
      )}
      {action}
    </div>
  )
}

type Sort = "newest" | "highest" | "lowest" | "helpful"

/**
 * The list of reviews: a sort menu and a With photos toggle, then per review the stars, title,
 * author with a verified-buyer badge, date, variant, text, photos (open larger), the shop's reply
 * and Yes/No helpful votes (`onVote`). Shows `pageSize` at a time with Show more.
 */
export function ReviewList({
  reviews,
  starFilter,
  onVote,
  pageSize = 5,
  locale,
  labels: custom,
  className,
}: {
  reviews: ProductReview[]
  /** Only reviews with this many stars. */
  starFilter?: number | null
  onVote?: (reviewId: string, helpful: boolean) => void
  pageSize?: number
  locale?: string
  labels?: Partial<ProductReviewsLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_REVIEWS_LABELS, ...custom }
  const [sort, setSort] = React.useState<Sort>("newest")
  const [photosOnly, setPhotosOnly] = React.useState(false)
  const [shown, setShown] = React.useState(pageSize)
  const [voted, setVoted] = React.useState<Record<string, boolean>>({})
  const [photo, setPhoto] = React.useState<string | null>(null)
  const list = reviews
    .filter((r) => starFilter == null || Math.round(r.rating) === starFilter)
    .filter((r) => !photosOnly || (r.photos?.length ?? 0) > 0)
    .sort((a, b) =>
      sort === "highest"
        ? b.rating - a.rating
        : sort === "lowest"
          ? a.rating - b.rating
          : sort === "helpful"
            ? (b.helpful ?? 0) - (a.helpful ?? 0)
            : b.date.localeCompare(a.date)
    )
  return (
    <div
      data-slot="review-list"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label={labels.sort}
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="h-8 rounded-lg border bg-background px-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="newest">{labels.sortNewest}</option>
          <option value="highest">{labels.sortHighest}</option>
          <option value="lowest">{labels.sortLowest}</option>
          <option value="helpful">{labels.sortHelpful}</option>
        </select>
        <Button
          variant={photosOnly ? "secondary" : "outline"}
          size="sm"
          aria-pressed={photosOnly}
          onClick={() => setPhotosOnly((v) => !v)}
        >
          <CameraIcon />
          {labels.withPhotos}
        </Button>
      </div>
      {list.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {reviews.length === 0 ? labels.noReviews : labels.noMatches}
        </p>
      ) : (
        <ul className="divide-y">
          {list.slice(0, shown).map((r) => (
            <li key={r.id} className="flex flex-col gap-2 py-5 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <RatingStars rating={r.rating} locale={locale} />
                <time
                  dateTime={r.date}
                  className="text-xs text-muted-foreground"
                >
                  {formatDate(r.date, locale)}
                </time>
              </div>
              {r.title && <p className="font-medium">{r.title}</p>}
              <p className="text-sm leading-relaxed text-pretty">{r.body}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{r.author}</span>
                {r.verified && (
                  <span className="inline-flex items-center gap-1 text-success">
                    <BadgeCheckIcon aria-hidden className="size-3.5" />
                    {labels.verified}
                  </span>
                )}
                {r.variant && <span>{r.variant}</span>}
              </p>
              {r.photos && r.photos.length > 0 && (
                <div className="flex gap-2">
                  {r.photos.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setPhoto(src)}
                      aria-label={labels.photo.replace(
                        "{count}",
                        String(i + 1)
                      )}
                      className="size-16 overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="size-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
              {r.reply && (
                <div className="ml-4 flex flex-col gap-1 rounded-lg bg-muted/50 p-3 text-sm">
                  <p className="flex items-center gap-1.5 text-xs font-medium">
                    <MessageSquareIcon aria-hidden className="size-3.5" />
                    {labels.reply.replace("{author}", r.reply.author)}
                  </p>
                  <p>{r.reply.body}</p>
                </div>
              )}
              {onVote && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{labels.wasHelpful}</span>
                  {([true, false] as const).map((up) => (
                    <Button
                      key={String(up)}
                      variant="ghost"
                      size="xs"
                      aria-pressed={voted[r.id] === up}
                      disabled={voted[r.id] !== undefined}
                      onClick={() => {
                        setVoted((v) => ({ ...v, [r.id]: up }))
                        onVote(r.id, up)
                      }}
                    >
                      {up ? <ThumbsUpIcon /> : <ThumbsDownIcon />}
                      {up ? labels.yes : labels.no}
                      <span className="tabular-nums">
                        (
                        {(up ? (r.helpful ?? 0) : (r.unhelpful ?? 0)) +
                          (voted[r.id] === up ? 1 : 0)}
                        )
                      </span>
                    </Button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && (
        <Button
          variant="outline"
          className="self-center"
          onClick={() => setShown((n) => n + pageSize)}
        >
          {labels.showMore}
        </Button>
      )}
      <Dialog open={photo !== null} onOpenChange={(o) => !o && setPhoto(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogTitle className="sr-only">{labels.withPhotos}</DialogTitle>
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="w-full rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/**
 * The review form: star rating, title, text (min. 20 characters), name, email (not published),
 * up to `maxPhotos` photos with previews and a recommend box. Validates on submit and calls
 * `onSubmit` with the draft; afterwards shows a thank-you note.
 */
export function WriteReview({
  onSubmit,
  onCancel,
  maxPhotos = 4,
  labels: custom,
  className,
}: {
  onSubmit: (draft: ReviewDraft) => void | Promise<void>
  onCancel?: () => void
  maxPhotos?: number
  labels?: Partial<ProductReviewsLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_REVIEWS_LABELS, ...custom }
  const id = React.useId()
  const [rating, setRating] = React.useState(0)
  const [photos, setPhotos] = React.useState<{ file: File; url: string }[]>([])
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [sent, setSent] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  if (sent) {
    return (
      <div
        role="status"
        className={cn(
          "flex flex-col items-center gap-2 py-8 text-center",
          className
        )}
      >
        <BadgeCheckIcon aria-hidden className="size-10 text-success" />
        <p className="font-medium">{labels.thanks}</p>
        <p className="text-sm text-muted-foreground">
          {labels.thanksDescription}
        </p>
      </div>
    )
  }
  const field = (
    name: string,
    label: string,
    control: React.ReactNode,
    hint?: string
  ) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-${name}`} className="text-sm font-medium">
        {label}
      </label>
      {control}
      {errors[name] ? (
        <p id={`${id}-${name}-error`} className="text-xs text-destructive">
          {errors[name]}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  )
  const invalid = (name: string) => ({
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  })
  return (
    <form
      data-slot="write-review"
      noValidate
      className={cn("flex flex-col gap-4", className)}
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const draft: ReviewDraft = {
          rating,
          title: String(data.get("title") ?? "").trim(),
          body: String(data.get("body") ?? "").trim(),
          name: String(data.get("name") ?? "").trim(),
          email: String(data.get("email") ?? "").trim(),
          photos: photos.map((p) => p.file),
          recommend: data.get("recommend") === "on",
        }
        const next: Record<string, string> = {}
        if (!draft.rating) next.rating = labels.required
        if (!draft.title) next.title = labels.required
        if (draft.body.length < 20)
          next.body = draft.body ? labels.tooShort : labels.required
        if (!draft.name) next.name = labels.required
        if (!/^\S+@\S+\.\S+$/.test(draft.email)) next.email = labels.required
        setErrors(next)
        if (Object.keys(next).length) return
        setBusy(true)
        await onSubmit(draft)
        setBusy(false)
        photos.forEach((p) => URL.revokeObjectURL(p.url))
        setSent(true)
      }}
    >
      <div className="flex flex-col gap-1.5">
        <span id={`${id}-rating`} className="text-sm font-medium">
          {labels.yourRating}
        </span>
        <Rating
          value={rating}
          onValueChange={setRating}
          size="lg"
          aria-labelledby={`${id}-rating`}
          aria-invalid={!!errors.rating}
        />
        {errors.rating && (
          <p className="text-xs text-destructive">{errors.rating}</p>
        )}
      </div>
      {field(
        "title",
        labels.reviewTitle,
        <Input id={`${id}-title`} name="title" {...invalid("title")} />
      )}
      {field(
        "body",
        labels.reviewBody,
        <Textarea
          id={`${id}-body`}
          name="body"
          rows={4}
          {...invalid("body")}
        />,
        labels.bodyHint
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {field(
          "name",
          labels.name,
          <Input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            {...invalid("name")}
          />
        )}
        {field(
          "email",
          labels.email,
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            {...invalid("email")}
          />,
          labels.emailHint
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {photos.map((p, i) => (
          <div
            key={p.url}
            className="relative size-16 overflow-hidden rounded-lg bg-muted"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.url}
              alt={labels.photo.replace("{count}", String(i + 1))}
              className="size-full object-cover"
            />
            <button
              type="button"
              aria-label={labels.removePhoto}
              onClick={() => {
                URL.revokeObjectURL(p.url)
                setPhotos((list) => list.filter((x) => x !== p))
              }}
              className="absolute top-0.5 right-0.5 rounded-full bg-background/90 p-0.5"
            >
              <XIcon className="size-3" />
            </button>
          </div>
        ))}
        {photos.length < maxPhotos && (
          <label className="inline-flex h-16 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 text-sm text-muted-foreground hover:bg-muted has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
            <CameraIcon aria-hidden className="size-4" />
            {labels.addPhotos}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])].slice(
                  0,
                  maxPhotos - photos.length
                )
                setPhotos((list) => [
                  ...list,
                  ...files.map((file) => ({
                    file,
                    url: URL.createObjectURL(file),
                  })),
                ])
                e.target.value = ""
              }}
            />
          </label>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="recommend"
          defaultChecked
          className="size-4 accent-primary"
        />
        {labels.recommend}
      </label>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {labels.cancel}
          </Button>
        )}
        <Button type="submit" disabled={busy}>
          {labels.submit}
        </Button>
      </div>
    </form>
  )
}

/**
 * A product's whole review section: the summary with its star filter and a Write a review
 * button (opening the form in a dialog), and the list. `layout="side"` puts the summary in a
 * column beside the list, `stacked` above it.
 */
export function ProductReviews({
  reviews,
  onSubmitReview,
  onVote,
  layout = "side",
  pageSize,
  locale,
  labels: custom,
  className,
}: {
  reviews: ProductReview[]
  onSubmitReview?: (draft: ReviewDraft) => void | Promise<void>
  onVote?: (reviewId: string, helpful: boolean) => void
  layout?: "side" | "stacked"
  pageSize?: number
  locale?: string
  labels?: Partial<ProductReviewsLabels>
  className?: string
}) {
  const labels = { ...PRODUCT_REVIEWS_LABELS, ...custom }
  const [filter, setFilter] = React.useState<number | null>(null)
  const [writing, setWriting] = React.useState(false)
  const stats = reviewStats(reviews)
  return (
    <section
      data-slot="product-reviews"
      aria-label={labels.title}
      className={cn(
        "grid grid-cols-1 gap-8",
        layout === "side" && "md:grid-cols-[18rem_minmax(0,1fr)]",
        className
      )}
    >
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">{labels.title}</h2>
        <ReviewSummary
          {...stats}
          filter={filter}
          onFilter={setFilter}
          locale={locale}
          labels={labels}
          action={
            onSubmitReview && (
              <Button variant="outline" onClick={() => setWriting(true)}>
                {labels.write}
              </Button>
            )
          }
        />
      </div>
      <ReviewList
        reviews={reviews}
        starFilter={filter}
        onVote={onVote}
        pageSize={pageSize}
        locale={locale}
        labels={labels}
      />
      {onSubmitReview && (
        <Dialog open={writing} onOpenChange={setWriting}>
          <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{labels.writeTitle}</DialogTitle>
              <DialogDescription>{labels.writeDescription}</DialogDescription>
            </DialogHeader>
            <WriteReview
              onSubmit={onSubmitReview}
              onCancel={() => setWriting(false)}
              labels={labels}
            />
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}
