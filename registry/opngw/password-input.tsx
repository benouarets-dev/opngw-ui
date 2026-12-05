"use client"

import { CheckIcon, EyeIcon, EyeOffIcon, XIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/** One rule of the checklist; `test` gets the password. */
export interface PasswordRule {
  id: string
  label: string
  test: (password: string) => boolean
}

export interface PasswordInputLabels {
  show: string
  hide: string
  capsLock: string
  /** Before the strength, e.g. “Strength: good”. */
  strength: string
  /** From no rule met to all rules met. */
  levels: [string, string, string, string]
  /** The rules list for screen readers. */
  rules: string
  met: string
  notMet: string
}

export const PASSWORD_INPUT_LABELS: PasswordInputLabels = {
  show: "Show password",
  hide: "Hide password",
  capsLock: "Caps Lock is on",
  strength: "Strength",
  levels: ["Weak", "Fair", "Good", "Strong"],
  rules: "Password requirements",
  met: "met",
  notMet: "not met",
}

/** Length, upper and lower case, a digit and a symbol; replace them through `rules`. */
export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: "length",
    label: "At least 12 characters",
    test: (p) => p.length >= 12,
  },
  {
    id: "case",
    label: "Upper and lower case letters",
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { id: "digit", label: "A number", test: (p) => /\d/.test(p) },
  {
    id: "symbol",
    label: "A symbol",
    test: (p) => /[^A-Za-z0-9]/.test(p),
  },
]

const SIZES = {
  sm: "h-7 text-xs",
  default: "h-8 text-sm",
  lg: "h-9 text-sm",
} as const

const LEVEL_COLORS = [
  "bg-destructive",
  "bg-warning",
  "bg-info",
  "bg-success",
] as const

/**
 * A password field with a show/hide toggle, a Caps Lock hint and, for new passwords, a strength
 * meter with a checklist of rules. The strength is the share of rules met.
 */
export function PasswordInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  name,
  id,
  placeholder,
  autoComplete = "current-password",
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  size = "default",
  showStrength = false,
  rules = PASSWORD_RULES,
  labels: custom,
  className,
}: {
  /** Leave undefined for an uncontrolled field. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  id?: string
  placeholder?: string
  /** `new-password` for sign-up and change forms. */
  autoComplete?: "current-password" | "new-password" | "off"
  disabled?: boolean
  required?: boolean
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  "aria-labelledby"?: string
  "aria-label"?: string
  size?: keyof typeof SIZES
  /** The strength meter and the rules checklist. */
  showStrength?: boolean
  rules?: PasswordRule[]
  labels?: Partial<PasswordInputLabels>
  className?: string
}) {
  const labels = { ...PASSWORD_INPUT_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const [visible, setVisible] = React.useState(false)
  const [capsLock, setCapsLock] = React.useState(false)
  const hintId = React.useId()
  const strengthId = React.useId()

  const met = rules.map((rule) => rule.test(value))
  const score = rules.length ? met.filter(Boolean).length / rules.length : 0
  const level = value ? Math.min(3, Math.floor(score * 3.999)) : -1

  const described =
    [describedBy, capsLock && hintId, showStrength && strengthId]
      .filter(Boolean)
      .join(" ") || undefined

  function caps(event: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState("CapsLock"))
  }

  return (
    <div
      data-slot="password-input"
      className={cn("flex w-full flex-col gap-2", className)}
    >
      <div
        className={cn(
          "flex w-full min-w-0 items-center rounded-lg border border-input bg-transparent pr-1 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          invalid &&
            "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
          disabled && "opacity-50",
          SIZES[size]
        )}
      >
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          spellCheck={false}
          autoCapitalize="none"
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={described}
          aria-labelledby={labelledBy}
          aria-label={ariaLabel}
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          onChange={(event) => {
            if (valueProp === undefined) setInner(event.target.value)
            onValueChange?.(event.target.value)
          }}
          onKeyDown={caps}
          onKeyUp={caps}
          onBlur={() => setCapsLock(false)}
        />
        <button
          type="button"
          aria-label={visible ? labels.hide : labels.show}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {visible ? (
            <EyeOffIcon className="size-4" />
          ) : (
            <EyeIcon className="size-4" />
          )}
        </button>
      </div>
      {capsLock && (
        <p id={hintId} role="status" className="text-xs text-warning">
          {labels.capsLock}
        </p>
      )}
      {showStrength && (
        <div id={strengthId} className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div aria-hidden className="grid flex-1 grid-cols-4 gap-1">
              {LEVEL_COLORS.map((color, i) => (
                <span
                  key={color}
                  className={cn(
                    "h-1 rounded-full bg-muted transition-colors",
                    i <= level && LEVEL_COLORS[level]
                  )}
                />
              ))}
            </div>
            <span
              aria-live="polite"
              className="min-w-24 text-right text-xs text-muted-foreground"
            >
              {level >= 0 && `${labels.strength}: ${labels.levels[level]}`}
            </span>
          </div>
          <ul aria-label={labels.rules} className="grid gap-1 sm:grid-cols-2">
            {rules.map((rule, i) => (
              <li
                key={rule.id}
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  met[i] ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {met[i] ? (
                  <CheckIcon aria-hidden className="size-3.5 text-success" />
                ) : (
                  <XIcon aria-hidden className="size-3.5" />
                )}
                {rule.label}
                <span className="sr-only">
                  , {met[i] ? labels.met : labels.notMet}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
