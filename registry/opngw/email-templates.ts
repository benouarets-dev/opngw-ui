// Starter templates of the email builder as plain JSON documents: welcome, double opt-in
// confirmation, a newsletter issue and the unsubscribe confirmation. Pure data, usable on the
// server (e.g. to send the confirmation email) and as `templates` of the builder.
import type { EmailDocument } from "@/components/opngw/email-render"

/** A named email document the builder can load. */
export interface EmailTemplate {
  id: string
  name: string
  description?: string
  /** The subject a campaign takes over with the template. */
  subject?: string
  document: EmailDocument
}

const FOOTER = {
  type: "footer",
  text: "You receive this email because you subscribed to the Northwind newsletter.",
  address: "Northwind Labs GmbH\nTorstraße 12\n10119 Berlin, Germany",
  unsubscribeLabel: "Unsubscribe",
  unsubscribeUrl: "{{unsubscribe_url}}",
  align: "center",
} as const

const SETTINGS = {
  width: 600,
  background: "#f4f4f5",
  contentBackground: "#ffffff",
  fontFamily: "Helvetica, Arial, sans-serif",
  textColor: "#18181b",
  linkColor: "#18181b",
  fontSize: 16,
} as const

/** "Welcome to the newsletter", sent after the confirmation. */
export const WELCOME_TEMPLATE: EmailTemplate = {
  id: "welcome",
  name: "Welcome",
  description: "Sent once a subscription is confirmed.",
  subject: "Welcome to the Northwind newsletter",
  document: {
    version: 1,
    settings: {
      ...SETTINGS,
      preheader: "Thanks for subscribing – here is what to expect.",
    },
    blocks: [
      { id: "w-spacer", type: "spacer", height: 16 },
      {
        id: "w-heading",
        type: "heading",
        level: 1,
        text: "Welcome aboard, {{first_name}}",
        align: "left",
      },
      {
        id: "w-text",
        type: "text",
        html: "<p>Thanks for subscribing. Once a month you get:</p><ul><li><strong>Product news</strong> before anyone else</li><li>Guides from the team</li><li>Invitations to <em>community calls</em></li></ul><p>Reply to this email any time – a human reads it.</p>",
      },
      {
        id: "w-button",
        type: "button",
        label: "Read the latest issue",
        href: "https://example.com/newsletter/latest",
        align: "left",
        color: "#18181b",
        textColor: "#ffffff",
        radius: 6,
      },
      { id: "w-divider", type: "divider", color: "#e4e4e7" },
      { id: "w-footer", ...FOOTER },
    ],
  },
}

/** The double opt-in email: one button to `{{confirm_url}}`. */
export const DOUBLE_OPT_IN_TEMPLATE: EmailTemplate = {
  id: "double-opt-in",
  name: "Confirm subscription",
  description: "The double opt-in email with the confirmation link.",
  subject: "Confirm your subscription",
  document: {
    version: 1,
    settings: {
      ...SETTINGS,
      preheader: "One click to confirm – the link is valid for 48 hours.",
    },
    blocks: [
      { id: "c-spacer", type: "spacer", height: 16 },
      {
        id: "c-heading",
        type: "heading",
        level: 1,
        text: "Confirm your subscription",
        align: "center",
      },
      {
        id: "c-text",
        type: "text",
        align: "center",
        html: "<p>Hi {{first_name}}, please confirm that you want to receive the Northwind newsletter. The link is valid for 48 hours.</p>",
      },
      {
        id: "c-button",
        type: "button",
        label: "Confirm subscription",
        href: "{{confirm_url}}",
        align: "center",
        color: "#18181b",
        textColor: "#ffffff",
        radius: 6,
      },
      {
        id: "c-hint",
        type: "text",
        align: "center",
        fontSize: 13,
        color: "#71717a",
        html: "<p>If you did not sign up, ignore this email – you will not be subscribed.</p>",
      },
      {
        id: "c-footer",
        type: "footer",
        text: "This email was sent because someone entered this address on northwind.example.",
        address: FOOTER.address,
        unsubscribeLabel: "This was not me",
        unsubscribeUrl: "{{unsubscribe_url}}",
        align: "center",
      },
    ],
  },
}

/** A newsletter issue: hero image, lead story, two columns, social links and the footer. */
export const NEWSLETTER_ISSUE_TEMPLATE: EmailTemplate = {
  id: "newsletter-issue",
  name: "Newsletter issue",
  description: "Hero, lead story, two teasers in columns and social links.",
  subject: "Northwind Notes #42: faster builds, new regions",
  document: {
    version: 1,
    settings: {
      ...SETTINGS,
      preheader: "Builds got 40 % faster, and two new regions are live.",
    },
    blocks: [
      {
        id: "n-masthead",
        type: "heading",
        level: 3,
        text: "Northwind Notes · Issue 42",
        align: "center",
        color: "#71717a",
        padding: [20, 24, 12, 24],
      },
      {
        id: "n-hero",
        type: "image",
        src: "https://placehold.co/1200x600/18181b/fafafa/png?text=Northwind+Notes",
        alt: "Northwind Notes, issue 42",
        align: "center",
        padding: [0, 0, 0, 0],
      },
      {
        id: "n-lead",
        type: "section",
        padding: [24, 24, 8, 24],
        children: [
          {
            id: "n-lead-heading",
            type: "heading",
            level: 2,
            text: "Builds are 40 % faster",
            padding: [0, 0, 8, 0],
          },
          {
            id: "n-lead-text",
            type: "text",
            padding: [0, 0, 8, 0],
            html: '<p>Hi {{first_name}}, the new build cache shares layers between branches. Read <a href="https://example.com/blog/build-cache">how it works</a> and what changes for you.</p>',
          },
          {
            id: "n-lead-button",
            type: "button",
            label: "Read the story",
            href: "https://example.com/blog/build-cache",
            align: "left",
            padding: [8, 0, 0, 0],
          },
        ],
      },
      {
        id: "n-columns",
        type: "columns",
        padding: [16, 24, 16, 24],
        gap: 16,
        columns: [
          [
            {
              id: "n-col1-heading",
              type: "heading",
              level: 3,
              text: "Two new regions",
              padding: [0, 0, 4, 0],
            },
            {
              id: "n-col1-text",
              type: "text",
              fontSize: 14,
              padding: [0, 0, 0, 0],
              html: "<p>Frankfurt and Helsinki are live for databases and storage.</p>",
            },
          ],
          [
            {
              id: "n-col2-heading",
              type: "heading",
              level: 3,
              text: "Community call",
              padding: [0, 0, 4, 0],
            },
            {
              id: "n-col2-text",
              type: "text",
              fontSize: 14,
              padding: [0, 0, 0, 0],
              html: '<p>Thursday, 18:00 CET. <a href="https://example.com/events">Save a seat</a>.</p>',
            },
          ],
        ],
      },
      { id: "n-divider", type: "divider", color: "#e4e4e7" },
      {
        id: "n-social",
        type: "social",
        align: "center",
        links: [
          { label: "Mastodon", href: "https://mastodon.social/@northwind" },
          { label: "GitHub", href: "https://github.com/northwind" },
          { label: "Blog", href: "https://example.com/blog" },
        ],
      },
      {
        id: "n-footer",
        ...FOOTER,
        preferencesLabel: "Manage preferences",
        preferencesUrl: "https://example.com/preferences",
      },
    ],
  },
}

/** Sent after an unsubscribe: what happened and a way back. */
export const UNSUBSCRIBE_CONFIRMATION_TEMPLATE: EmailTemplate = {
  id: "unsubscribe-confirmation",
  name: "Unsubscribe confirmation",
  description: "Confirms an unsubscribe and offers to resubscribe.",
  subject: "You have been unsubscribed",
  document: {
    version: 1,
    settings: {
      ...SETTINGS,
      preheader: "You will not get any more newsletters from us.",
    },
    blocks: [
      { id: "u-spacer", type: "spacer", height: 16 },
      {
        id: "u-heading",
        type: "heading",
        level: 1,
        text: "You have been unsubscribed",
        align: "center",
      },
      {
        id: "u-text",
        type: "text",
        align: "center",
        html: "<p>We are sorry to see you go, {{first_name}}. You will not receive the Northwind newsletter any more. Unsubscribed by mistake?</p>",
      },
      {
        id: "u-button",
        type: "button",
        label: "Resubscribe",
        href: "https://example.com/newsletter/resubscribe",
        align: "center",
        color: "#e4e4e7",
        textColor: "#18181b",
        radius: 6,
      },
      {
        id: "u-footer",
        type: "footer",
        text: "This is the last email you get from this list.",
        address: FOOTER.address,
        unsubscribeLabel: "Privacy policy",
        unsubscribeUrl: "https://example.com/privacy",
        align: "center",
      },
    ],
  },
}

/** The four starter templates, in this order. */
export const EMAIL_TEMPLATES: EmailTemplate[] = [
  WELCOME_TEMPLATE,
  DOUBLE_OPT_IN_TEMPLATE,
  NEWSLETTER_ISSUE_TEMPLATE,
  UNSUBSCRIBE_CONFIRMATION_TEMPLATE,
]
