// Generated from the Referalli OpenAPI document. Do not edit by hand:
// run `pnpm --filter referalli gen` after changing the API.

export type NativeImportPartnerRow = {
  type: "partner";
  /** Idempotency key of the row; default is the commission `reference`, else a hash of the row. */
  key?: string;
  programId: string;
  externalRef: string;
  /** Required for a partner not yet in Referalli. */
  email?: string;
  displayName?: string;
  coupon?: string | Array<string>;
  links?: Array<{
    code: string;
    label?: string;
    status?: "active" | "disabled";
    cookieWindowDays?: number;
    commission?: {
      bps: number;
    };
    destinationUrl?: string;
  }>;
};

export type NativeImportReferralRow = {
  type: "referral";
  /** Idempotency key of the row; default is the commission `reference`, else a hash of the row. */
  key?: string;
  programId: string;
  partnerExternalRef: string;
  customerRef: string;
  /** When the customer was referred. One of `referredAt` or `signedUpAt` is required. */
  referredAt?: string;
  /** Alias of `referredAt`; `referredAt` wins when both are sent. */
  signedUpAt?: string;
  matchedVia?: "import";
  payBounties?: false;
};

export type NativeImportCommissionRow = {
  type: "commission";
  /** Idempotency key of the row; default is the commission `reference`, else a hash of the row. */
  key?: string;
  programId: string;
  partnerExternalRef: string;
  /** Links the line to the customer's imported referral; needed for it to count as the referral's earnings. */
  customerRef?: string;
  amountMinor: number;
  currency: string;
  /** `pending` and `held` (needs `holdUntil`): earned, waiting. `approved`: approved, not paid. `paid`: earned, approved and paid. `reversed`: earned then reversed, net zero. */
  state: "pending" | "held" | "approved" | "paid" | "reversed";
  /** Only with `paid`. */
  paidAt?: string;
  /** Only with `pending`, `held` and `approved`. */
  holdUntil?: string;
  /** Your id for the line; with `programId` it makes the row idempotent. */
  reference?: string;
  /** Your payout id. Only with `paid`; stored on the paid line. */
  payoutRef?: string;
  /** The amount the commission was computed on, stored for reporting; with `orderRef` and `bps` it is the fee a later refund scales. */
  baseMinor?: number;
  /** The order's invoice or charge ref. A later generic billing `refund` or `dispute` event naming it as `invoiceRef` or `metadata.chargeRef` reverses this line. Needs `grossMinor`. */
  orderRef?: string;
  /** What the customer paid for the order (a refund is a share of it). Needs `orderRef`. */
  grossMinor?: number;
  /** The commission share of `baseMinor`. With `orderRef` and `baseMinor`, a refund re-prices the line as bps of the base still earned. */
  bps?: number;
  /** The re-priced commission stays at least 1 minor unit below the base still earned (a full refund gives 0). */
  strictlyBelowBase?: boolean;
};

export type NativeImportPayoutRow = {
  type: "payout";
  /** Idempotency key of the row; default is the commission `reference`, else a hash of the row. */
  key?: string;
  programId: string;
  partnerExternalRef: string;
  amountMinor: number;
  currency: string;
  /** When the payout was made. */
  paidAt: string;
  status: "paid" | "failed" | "reversed";
  /** The rail, e.g. `stripe_connect`. */
  provider: string;
  /** The provider's transfer id; also what commissions name in `payoutRef`. Default row identity. */
  providerRef: string;
};

export type NativeImportRow = NativeImportPartnerRow | NativeImportReferralRow | NativeImportCommissionRow | NativeImportPayoutRow;

export type Ok = {
  ok: true;
};

export type OkStatus = {
  ok: true;
  status: string;
};

export type Amounts = Array<{
  currency: string;
  /** Integer minor units (cents). */
  amountMinor: number;
}>;

export type Balance = {
  currency: string;
  /** Integer minor units (cents). */
  pending: number;
  /** Integer minor units (cents). */
  approved: number;
  /** Integer minor units (cents). */
  paid: number;
  /** Integer minor units (cents). */
  reversed: number;
};

export type ProgramSettings = {
  probabilisticPolicy: string;
  selfReferralPolicy: "review" | "reject";
  splitCommissions: boolean;
  utmTemplate: Record<string, string>;
  allowPaidSearch: boolean;
  challengeLinks: boolean;
  settlement: "payout" | "merchant_credit";
  /** Days a cart add (aff.js `cartAdd`, made while the visitor's referral was live) can credit its line when the order arrives with no live referral. 0 turns it off. */
  cartWindowDays: number;
  /** Conversion caps (UTC day and month); at or over a cap a payment earns no commission (`withheld: cap_reached`). Empty when unset. */
  caps: {
    conversionsPerDay?: number;
    conversionsPerMonth?: number;
    commissionPerMonthMinor?: number;
    currency?: string;
  };
  /** Click countries (ISO 3166 alpha-2) that may earn. A referral whose click country is known and outside them earns nothing (`withheld: outside_countries`). Unknown country is allowed. */
  countries: {
    allow?: Array<string>;
    block?: Array<string>;
  };
  /** What one of your credits costs; `commission.settled` then carries `credits`. Null when unset. */
  creditRate: {
    amountMinor: number;
    currency: string;
  } | null;
  /** Pay per call (needs a call provider: `PUT /v1/call-connections/{provider}`). A call that is answered, lasts at least `minDurationSec` and is not from a caller who already had a paid call in this program within `dedupeHours` pays the partner `amountMinor` once. `forwardTo` is the E.164 line Twilio numbers ring. Off by default. */
  payPerCall: {
    enabled: boolean;
    amountMinor: number;
    currency: string;
    minDurationSec: number;
    dedupeHours: number;
    forwardTo: string | null;
  };
  /** The commission percent (basis points) a partner may set on links it creates itself; null = partners cannot set a rate. */
  allowedRange: {
    minBps: number;
    maxBps: number;
  } | null;
  /** Traffic sources partners may use; every source is allowed until you set a list. Applications declaring others carry `trafficMismatch`. */
  trafficSources: {
    allowed: Array<string>;
    notes: string;
  };
  /** Program ids this program excludes: a customer live in both earns only in the higher `priority` one (earliest referral breaks a tie). */
  exclusiveWith: Array<string>;
  /** Wins over lower-priority programs listed in `exclusiveWith`; default 0. */
  priority: number;
  /** `customer` (default): one referral per customer. `payment`: each payment is attributed from the customer's eligible clicks or coupon inside the window before it; no long-lived referral. */
  attributionScope: "customer" | "payment";
  /** With `required` (payment scope), an order line is credited only by clicks whose `productRef` equals the line's product id or sku. */
  productMatch: "optional" | "required";
  /** Tax-form policy for this program's payouts: `required` or `delegated` (a partner paid by `stripe_connect` with a `stripeAccountId` is paid without a Referalli tax form). Null inherits the org's `payoutTaxFormPolicy`. */
  payoutTaxFormPolicy: ("required" | "delegated") | null;
  /** Default false. When true, a refund or dispute that reverses a commission line already paid (by payout, or imported as paid) records a clawback of the part the partner received (`payout.clawback_recorded`), deducted from their next payout in the same currency. Lines settled as merchant or store credit are not clawed back. */
  clawbackPaidReversals: boolean;
  /** Default `runs`. `external`: you pay this program's partners yourself, outside Referalli; payout runs skip its lines (`external_payouts`), the partner portal and partner emails ask for no payout details for it, and the portal says "Paid directly by <brand name>". Record the payments with `POST /v1/commissions/settle` (`method: "external"`). */
  payouts: "runs" | "external";
  /** Share of each money commission line (basis points, 0-10000, default 0) that a `payout` program settles as merchant credit at once: the line is recorded as two lines, a cash share paid by payout runs and a merchant credit share settled as `merchant_credit` (`commission.settled`). Refunds reverse both shares pro rata. Ignored when `settlement` is `merchant_credit` and for custom units. */
  merchantCreditBps: number;
  /** The query parameter names a `/go/` redirect lands with: `code` (default `via`) carries the partner code, `click` (default `ref_click_id`) the click id. Echoed in `/t/{token}/config.json`; aff.js and the kits read them. */
  landingParams: {
    code: string;
    click: string;
  };
  /** Whether clicks store the visitor's country (from the click request's Cloudflare `CF-IPCountry` header, never from a supplied IP). Default true. False: clicks carry no country, so `countries` allow/block lists see an unknown country and allow it. */
  recordCountry: boolean;
  /** Whether partners of this program may publish a storefront page (default off). */
  storefronts: {
    enabled: boolean;
  };
  /** How long before the referral a payment still earns, 0 to 1440. Default 5. */
  signupPaymentGraceMinutes: number;
  riskPolicy: {
    holdBotScore: number;
    holdDisposableEmail: boolean;
    holdVelocity: number;
    holdUnverifiedEmail: boolean;
    holdSelfReferral: boolean;
    holdRiskScore: number;
    holdHighRiskLevel: boolean;
    minCustomerAgeDays?: number;
    minCustomerAgeAction?: "hold" | "void";
    requirePriorPayment?: "hold" | "void";
  };
  widget: {
    autoEnroll: boolean;
    destinationUrl: string | null;
  };
  refereeReward?: GetOpenapiJsonResponse | null;
  /** The mobile apps that open this program's links (universal links / App Links), or null. */
  mobileApp: ({
    ios?: {
      teamId: string;
      bundleId: string;
    } | null;
    android?: {
      packageName: string;
      sha256CertFingerprints: Array<string>;
    } | null;
  }) | null;
  /** Referral and commission notification emails (referral_signed_up, referral_converted, commission_earned, commission_approved to the partner; referral_held to the team). On for programs created from 2026-11-11, off for older ones until enabled. `enabled: false` turns those off; `disabled` lists any partner email ids to switch off (payout_sent, partner_approved, invitation_received, contract_sent, tax_document_ready, ...) or `"*"` for every partner email. Webhooks still fire. */
  notificationEmails: {
    enabled: boolean;
    disabled?: Array<string>;
  };
  /** How referring works, in Markdown (at most 10,000 characters), shown by the referral widget. Empty when unset. */
  howItWorksMd?: string;
};

export type ProgramBrand = {
  name?: string;
  logoUrl?: string;
  theme?: Record<string, string>;
  supportUrl?: string;
  linkDomain?: string;
  portalDomain?: string;
  emailFrom?: {
    fromName?: string;
    fromAddress?: string;
    replyTo?: string;
    logoUrl?: string;
    primaryColor?: string;
  };
};

export type Program = {
  id: string;
  name: string;
  slug: string;
  attributionModel: "last_click" | "first_click" | "position_based" | "time_decay";
  cookieWindowDays: number;
  signupToConversionDays: number;
  termsMd: string;
  status: "draft" | "active" | "paused" | "archived";
  publicHandle: string | null;
  settings: ProgramSettings;
  publicPage: {
    pitch: string;
    autoApprove: boolean;
    /** The hosted join page asks search engines not to index it. */
    noindex?: boolean;
  };
  /** The program's brand over the org's; null: the org's. */
  brand?: ProgramBrand | null;
  termsUrl?: string | null;
  faqUrl?: string | null;
  supportUrl?: string | null;
  /** aff.js consent mode for this program; null: the org's (PUT /v1/org/tracking-consent). */
  trackingConsent?: string | null;
  /** The program's id in your own system (unique per org), or null. `PUT /v1/programs/by-external-ref/{ref}` upserts by it. */
  externalRef: string | null;
  createdAt: string;
};

export type Partner = {
  id: string;
  email: string;
  displayName: string;
  externalRef: string | null;
  status: "active" | "suspended" | "banned" | "archived";
  tags: Array<string>;
  notes: string | null;
  createdAt: string;
};

export type NetworkWarning = {
  flagged: boolean;
  reason: ("platform_flagged" | "banned_by_other_merchants") | null;
  /** Other merchants that banned this account; 0 below the threshold (2). Never says which. */
  bannedByOtherMerchants: number;
};

export type Enrollment = {
  id: string;
  programId: string;
  partnerId: string;
  /** This program's own externalRef for the partner, or null. */
  externalRef: string | null;
  status: "applied" | "approved" | "rejected" | "removed" | "suspended";
};

export type Link = {
  id: string;
  programId: string;
  partnerId: string;
  /** Lowercase; matched case-insensitively. */
  code: string;
  destinationUrl: string;
  /** The product (id or sku) the link points to, or null. */
  productRef: string | null;
  /** The partner's externalRef, or null. */
  partnerExternalRef: string | null;
  label: string | null;
  status: "active" | "disabled";
  /** This link's attribution window in days; null = the program's. */
  cookieWindowDays: number | null;
  /** The link's own commission; null = the program rule's. */
  commission: {
    base: {
      kind: "percent";
      bps: number;
    };
  } | null;
  /** Per-payment conditions (as a rule's conditions); null = none. */
  conditions: Record<string, unknown> | null;
  /** Absolute link, on the org's verified link domain when it has one. */
  shortUrl: string;
  clicks: number;
  createdAt: string;
};

export type CreatedLink = {
  id: string;
  programId: string;
  partnerId: string;
  code: string;
  destinationUrl: string;
  productRef?: string | null;
  shortUrl?: string;
  partnerExternalRef?: string | null;
  label?: string | null;
  status?: "active" | "disabled";
  cookieWindowDays?: number | null;
  commission?: unknown;
  conditions?: unknown;
  clicks?: number;
  createdAt?: string;
};

export type Coupon = {
  id: string;
  programId: string;
  partnerId: string;
  partnerExternalRef: string | null;
  code: string;
  label: string | null;
  status: "active" | "disabled";
  createdAt: string;
};

export type LinkTimeseries = {
  days: Array<{
    /** UTC date, YYYY-MM-DD. */
    day: string;
    clicks: number;
    signups: number;
    payments: number;
    /** Integer minor units (cents). */
    revenueMinor: number;
    /** Integer minor units (cents). */
    commissionMinor: number;
    currency: string;
  }>;
  totals: {
    clicks: number;
    payments: number;
    /** payments / clicks, 0 without clicks. */
    conversionRate: number;
  };
};

export type ReasonNote = {
  code: "outside_window" | "fraud_excluded" | "coupon_priority" | "email_hash_lead" | "fingerprint_fallback" | "self_referral_review";
  values?: Record<string, number>;
};

export type PayoutSchedule = {
  kind: "monthly";
  dayOfMonth: number;
} | {
  kind: "daily";
} | {
  kind: "weekly";
  /** 0 = Sunday … 6 = Saturday */
  dayOfWeek: number;
} | {
  kind: "twice_monthly";
  days: Array<number>;
} | {
  kind: "custom";
  dates: Array<string>;
};

export type AttributionReasoning = {
  model?: string;
  consideredTouchpoints?: number;
  windowDays?: number;
  notes?: Array<string>;
  /** The attribution engine's codes behind `notes`, on stored referrals. Not the same list as the signed signups call's `reasoning.codes` (SignupReasonCode). */
  noteCodes?: Array<ReasonNote>;
  [key: string]: unknown;
};

export type Referral = {
  id: string;
  programId: string;
  partnerId: string;
  customerRef: string;
  source: string;
  matchedVia: string;
  confidence: number;
  clickId: string | null;
  linkId: string | null;
  status: "active" | "pending_review" | "paused" | "void";
  ts: string;
  windowExpiresAt: string;
  touchCredits: Array<{
    partnerId: string;
    weight: number;
    clickId: string | null;
  }>;
  reasoning: AttributionReasoning;
  /** The opaque third-party visit token stored on the referral's click (`GET /v1/referrals/{id}` only), or null. */
  visitToken?: string | null;
};

export type SignupReasonCode = "consent_missing" | "unknown_code" | "customer_is_partner" | "self_referral" | "banned_partner" | "archived_partner" | "flagged_partner" | "fingerprint_ignored" | "risk_hold" | "no_email_for_enroll" | "enroll_email_taken" | "enroll_code_unavailable";

export type AssociateResponse = {
  /** null when no partner matched (not an error). */
  referral: ({
    id: string;
    programId: string;
    partnerId: string;
    customerRef: string;
    source: string;
    matchedVia: string;
    confidence: number;
    clickId: string | null;
    linkId: string | null;
    status: "active" | "pending_review" | "paused" | "void";
    ts: string;
    windowExpiresAt: string;
    touchCredits: Array<{
      partnerId: string;
      weight: number;
      clickId: string | null;
    }>;
    reasoning: AttributionReasoning;
    /** The opaque third-party visit token stored on the referral's click (`GET /v1/referrals/{id}` only), or null. */
    visitToken?: string | null;
    orgId: string;
  }) | null;
  /** Why a partner was skipped or the referral held, in English (no codes here). The matched referral carries its own `reasoning.notes` and `reasoning.noteCodes`. */
  reasoning?: {
    notes: Array<string>;
  };
};

export type HandoffToken = {
  /** Opaque; keep it in your own session and pass it to `POST /v1/referrals/associate`. */
  handoffToken: string;
  expiresAt: string;
};

export type CommissionEvent = {
  id: string;
  programId: string;
  partnerId: string;
  referralId: string | null;
  type: "earned" | "approved" | "paid" | "reversed" | "adjusted";
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  relatedCommissionId: string | null;
  holdUntil: string | null;
  level: number | null;
  memo: string | null;
  /** Set on paid events the merchant settled itself (store_credit, merchant_credit, or external: paid outside Referalli). */
  settlementMethod?: string | null;
  settlementReference?: string | null;
  ts: string;
};

/** An earned line also carries its net, state and the events recorded against it. */
export type CommissionLine = {
  id: string;
  programId: string;
  partnerId: string;
  referralId: string | null;
  type: "earned" | "approved" | "paid" | "reversed" | "adjusted";
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  relatedCommissionId: string | null;
  holdUntil: string | null;
  level: number | null;
  memo: string | null;
  /** Set on paid events the merchant settled itself (store_credit, merchant_credit, or external: paid outside Referalli). */
  settlementMethod?: string | null;
  settlementReference?: string | null;
  ts: string;
  billingEventId?: string | null;
  /** Integer minor units (cents). */
  netMinor?: number;
  state?: "pending" | "approved" | "paid";
  events?: Array<CommissionEvent>;
};

export type Settlement = {
  commissionId: string;
  paidEventId: string;
  partnerId: string;
  programId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  /** `external`: paid outside Referalli (the merchant paid the partner directly). */
  method: "store_credit" | "merchant_credit" | "external";
  reference: string;
  status: "paid";
};

export type BulkSettlement = {
  reference: string;
  programId: string;
  partnerId: string;
  method: "store_credit" | "external";
  /** Lines settled (by the first call with this reference, on a repeat). */
  settled: number;
  /** Unpaid lines left unpaid: nothing left on them (reversed), or in a payout still in flight. */
  skipped: number;
  /** What the settled lines came to, per currency. */
  amountByCurrency: Array<{
    currency: string;
    /** Integer minor units (cents). */
    amountMinor: number;
  }>;
  /** True when this reference was already used: the first result, nothing new recorded. */
  replayed: boolean;
};

export type CommissionRule = {
  id: string;
  programId: string;
  version: number;
  config: GetOpenapiJsonResponse;
  createdAt: string;
  /** When this version takes effect; null = in force once published. */
  effectiveAt?: string | null;
};

export type ProgramTerms = {
  programId: string;
  /** The commission rule version these terms come from (the latest). */
  ruleVersion: number;
  base: {
    kind: "percent";
    /** Basis points: 2000 is 20%. */
    percentBps: number;
  } | {
    kind: "fixed";
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
  };
  recurring: {
    type: "one_time";
  } | {
    type: "lifetime";
  } | {
    type: "months";
    months: number;
  } | {
    type: "first_earning_payment_after_referral";
  };
  /** A later rule version published with an `effectiveAt` still in the future: its full terms plus `effectiveAt`. Absent when none. */
  upcoming?: GetOpenapiJsonResponse;
  holdDays: number;
  /** The rule's cap per referred customer: the most one referral earns its partner, over every payment. */
  capPerReferral: {
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
  } | null;
  /** The program's signupToConversionDays when set (null at the 365-day default): a payment more than this many days after sign-up earns nothing. */
  signupWindowDays: number | null;
  /** The traffic sources the program allows; null when it does not restrict them. */
  trafficSources: Array<string> | null;
  /** The program's country targeting; null when none is set. */
  countries: {
    allow?: Array<string>;
    block?: Array<string>;
  } | null;
  /** The program's conversion caps; null when none are set. */
  caps: {
    conversionsPerDay?: number;
    conversionsPerMonth?: number;
    commissionPerMonthMinor?: number;
    currency?: string;
  } | null;
  /** Overrides, tiers or new-vs-expansion rates can change the rate a partner earns. */
  ratesVary: boolean;
  /** The same sentence in each partner-portal locale. */
  summary: {
    en: string;
    es: string;
    de: string;
    fr: string;
    pt: string;
    it: string;
    nl: string;
    sv: string;
    ja: string;
    zh: string;
  };
  /** With `?locale=` or `Accept-Language`: the locale chosen (`en` when the one asked for is not supported). */
  locale?: string;
  /** With `?locale=` or `Accept-Language`: the summary in `locale`. */
  text?: string;
};

export type BillingFilter = {
  metadata?: Record<string, string>;
  metadataKeys?: Array<string>;
  productIds?: Array<string>;
  priceIds?: Array<string>;
  skus?: Array<string>;
};

export type ValueMapping = {
  cash?: string;
  creditApplied?: string;
  discount?: string;
  cost?: string;
  productRef?: string;
  unit: "minor" | "major";
  /** Bumped on every save (the built-in extractor is 1). */
  version: number;
};

export type ValueMappingPreview = {
  mappingVersion: number;
  /** Single-event payloads. */
  currency?: string;
  value?: {
    /** Integer minor units (cents). */
    cashMinor: number;
    /** Integer minor units (cents). */
    creditAppliedMinor: number;
    /** Integer minor units (cents). */
    discountMinor: number;
    /** Integer minor units (cents). */
    costMinor?: number;
    productRef?: string;
    fields: Record<string, number>;
    /** Mapped paths holding an unreadable value; read as 0. */
    warnings?: Array<string>;
    source?: "mapping";
    mappingVersion?: number;
  };
  wouldRecord?: Array<{
    kind: string;
    currency: string;
    confidence: string;
    source: string;
    extractionVersion: number;
    /** Integer minor units (cents). */
    cashMinor?: number;
    /** Integer minor units (cents). */
    creditAppliedMinor?: number;
    /** Integer minor units (cents). */
    discountMinor?: number;
    /** Integer minor units (cents). */
    costMinor?: number;
    productRef?: string;
  }>;
  /** A generic-connector body with an events array: one result per element. */
  events?: Array<{
    currency: string;
    value: {
      /** Integer minor units (cents). */
      cashMinor: number;
      /** Integer minor units (cents). */
      creditAppliedMinor: number;
      /** Integer minor units (cents). */
      discountMinor: number;
      /** Integer minor units (cents). */
      costMinor?: number;
      productRef?: string;
      fields: Record<string, number>;
      /** Mapped paths holding an unreadable value; read as 0. */
      warnings?: Array<string>;
      source?: "mapping";
      mappingVersion?: number;
    };
    wouldRecord: Array<{
      kind: string;
      currency: string;
      confidence: string;
      source: string;
      extractionVersion: number;
      /** Integer minor units (cents). */
      cashMinor?: number;
      /** Integer minor units (cents). */
      creditAppliedMinor?: number;
      /** Integer minor units (cents). */
      discountMinor?: number;
      /** Integer minor units (cents). */
      costMinor?: number;
      productRef?: string;
    }>;
    index: number;
  }>;
};

export type BillingConnection = {
  id: string;
  provider: string;
  name: string;
  /** paused: its webhook URL refuses events until resumed. awaiting_secret: a provider that issues its own signing secret (Stripe, Paddle, Polar, Shopify, Recurly, Braintree) was connected without it; its events fail 401 until PUT …/secret stores it. */
  status: "active" | "paused" | "awaiting_secret";
  /** Only referrals in these programs earn from this connection's events; null = every program. */
  programIds: Array<string> | null;
  createdAt: string;
  webhookUrl: string;
  /** The provider sends thin webhooks: set API credentials (Recurly, BigCommerce). */
  needsCredentials: boolean;
  hasCredentials: boolean;
  /** Where cash / credit / discount / cost live in this connection's payload; null uses the built-in extractor. */
  valueMapping: ValueMapping | null;
  /** A payment above this, in approximate US cents (other currencies are converted at a rough fixed rate), is held for release. null: the default, 1,000,000,000 ($10M). */
  maxAmountMinor: number | null;
  /** Only matching events earn; the rest are recorded as ignored_by_filter. null takes every event. */
  filter: BillingFilter | null;
  /** The provider metadata key that holds your customerRef, when it is not referalli_customer_ref. */
  customerRefMetadataKey?: string | null;
  /** More metadata keys tried in order after `customerRefMetadataKey` (at most 5). */
  customerRefMetadataKeys?: Array<string>;
  /** Stripe only (null for other providers): `connect` routes each connected account's events to the program mapped to its `account` (PUT /v1/programs/{id}/stripe-connect-account). */
  mode?: ("direct" | "connect") | null;
  /** The Stripe webhook endpoint (`we_…`) Referalli registered for this connection with `stripeKey`. */
  stripeWebhookEndpointId?: string | null;
  /** The provider webhooks Referalli registered with `autoRegister` (one per topic for Shopify, BigCommerce, WooCommerce; Stripe's endpoint too). null when set up by hand. */
  providerWebhookIds?: Array<string> | null;
  rotation: {
    inProgress: boolean;
    previousSecretExpiresAt?: string;
  };
};

export type CreatedBillingConnection = {
  id: string;
  provider: string;
  /** awaiting_secret until PUT …/secret stores the secret a provider issues itself. */
  status: "active" | "awaiting_secret";
  /** Returned only here. */
  webhookSecret: string;
  /** Path to register with the provider. */
  webhookUrl: string;
  filter: BillingFilter | null;
  /** The provider metadata key that holds your customerRef, when it is not referalli_customer_ref. */
  customerRefMetadataKey?: string | null;
  /** More metadata keys tried in order after `customerRefMetadataKey` (at most 5). */
  customerRefMetadataKeys?: Array<string>;
  /** Only referrals in these programs earn from this connection's events; null = every program. */
  programIds: Array<string> | null;
  /** Stripe only (null for other providers): `connect` routes each connected account's events to the program mapped to its `account` (PUT /v1/programs/{id}/stripe-connect-account). */
  mode?: ("direct" | "connect") | null;
  /** Things worth fixing that did not stop the create, e.g. no `programIds` in an org with several programs. */
  warnings?: Array<string>;
  /** With `stripeKey`: the Stripe webhook endpoint (`we_…`) registered or reused. */
  stripeWebhookEndpointId?: string;
  /** With `autoRegister` (not Stripe): the provider webhooks registered or reused. */
  providerWebhookIds?: Array<string>;
  /** With `autoRegister`: optional events the credentials could not subscribe (Shopify `DISPUTES_CREATE` without the `read_shopify_payments_disputes` scope); everything else was registered. */
  skippedEvents?: Array<string>;
  /** With `stripeKey` or `autoRegister`: true when webhooks on the account already pointed at one of your connections for this provider, which is returned instead of a new one. */
  reused?: boolean;
};

export type BillingEvent = {
  id: string;
  provider: string;
  type: string;
  customerRef: string;
  invoiceRef: string | null;
  /** Integer minor units (cents). */
  amountGross: number;
  /** Integer minor units (cents). */
  tax: number;
  /** Integer minor units (cents). */
  fees: number;
  currency: string;
  occurredAt: string;
  connectionId: string | null;
  productRef: string;
  /** held: a payment over the connection limit (in approximate US cents), dated in the future, or in a currency outside ISO 4217; it earns nothing until released with POST /v1/billing/events/{id}/release. ignored_by_filter: recorded, never processed (product filter or internal customer). parked: a refund or dispute waiting up to 7 days for its payment. */
  status: "processed" | "ignored_by_filter" | "parked" | "held";
  /** When a parked event is dropped if its payment has not arrived. Null unless status is parked. */
  parkedUntil: string | null;
  /** Why it earned nothing. unmapped_connect_account (status ignored_by_filter): a Stripe Connect event from a connected account no program is mapped to. no_referral_in_scope (status processed): the customer is referred only in programs outside the connection's programIds. identity_unresolved / identity_ambiguous (status processed): the customer had no customerRef and an auth connection with resolveBillingCustomers matched no user, or several. */
  ignoredReason: ("filter" | "internal_customer" | "unmapped_connect_account" | "no_referral_in_scope" | "identity_unresolved" | "identity_ambiguous" | "amount_over_limit" | "occurred_in_future" | "unknown_currency") | null;
  /** The productIds, priceIds and skus the event named. */
  catalog: Record<string, Array<string>> | null;
};

export type BillingDryRun = {
  dryRun: true;
  /** `ok` when the signature verified (`ok (API key)` on the API-key route). */
  signature: string;
  received: number;
  wouldRecord: boolean;
  wouldEarn: Array<{
    partnerId: string;
    referralId: string | null;
    amountMinor: number;
    currency: string;
  }>;
  ignoredReason: string | null;
  events: Array<{
    providerEventId: string;
    type: string;
    customerRef: string;
    /** Your own id the event was linked to through its metadata (the connection's `customerRefMetadataKey`), or null. */
    linkedCustomerRef: string | null;
    /** Forwarded Stripe events: where the link was read, e.g. `parent.subscription_details.metadata.organization_id`. Null otherwise. */
    linkedFrom: string | null;
    /** The billing account the event is filed under (the linked id, else the customer) and its recorded owner (`PUT /v1/billing/accounts/{accountRef}/owner`), or null. */
    billingAccount: ({
      accountRef: string;
      ownerCustomerRef: string | null;
    }) | null;
    wouldRecord: boolean;
    referralIds: Array<string>;
    wouldEarn: Array<{
      partnerId: string;
      referralId: string | null;
      amountMinor: number;
      currency: string;
    }>;
    wouldReverse: Array<{
      partnerId: string;
      amountMinor: number;
      currency: string;
    }>;
    ignoredReason: string | null;
    /** Whether the event matched a referral (referralIds is not empty). */
    matchedReferral: boolean;
    /** `matched_referral`, else the ignoredReason (`no_referral`, `no_owner`, …), else `recorded_no_referral`. */
    reason: string;
  }>;
};

export type InternalCustomer = {
  customerRef: string;
  note: string;
  createdAt: string;
};

export type IdentityProvider = {
  id: string;
  label: string;
  mechanism: "webhook" | "protocol";
  status: "ga" | "beta";
  docsUrl: string;
  vendorDocsUrl: string;
  secretKind: "hmac" | "svix" | "jwks" | "bearer";
  secretIssuedBy: "referalli" | "vendor";
  vendorSteps: Array<string>;
  sampleHook: {
    language: string;
    filename: string;
    code: string;
  } | null;
  metadataPaths: {
    anonId: Array<string>;
    clickId: Array<string>;
    coupon: Array<string>;
  };
};

export type WebhookEndpoint = {
  id: string;
  url: string;
  topics: Array<string>;
  /** null: every program. Otherwise only events about these programs (org-wide events such as payouts are not sent). */
  programIds: Array<string> | null;
  status: "active" | "paused" | "disabled";
  /** Also send the deprecated body-only legacy signature header. */
  legacySignature: boolean;
  rotation: {
    inProgress: boolean;
    previousSecretExpiresAt?: string;
  };
  /** When the current run of failed deliveries began. */
  failingSince: string | null;
  disabledAt: string | null;
  disabledReason: string | null;
  /** failing: the latest deliveries failed; alerts go out at 1 h and 24 h, and it is disabled at 72 h. */
  health: "healthy" | "failing" | "disabled" | "paused";
  lastSuccessAt: string | null;
  /** The most recent failed attempt: HTTP status (null: no response) and the error or start of the response body. */
  lastFailure: ({
    statusCode: number | null;
    error: string | null;
    at: string;
  }) | null;
  consecutiveFailures: number;
  /** Emailed (with the org owner) when the endpoint starts failing. */
  alertContacts: Array<string>;
  /** `atlas`: registered by the Atlas install, which owns its topics (`referalli plan` leaves them alone). null: yours. */
  managedBy: string | null;
  createdAt: string;
};

export type HealthCheck = {
  id: string;
  ok: boolean;
  detail: string;
  fix?: string;
  docs?: string;
  /** The hop that failed on a multi-system path, such as `stripe→referalli`. */
  hop?: string;
  /** Set on every failed check. `error` breaks attribution or payment and makes the top-level `ok` false; `warning` is worth a look but may be fine; `info` is expected for now (e.g. a connection that has not received its first event). */
  severity?: "error" | "warning" | "info";
};

export type WebhookDelivery = {
  id: string;
  endpointId: string;
  topic: string;
  status: string;
  attempts: number;
  lastStatusCode: number | null;
  lastAttemptAt: string | null;
  /** When a pending delivery is next tried; null once settled. */
  nextAt: string | null;
  createdAt: string;
};

export type PayoutProfile = {
  partnerId: string;
  method: string;
  payoutCurrency: string;
  /** Integer minor units (cents). */
  minThresholdMinor: number;
  taxFormType: string | null;
  taxFormSubmittedAt: string | null;
};

export type TaxProfile = {
  legalName: string | null;
  address: string | null;
  country: string | null;
  vatId: string | null;
  ein: string | null;
  domesticVatBps: number | null;
  viesCheck: boolean;
  filingProvider: string;
  filingConnected: boolean;
};

export type TaxFiling = {
  id: string;
  taxYear: number;
  kind: "original" | "correction";
  provider: string;
  providerFilingId: string | null;
  status: "submitting" | "submitted" | "accepted" | "rejected";
  recipientCount: number;
  /** Integer minor units (cents). */
  totalMinor: number;
  error: string | null;
  documents: Array<{
    id: string;
    partnerId: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    status: string;
    [key: string]: unknown;
  }>;
};

export type NecPreview = {
  taxYear: number;
  payerReady: boolean;
  payerIssues: Array<"missing_legal_name" | "missing_ein" | "missing_address">;
  recipients: Array<{
    partnerId: string;
    name: string | null;
    email: string | null;
    /** Integer minor units (cents). */
    amountMinor: number;
    issues: Array<"missing_tin" | "missing_address" | "fx_missing" | "already_filed">;
  }>;
};

export type Invoice = {
  /** Sequential per merchant per year: SBI-2026-1, -2, … */
  number: string;
  issuedAt: string;
  lines: Array<unknown>;
  vatNote: string;
  /** The partner. Absent on invoices issued before 2026-10. */
  supplier?: {
    name: string | null;
    address: string | null;
    country: string | null;
    vatId: string | null;
  };
  /** The merchant, issuing the invoice on the partner’s behalf. */
  customer?: {
    name: string | null;
    address: string | null;
    country: string | null;
    vatId: string | null;
  };
  currency?: string;
  /** The lines less `clawbackMinor`; VAT is computed on it. */
  netMinor?: number;
  /** Clawbacks of reversed paid commissions deducted from the lines. Absent on invoices issued before 2026-11. */
  clawbackMinor?: number;
  vatTreatment?: "reverse_charge" | "domestic" | "outside_scope";
  vatRateBps?: number | null;
  /** Integer minor units (cents). */
  vatMinor?: number;
  /** Integer minor units (cents). */
  grossMinor?: number;
  selfBilling?: {
    agreementVersion: string | null;
    acceptedAt: string | null;
  };
  [key: string]: unknown;
};

export type PayoutRunCreated = {
  runId: string;
  payouts: Array<{
    payoutId: string;
    partnerId: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
    rail: string;
    fxApplied: Array<{
      from: string;
      to: string;
      rate: number;
      ts: string;
    }>;
    /** Clawbacks of reversed paid commissions deducted from this payout, in its currency (see `GET /v1/partners/{id}/clawbacks`). */
    clawbackMinor: number;
    invoice: Invoice;
    /** The program-bound payout connection funding this payout; null = the org-wide one (or none). */
    payoutConnectionId: string | null;
    /** The payout provider the method pays through (`stripe`, `paypal`, …); null for `csv`. */
    provider: string | null;
  }>;
  skipped: Array<{
    partnerId: string;
    reason: "missing_tax_form" | "below_threshold" | "clawback_offset" | "no_profile" | "kyc_unverified" | "sanctions_hold" | "partner_inactive" | "missing_fx_rate" | "self_billing_agreement_missing" | "no_payout_connection" | "external_payouts";
    /** Set when only the lines one program-bound connection funds were skipped. */
    payoutConnectionId?: string;
    /** `no_payout_connection`: the programs whose lines wait for a payout connection. `external_payouts`: the programs set to `payouts: "external"`, whose lines are paid outside Referalli. */
    programIds?: Array<string>;
  }>;
  /** A dry run: nothing was stored and `runId` does not exist. */
  dryRun?: true;
};

export type PayoutRun = {
  id: string;
  status: string;
  summary: GetOpenapiJsonResponse | null;
  createdAt: string;
  executedAt: string | null;
};

export type Payout = {
  id: string;
  /** Null for an imported payout. */
  runId: string | null;
  partnerId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  status: string;
  rail: string;
  railRef: string | null;
  failureReason: string | null;
  sentAt: string | null;
  /** True for a payout loaded by the native import: no Referalli run made it and none pays its lines again. */
  imported: boolean;
  /** Clawbacks of reversed paid commissions deducted from this payout (its lines are paid in full; `amountMinor` is what is sent). Restored if the payout fails or is cancelled. */
  clawbackMinor: number;
};

export type PayoutClawback = {
  id: string;
  partnerId: string;
  programId: string;
  /** The paid commission line that was reversed. */
  commissionId: string;
  /** The `reversed` commission event that caused it, or null when `payoutId` is set. */
  reversalId: string | null;
  /** The payout that sent more than a line was worth after it was reversed while the payout was pending; null for a clawback caused by a reversal. */
  payoutId: string | null;
  /** What the partner owes: the part of the reversal they had been paid. */
  amountMinor: number;
  currency: string;
  createdAt: string;
};

export type FxRate = {
  base: string;
  quote: string;
  /** Decimal string, never a float. */
  rate: string;
  effectiveAt: string;
  /** 'manual' (your own), 'ecb' (the daily feed), or 'fixture' (platform sample). */
  source: string;
  scope: "org" | "platform";
  /** When a manual override was cleared, handing the pair back to the feed. */
  retiredAt: string | null;
};

export type Org = {
  id: string;
  name: string;
  plan: string;
  settings: GetOpenapiJsonResponse;
  trackingToken: string;
  payoutKycRequired: boolean;
  payoutTaxFormPolicy: "required" | "delegated";
  /** False for the org's test org (test mode). */
  livemode: boolean;
  /** The plan's caps (null: unlimited). A test org runs on its live org's plan. */
  limits: {
    programs: number | null;
    partners: number | null;
  };
  /** What counts against the caps: programs that are not archived, and partners. */
  usage: {
    programs: number;
    partners: number;
  };
  /** Where partners sign in: the org's verified portal domain, else Referalli's own portal. */
  portalUrl: string;
  /** On a test org: the live org it belongs to. */
  liveOrgId?: string;
};

export type TrackingTokens = {
  /** The caller's mode (the key's, or the session's referalli-mode). */
  mode: "live" | "test";
  live: {
    orgId: string;
    trackingToken: string;
    /** The aff.js URL for this mode. */
    scriptUrl: string;
    /** The org's verified link domain, else Referalli's public origin. */
    linkBaseUrl: string;
    /** A partner link, with `{code}` for the link code. */
    linkTemplate: string;
  };
  test: {
    orgId: string;
    trackingToken: string;
    /** The aff.js URL for this mode. */
    scriptUrl: string;
    /** The org's verified link domain, else Referalli's public origin. */
    linkBaseUrl: string;
    /** A partner link, with `{code}` for the link code. */
    linkTemplate: string;
  };
};

export type Member = {
  userId: string;
  role: "owner" | "admin" | "finance" | "analyst" | "support";
  email: string;
  name: string | null;
};

export type IssuedApiKey = {
  id: string;
  /** The full key, shown once. */
  key: string;
  scopes: Array<string>;
  publishable: boolean;
  allowedOrigins: Array<string>;
  apiVersion: string;
  /** False for a test-mode key (rk_test_…). */
  livemode: boolean;
  owner: string | null;
  expiresAt: string | null;
  pairId: string | null;
  /** The programs this key is limited to; null = the whole org. */
  programIds: Array<string> | null;
};

export type ApiKey = {
  id: string;
  name: string;
  prefix: string;
  scopes: Array<string>;
  /** The API version this key is pinned to (what it gets without a Referalli-Version header). */
  apiVersion: string;
  publishable: boolean;
  allowedOrigins: Array<string>;
  livemode: boolean;
  /** The developer or service the key belongs to. */
  owner: string | null;
  /** Shared by a live/test pair minted together. */
  pairId: string | null;
  /** The programs this key is limited to; null = the whole org. */
  programIds: Array<string> | null;
  createdBy: ({
    type: "api_key" | "user";
    id: string;
  }) | null;
  expiresAt: string | null;
  expired: boolean;
  /** Updated at most once a minute. */
  lastUsedAt: string | null;
  createdAt: string;
  revokedAt: string | null;
};

/** How POST /v1/widget/session verifies the end user's session JWT; null when not set. */
export type TokenVerification = ({
  preset?: string;
  tenant?: string;
  issuer: string;
  /** hs256: verified with the sealed shared secret, which is never returned. */
  keyType: "jwks" | "hs256";
  jwksUrl?: string;
  /** Checked when set; with none, the token audience is not checked. */
  audience?: string;
  maxAgeS?: number;
  claims?: {
    customerRef?: string;
    email?: string;
    emailVerified?: string;
    name?: string;
  };
}) | null;

export type WidgetSession = {
  token: string;
  expiresAt: string;
  partner: {
    id: string;
    code: string | null;
    /** Their tracked link; null when they have only a coupon. */
    linkUrl: string | null;
  };
};

export type AuthConnection = {
  id: string;
  provider: "clerk" | "supabase" | "workos" | "generic" | "atlas" | "custom";
  programId: string;
  name: string;
  status: string;
  createdAt: string;
  /** The newest accepted sign-up's own time (its signedUpAt); null when never. Refused calls and test sign-ups never count. */
  lastSignupAt?: string | null;
  /** When the connection last accepted a sign-up (receipt time); null when none is known. Use this for health checks: lastSignupAt follows the sign-up's own time, which a late call backdates. Refused calls never count. */
  lastSignupReceivedAt?: string | null;
  /** When the connection last refused a sign-up call after its signature checked out; null when none. Newer than lastSignupReceivedAt: sign-ups are failing. */
  lastRejectedAt?: string | null;
  /** Why that sign-up was refused, as `<code>: <message>` (e.g. `validation_error: unknown field(s): plan`). */
  lastRejectedReason?: string | null;
  /** The last inbound call (sign-up, partner, account…) this connection refused after its signature checked out, such as a body with fields the endpoint does not take. Compare `at` with `lastSignupAt`: a newer error means sign-ups are failing. Null when none. */
  lastError?: {
    at: string;
    code: string;
    message: string;
  } | null;
  rotation: {
    inProgress: boolean;
    previousSecretExpiresAt?: string;
  };
  /** A program-scoped key made this connection, so its signed calls (erase, export and the rest) reach only its own program. */
  programBound?: boolean;
  /** Signed-protocol connections: the Atlas instance, or a custom label. */
  instanceId?: string | null;
  /** Atlas connections serving an Atlas ID app instead of an instance. */
  appId?: string | null;
  autoEnrollUsers?: boolean;
  destinationUrl?: string | null;
  /** Billing customers that arrive with no customerRef are resolved through this connection's users (a user-id metadata key, else exactly one verified email). */
  resolveBillingCustomers?: boolean;
  signatureVersion?: "v1+v2" | "v2";
  /** True once signatureVersion is v2 or the connection has seen a v2 call. */
  requiresV2?: boolean;
  tokenVerification?: TokenVerification;
  /** Browser origins allowed to call POST /v1/widget/session. */
  allowedOrigins?: Array<string>;
};

export type CreatedAuthConnection = {
  id: string;
  provider: string;
  /** Returned only here. */
  secret: string;
  /** Webhook connectors: Clerk, Auth0, Supabase, Firebase, Cognito, Stytch, Kinde, WorkOS, generic. */
  webhookUrl?: string;
  /** Webhook connectors: the setup guide for this provider. */
  docsUrl?: string | null;
  metadataKeys?: Record<string, string>;
  /** Signed-protocol connections (atlas, custom). */
  programId?: string;
  /** Made by a program-scoped key: signed calls reach only this program. */
  programBound?: boolean;
  instanceId?: string;
  appId?: string;
  autoEnrollUsers?: boolean;
  destinationUrl?: string | null;
  /** True when this call turned on the program's widget (`widget.autoEnroll`, with `destinationUrl`) because it had none; false otherwise, always false for `enableWidget: false`. */
  widgetEnabled: boolean;
  signupsUrl?: string;
  eraseUrl?: string;
  exportUrl?: string;
  tokenVerification?: TokenVerification;
  /** Browser origins allowed to call POST /v1/widget/session. */
  allowedOrigins?: Array<string>;
};

export type FraudCase = {
  id: string;
  partnerId: string | null;
  referralId: string | null;
  kind: string;
  status: string;
  evidence: GetOpenapiJsonResponse | null;
  action: string | null;
  createdAt: string;
  resolvedAt: string | null;
};

export type CustomerExport = {
  customerRef: string;
  referrals: Array<GetOpenapiJsonResponse>;
  associations: Array<GetOpenapiJsonResponse>;
  identityLinks: Array<GetOpenapiJsonResponse>;
  billingEvents: Array<GetOpenapiJsonResponse>;
  conversionEvents: Array<GetOpenapiJsonResponse>;
};

export type PartnerExport = {
  partner: GetOpenapiJsonResponse;
  enrollments: Array<GetOpenapiJsonResponse>;
  links: Array<GetOpenapiJsonResponse>;
  coupons: Array<GetOpenapiJsonResponse>;
  payoutProfile: GetOpenapiJsonResponse | null;
  commissionEvents: Array<GetOpenapiJsonResponse>;
  payouts: Array<GetOpenapiJsonResponse>;
};

export type PrivacyRequest = {
  id: string;
  type: "access" | "erasure";
  subject: GetOpenapiJsonResponse;
  status: "pending" | "completed" | "failed";
  error: string | null;
  createdAt: string;
  completedAt: string | null;
  resultUrl?: string;
  /** Erasure receipts, on the single-request read. */
  result?: GetOpenapiJsonResponse;
};

export type GraphReferral = {
  referralId: string;
  customerRef: string;
  status: string;
  matchedVia: string;
  ts: string;
  revenue: Amounts;
  commission: Amounts;
  partner: GraphPartner | null;
};

export type GraphPartner = {
  partnerId: string;
  displayName: string;
  email: string;
  externalRef: string | null;
  status: string;
  commission: Amounts;
  referrals: Array<GraphReferral>;
};

export type CreatorProfile = {
  accountId: string;
  name: string | null;
  /** Only on your own profile. */
  email?: string;
  published: boolean;
  headline: string;
  bio: string;
  categories: Array<string>;
  languages: Array<string>;
  country: string;
  channels: Array<GetOpenapiJsonResponse>;
  website: string;
  minAudience: number;
  acceptsInvites: boolean;
  audience: GetOpenapiJsonResponse;
  engagementBps: number;
  stats: {
    programs: number;
    clicks: number;
    referrals: number;
    repeatPayerRate: number | null;
  };
  invited?: boolean;
};

export type EmailSettings = {
  provider: ("resend" | "brevo" | "postmark" | "hermetica" | "webhook") | null;
  /** The key itself is write-only and never returned. */
  hasApiKey: boolean;
  fromAddress: string | null;
  fromName: string | null;
  replyTo: string | null;
  defaultLocale: string;
  logoUrl: string | null;
  primaryColor: string | null;
  domainStatus: "unknown" | "pending" | "verified" | "failed";
  domainCheckedAt: string | null;
  /** `webhook`: where each email is POSTed; `hermetica`: a self-hosted API base, else null. */
  endpointUrl: string | null;
  /** Only in the response that switched the provider to `webhook`: the `whsec_` secret deliveries are signed with. Shown once. */
  signingSecret?: string;
};

export type ProgramEmailSettings = {
  programId: string;
  /** False: the program's partner email uses the org's settings (GET /v1/email/settings). */
  configured: boolean;
  provider: ("resend" | "brevo" | "postmark" | "hermetica" | "webhook") | null;
  /** The key itself is write-only and never returned. */
  hasApiKey: boolean;
  fromAddress: string | null;
  fromName: string | null;
  replyTo: string | null;
  endpointUrl: string | null;
  domainStatus: "unknown" | "pending" | "verified" | "failed";
  domainCheckedAt: string | null;
  updatedAt: string | null;
  /** Only in the response that set up `webhook` without your own secret. Shown once. */
  signingSecret?: string;
};

export type AlertDestination = {
  id: string;
  type: "webhook" | "slack" | "watchtower";
  name: string | null;
  /** The host only; the URL and any key are write-only. */
  urlHost: string;
  minSeverity: "info" | "warning" | "critical";
  topics: Array<string> | null;
  enabled: boolean;
  lastAttemptAt: string | null;
  lastSentAt: string | null;
  lastError: string | null;
  createdAt: string;
};

export type EmailRendered = {
  locale: string;
  subject: string;
  text: string;
  html: string;
  source: "override" | "default";
};

export type Notification = {
  id: string;
  topic: string;
  message: string;
  data: GetOpenapiJsonResponse | null;
  readAt: string | null;
  createdAt: string;
};

export type Passport = {
  claims: GetOpenapiJsonResponse;
  signature: string;
  algorithm: "ed25519";
  publicKey: string;
};

export type LinkedProgram = {
  /** The target program: it receives the mirrored referrals. */
  programId: string;
  /** The program whose new referrals are mirrored. */
  sourceProgramId: string;
  /** How long a mirrored referral earns in the target. */
  windowDays: number;
  createdAt: string;
  /** POST with `backfill: true` only: how many existing active referrals were mirrored. */
  backfilled?: number;
};

export type Incident = {
  id: string;
  title: string;
  state: "investigating" | "identified" | "monitoring" | "resolved";
  severity: "notice" | "minor" | "major" | "critical" | "maintenance";
  body: string;
  components: Array<string>;
  startedAt: string;
  resolvedAt: string | null;
  updatedAt: string;
  updates: Array<{
    id: string;
    body: string;
    state: "investigating" | "identified" | "monitoring" | "resolved";
    createdAt: string;
  }>;
};

export type Retention = {
  policy: {
    clicks: number | null;
    visits: number | null;
    billingPayloads: number | null;
    webhookDeliveries: number | null;
    notifications: number | null;
    auditLog: number | null;
  };
  limits: Record<string, {
    minDays: number;
    defaultDays: number | null;
  }>;
  lastRun: {
    at: string;
    result: GetOpenapiJsonResponse;
  } | null;
};

export type PartnerGroup = {
  id: string;
  programId: string;
  name: string;
  base: ({
    kind: "percent";
    bps: number;
  } | {
    kind: "fixed";
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
  }) | null;
  holdDays: number | null;
  minThresholdMinor: number | null;
  payoutCurrency: string | null;
  onboardingMessage: string | null;
  onboardingChecklist: Array<string>;
  members?: number;
  archivedAt: string | null;
  createdAt: string;
};

export type Promotion = {
  id: string;
  programId: string;
  name: string;
  groupId: string | null;
  scope: {
    categories?: Array<string>;
    productIds?: Array<string>;
  } | null;
  effect: ({
    kind: "replace";
    base: {
      kind: "percent";
      bps: number;
    } | {
      kind: "fixed";
      /** Integer minor units (cents). */
      amountMinor: number;
      currency: string;
    };
  }) | {
    kind: "boost";
    bps: number;
  };
  startsAt: string;
  endsAt: string;
  endedAt: string | null;
  status: "scheduled" | "active" | "ended";
  createdAt: string;
};

export type IntegrationConnection = {
  id: string;
  kind: "hubspot" | "segment" | "lucida";
  status: "active" | "paused" | "error";
  config: GetOpenapiJsonResponse;
  hasCredential: boolean;
  lastError: string | null;
  lastSuccessAt: string | null;
  pausedUntil: string | null;
  createdAt: string;
  updatedAt: string;
};

export type IntegrationDelivery = {
  id: string;
  kind: "zapier" | "hubspot" | "segment" | "lucida";
  targetId: string;
  eventId: string;
  topic: string;
  status: "pending" | "sent" | "failed" | "skipped";
  attempts: number;
  nextAt: string;
  lastError: string | null;
  sentAt: string | null;
  createdAt: string;
};

export type ZapierHook = {
  id: string;
  event: string;
  target_url: string;
  createdAt: string;
};

/** Present with model=incremental. */
export type RoiIncremental = {
  currency: string;
  windowDays: number;
  holdoutBps: number;
  /** Recorded treatment referrals that got referee credit. */
  treatment: {
    n: number;
    /** Integer minor units (cents). */
    cashAfterPerReferralMinor: number;
    profitAfterPerReferralMinor: number | null;
  };
  /** Recorded control (holdout) referrals: no credit. */
  control: {
    n: number;
    /** Integer minor units (cents). */
    cashAfterPerReferralMinor: number;
    profitAfterPerReferralMinor: number | null;
  };
  /** Treatment minus control cash after the first qualifying payment, per referral. */
  liftMinorPerReferral: number;
  liftProfitMinorPerReferral: number | null;
  /** Referee credit cost per treatment referral. Only credit: control referrals also earn no commission, and that withheld commission is not counted here. */
  creditCostPerReferralMinor: number;
  /** Lift profit ÷ credit cost per referral; null when not eligible, no margin or no cost. The denominator is referee credit only: the commission withheld from control referrals is not in it, so the lift also reflects that commission difference. */
  incrementalRoi: number | null;
  eligible: boolean;
  reason?: "no_holdout" | "too_few" | "no_recorded_groups";
  /** Referrals from before groups were recorded: naive ROI only. */
  unrecordedReferrals: number;
  /** Referrals in range left out of both groups, by reason. */
  excludedReferrals: {
    unrecorded: number;
    treatmentWithoutCredit: number;
    controlWithCredit: number;
  };
  excluded: Array<{
    eventId: string;
    currency: string;
    reason: "no_fx_rate";
  }>;
};

/** Present with includeProjection=true. */
export type RoiProjection = {
  /** Always "projection": expected figures, never actuals. */
  label: "projection";
  eligible: boolean;
  reason?: "not_enough_history";
  closedGrants: number;
  openGrants: number;
  /** Open grants in cohorts with at least 50 closed grants. */
  projectedGrants: number;
  /** Share of projected open grants expected to pay back (already paid back included). */
  expectedPaidBackShareBps: number | null;
  medianExpectedPaybackDays: number | null;
  cohorts: Array<{
    programId: string | null;
    role: "referee" | "referrer";
    eligible: boolean;
    reason?: "not_enough_history";
    closedGrants: number;
    openGrants: number;
    /** First day the cohort's median profit/cost ratio reaches 1.0; null when it doesn't within the window. */
    medianCrossingDay?: number | null;
    /** Last day with at least 50 closed grants observed that far: the curve stops there. */
    curveThroughDay?: number;
    noCrossingReason?: "cohort_not_paid_back" | "insufficient_horizon";
    /** Open grants past the crossing day without paying back. */
    behindCohort?: number;
  }>;
};

export type RoiSummary = {
  currency: string;
  /** Integer minor units (cents). */
  creditCostMinor: number;
  /** Integer minor units (cents). */
  cashAfterMinor: number;
  profitAfterMinor: number | null;
  netMinor: number | null;
  /** Profit after ÷ cost, 4 decimals; null with no cost or unknown profit. */
  roi: number | null;
  /** Basis points (10000 = 100%); null when there is nothing to divide by. */
  paidBackShareBps: number | null;
  medianPaybackDays: number | null;
  grants: number;
  profitSources: Record<string, number>;
  coverage: {
    /** Basis points (10000 = 100%); null when there is nothing to divide by. */
    creditAppliedReportedBps: number | null;
    /** Basis points (10000 = 100%); null when there is nothing to divide by. */
    marginCoveredBps: number | null;
    /** Basis points (10000 = 100%); null when there is nothing to divide by. */
    inferredShareBps: number | null;
  };
  /** Face not yet used, expired or revoked, in the reporting currency. */
  outstandingCreditMinor: number;
  /** Outstanding credit priced by each grant's cost model; null when a model needs a margin and none is known. */
  outstandingCostIfUsedMinor: number | null;
  /** Native currencies of the grants in scope (ignoring the currency filter), most grants first. */
  currencies: Array<string>;
  incremental?: RoiIncremental;
  projection?: RoiProjection;
  /** With programId: status against the program's targetRoiBps (unknown when ROI is null); null when it sets no target. */
  target?: ({
    targetRoiBps: number;
    status: "on_track" | "below" | "unknown";
  }) | null;
};

export type RoiGrantMetrics = {
  grantId: string;
  role: "referee" | "referrer";
  currency: string;
  /** Integer minor units (cents). */
  faceMinor: number;
  /** Integer minor units (cents). */
  usedMinor: number;
  /** Integer minor units (cents). */
  costMinor: number;
  /** Integer minor units (cents). */
  cashAfterMinor: number;
  profitAfterMinor: number | null;
  netMinor: number | null;
  /** Profit after ÷ cost, 4 decimals; null with no cost or unknown profit. */
  roi: number | null;
  paidBack: boolean | null;
  paybackDays: number | null;
  profitSource: "event" | "cost_events" | "catalog" | "program" | "org" | "none" | "mixed";
  inferredShareBps: number;
  windowDays: number;
  excluded: Array<{
    eventId: string;
    currency: string;
    reason: "no_fx_rate";
  }>;
};

export type RoiGrant = {
  id: string;
  source: "referee_reward" | "commission_credit" | "external" | "manual";
  role: "referee" | "referrer";
  status: "open" | "used" | "expired" | "revoked";
  customerRef: string | null;
  partnerId: string | null;
  referralId: string | null;
  programId: string | null;
  grantCurrency: string;
  grantedAt: string;
  expiresAt: string | null;
  currency: string;
  /** Integer minor units (cents). */
  faceMinor: number;
  /** Integer minor units (cents). */
  usedMinor: number;
  /** Integer minor units (cents). */
  costMinor: number;
  /** Integer minor units (cents). */
  cashAfterMinor: number;
  profitAfterMinor: number | null;
  netMinor: number | null;
  /** Profit after ÷ cost, 4 decimals; null with no cost or unknown profit. */
  roi: number | null;
  paidBack: boolean | null;
  paybackDays: number | null;
  profitSource: "event" | "cost_events" | "catalog" | "program" | "org" | "none" | "mixed";
  inferredShareBps: number;
  windowDays: number;
};

export type RoiPatternEntry = {
  subject: {
    customerRef?: string;
    customerRefHash?: string;
    partnerId?: string;
  };
  programId: string | null;
  /** The key numbers behind the match; the keys depend on the pattern. */
  detail: Record<string, unknown>;
};

export type RoiTrace = {
  subject: {
    type: "customer" | "partner";
    id: string;
    customerRefs: Array<string>;
    partnerId: string | null;
  };
  events: Array<{
    id: string;
    kind: string;
    occurredAt: string;
    /** currency plus the minor-unit amounts this kind carries. */
    amounts: Record<string, string | number | null>;
    confidence: "reported" | "extracted" | "inferred";
    source: string;
    superseded: boolean;
    links: Record<string, string | null>;
  }>;
  grants: Array<RoiGrantMetrics>;
  /** One point per event: cumulative credit net (profit after − credit cost) in the reporting currency. Commissions are not in it. */
  runningNet: Array<{
    at: string;
    netMinor: number | null;
  }>;
  /** Rows left out of runningNet: no fx rate into the reporting currency on their date. */
  excluded: Array<{
    eventId: string;
    currency: string;
    reason: "no_fx_rate";
  }>;
};

/** `?dryRun=1`: the key(s) that would be minted, after every check; nothing is minted. */
export type ApiKeyDryRun = {
  dryRun: true;
  name: string;
  modes: Array<"live" | "test">;
  scopes: Array<string>;
  publishable: boolean;
  allowedOrigins: Array<string>;
  apiVersion: string;
  owner: string | null;
  expiresAt: string | null;
  programIds: Array<string> | null;
};

export type AuditLogEntry = {
  id: string;
  actorType: string;
  actorId: string;
  action: string;
  subjectType: string;
  subjectId: string;
  data: GetOpenapiJsonResponse;
  createdAt: string;
};

export type EmailTemplateEvent = {
  event: string;
  audience: "partner" | "merchant";
  placeholders: Array<string>;
  locales: Array<{
    locale: string;
    default: {
      subject: string;
      body: string;
      cta: string;
    };
    override: ({
      subject: string;
      text: string;
      html: string | null;
      updatedAt: string;
    }) | null;
  }>;
};

export type Error = {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
    /** The docs entry for this error code: what it means and how to fix it. */
    docs_url: string;
  };
};

/** `data` of a `click.recorded` event: Fires for every click (tracked link redirects, `?via=` landings, server-side clicks). High volume: subscribe only if you need click-level data. */
export type ClickRecordedEventData = {
  clickId: string;
  programId: string;
  partnerId: string;
  linkId: string | null;
};

/** A tracked click was recorded: the `click.recorded` delivery body. */
export type ClickRecordedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "click.recorded";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ClickRecordedEventData;
};

/** `data` of a `referral.created` event: A new referral: from `POST /v1/referrals/associate`, an auth-platform sign-up, a mobile install, a won deal or an agent attribution. */
export type ReferralCreatedEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
  matchedVia: string;
};

/** A customer was attributed to a partner: the `referral.created` delivery body. */
export type ReferralCreatedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.created";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralCreatedEventData;
};

/** `data` of a `referral.held` event: A risk or self-referral check put the referral in `pending_review`; `reasons` says why and `caseId` is the fraud case opened for it. */
export type ReferralHeldEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
  reasons: Array<string>;
  caseId: string;
};

/** A referral was held for review: the `referral.held` delivery body. */
export type ReferralHeldEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.held";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralHeldEventData;
};

/** `data` of a `referral.approved` event: Back to `active`: approved by the merchant, a fraud case dismissed (`reason: "fraud_case_dismissed"`, with `caseId`), or a hold released by email verification (`reason: "email_verified"`). */
export type ReferralApprovedEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
  reason?: string;
  caseId?: string;
};

/** A held referral was approved: the `referral.approved` delivery body. */
export type ReferralApprovedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.approved";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralApprovedEventData;
};

/** `data` of a `referral.voided` event: It earns nothing more: voided by the merchant, a fraud case (`reason` `fraud_case_voided` or `partner_banned`, with `caseId`) or an identity provider (`fraud_confirmed`). */
export type ReferralVoidedEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
  reason?: string;
  caseId?: string;
};

/** A referral was voided: the `referral.voided` delivery body. */
export type ReferralVoidedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.voided";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralVoidedEventData;
};

/** `data` of a `referral.paused` event: The merchant paused the referral: it earns no new commissions until resumed. */
export type ReferralPausedEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
};

/** A referral was paused: the `referral.paused` delivery body. */
export type ReferralPausedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.paused";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralPausedEventData;
};

/** `data` of a `referral.resumed` event: The referral is `active` again. */
export type ReferralResumedEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
};

/** A paused referral was resumed: the `referral.resumed` delivery body. */
export type ReferralResumedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.resumed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralResumedEventData;
};

/** `data` of a `referral.reassigned` event: The merchant reassigned the referral; the payload names the new partner, with the previous one in `previousPartnerId` and `previousPartnerExternalRef`. */
export type ReferralReassignedEventData = {
  referralId: string;
  programId: string;
  partnerId: string;
  /** The partner's id in your own system (its externalRef), or null. */
  partnerExternalRef: string | null;
  /** Your id for the referred customer. */
  customerRef: string;
  status: "active" | "pending_review" | "paused" | "void";
  /** The opaque third-party visit token (for example Seolyticize's) stored on the referral's click, or null. */
  visitToken: string | null;
  previousPartnerId: string;
  previousPartnerExternalRef: string | null;
};

/** A referral moved to another partner: the `referral.reassigned` delivery body. */
export type ReferralReassignedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.reassigned";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralReassignedEventData;
};

/** `data` of a `referral.rejected` event: A self-referral the program's `selfReferralPolicy: "reject"` refused, so no referral exists. A `fraud.case_opened` follows. */
export type ReferralRejectedEventData = {
  programId: string;
  partnerId: string;
  customerRef: string;
  reason: "self_referral";
};

/** A self-referral was refused: the `referral.rejected` delivery body. */
export type ReferralRejectedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referral.rejected";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ReferralRejectedEventData;
};

/** `data` of a `customer.aliased` event: The app changed a user's id after their sign-up was filed (through an auth connection); their referrals now use `toCustomerRef`. */
export type CustomerAliasedEventData = {
  fromCustomerRef: string;
  toCustomerRef: string;
  referralIds: Array<string>;
  partnerId: string | null;
};

/** A customer's id changed: the `customer.aliased` delivery body. */
export type CustomerAliasedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "customer.aliased";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CustomerAliasedEventData;
};

/** `data` of a `billing_account.owner_changed` event: An organization the app bills under has a new owner, a new id (`previousAccountRef` is the old one) or was deleted (`deleted`, no owner), set with `PUT /v1/billing/accounts/{accountRef}/owner`, `DELETE /v1/billing/accounts/{accountRef}` or by an auth platform. Its payments earn for `ownerCustomerRef`'s referral. */
export type BillingAccountOwnerChangedEventData = {
  accountRef: string;
  ownerCustomerRef: string | null;
  previousOwnerCustomerRef: string | null;
  previousAccountRef: string | null;
  deleted: boolean;
};

/** A billing account's owner changed: the `billing_account.owner_changed` delivery body. */
export type BillingAccountOwnerChangedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "billing_account.owner_changed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: BillingAccountOwnerChangedEventData;
};

/** `data` of a `commission.earned` event: A payment (or a signup, trial or product-event bounty) earned a partner a commission line. Payment fields are null for bounties. */
export type CommissionEarnedEventData = {
  commissionId: string;
  partnerId: string;
  programId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  referralId: string | null;
  customerRef: string | null;
  billingEventId: string | null;
  /** The billing provider's own event id. */
  providerEventId: string | null;
  invoiceRef: string | null;
  /** Your own id for the customer when known (an auth-connection user id), or null. */
  customerExternalRef: string | null;
  partnerExternalRef: string | null;
  /** 0 for the direct partner, 1 to 5 for sub-affiliate levels. */
  level: number;
  memo: string;
  basisMinor: number | null;
  /** Per order line earnings (productId, sku, category, quantity, amountMinor, bps, earnedMinor, direct) when a rate card rule paid by line. */
  lineItems?: Array<Record<string, unknown>>;
};

/** A commission line was earned: the `commission.earned` delivery body. */
export type CommissionEarnedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "commission.earned";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CommissionEarnedEventData;
};

/** `data` of a `commission.reversed` event: A refund or dispute clawed back an earned line. `commissionId` and `relatedCommissionId` are the original line, `reversalId` the new `reversed` event; `amountMinor` is negative. */
export type CommissionReversedEventData = {
  commissionId: string;
  relatedCommissionId: string;
  reversalId: string;
  partnerId: string;
  programId: string;
  /** Negative: the amount taken back. */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  referralId: string | null;
  customerRef: string | null;
  billingEventId: string | null;
  /** The billing provider's own event id. */
  providerEventId: string | null;
  invoiceRef: string | null;
  /** Your own id for the customer when known (an auth-connection user id), or null. */
  customerExternalRef: string | null;
  partnerExternalRef: string | null;
  /** 0 for the direct partner, 1 to 5 for sub-affiliate levels. */
  level: number;
  memo: string;
};

/** A commission line was reversed: the `commission.reversed` delivery body. */
export type CommissionReversedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "commission.reversed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CommissionReversedEventData;
};

/** `data` of a `commission.restored` event: The merchant won a dispute: what the dispute clawed back is given back as an `adjusted` ledger event (`restorationId`, memo `dispute won`). `commissionId` and `relatedCommissionId` are the original line; `amountMinor` is positive. A refund is never restored. */
export type CommissionRestoredEventData = {
  commissionId: string;
  relatedCommissionId: string;
  restorationId: string;
  partnerId: string;
  programId: string;
  /** Positive: the amount given back. */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  referralId: string | null;
  customerRef: string | null;
  billingEventId: string | null;
  /** The billing provider's own event id. */
  providerEventId: string | null;
  invoiceRef: string | null;
  /** Your own id for the customer when known (an auth-connection user id), or null. */
  customerExternalRef: string | null;
  partnerExternalRef: string | null;
  /** 0 for the direct partner, 1 to 5 for sub-affiliate levels. */
  level: number;
  memo: string;
};

/** A reversed commission line was restored: the `commission.restored` delivery body. */
export type CommissionRestoredEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "commission.restored";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CommissionRestoredEventData;
};

/** `data` of a `commission.approved` event: The line's hold period ended and it is now payable in the next payout run. `amountMinor` is its net at approval (after any reversal or adjustment); `approvalId` is the new `approved` ledger event. Lines settled by the merchant (`commission.settled`) don't send this. */
export type CommissionApprovedEventData = {
  commissionId: string;
  approvalId: string;
  partnerId: string;
  programId: string;
  /** The net amount approved. */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  referralId: string | null;
  customerRef: string | null;
  billingEventId: string | null;
  /** The billing provider's own event id. */
  providerEventId: string | null;
  invoiceRef: string | null;
  /** Your own id for the customer when known (an auth-connection user id), or null. */
  customerExternalRef: string | null;
  partnerExternalRef: string | null;
  /** 0 for the direct partner, 1 to 5 for sub-affiliate levels. */
  level: number;
  memo: string;
};

/** A commission line was approved: the `commission.approved` delivery body. */
export type CommissionApprovedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "commission.approved";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CommissionApprovedEventData;
};

/** `data` of a `commission.settled` event: The merchant paid the line itself (`store_credit`, `external` when it paid the partner directly outside Referalli, or `merchant_credit` for programs that settle as they earn), outside payout runs. */
export type CommissionSettledEventData = {
  commissionId: string;
  partnerId: string;
  programId: string;
  referralId: string | null;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  method: "store_credit" | "merchant_credit" | "external";
  reference: string;
  /** With the program's `creditRate` in this currency: whole credits the amount buys, `floor(amountMinor / creditRate.amountMinor)`. Absent otherwise. */
  credits?: number;
  customerRef: string | null;
  billingEventId: string | null;
  /** The billing provider's own event id. */
  providerEventId: string | null;
  invoiceRef: string | null;
  /** Your own id for the customer when known (an auth-connection user id), or null. */
  customerExternalRef: string | null;
  /** Your own id for the partner to credit: this program's externalRef for them, else the partner's. */
  partnerExternalRef: string | null;
};

/** A commission line was settled by the merchant: the `commission.settled` delivery body. */
export type CommissionSettledEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "commission.settled";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CommissionSettledEventData;
};

/** `data` of a `partner.applied` event: An application waiting for approval. `enrollmentId` is absent for applications from the public program page. */
export type PartnerAppliedEventData = {
  programId: string;
  partnerId: string;
  enrollmentId?: string;
};

/** A partner applied to a program: the `partner.applied` delivery body. */
export type PartnerAppliedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "partner.applied";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PartnerAppliedEventData;
};

/** `data` of a `partner.enrolled` event: The merchant (or an import) enrolled the partner in a program, approved at once. */
export type PartnerEnrolledEventData = {
  programId: string;
  partnerId: string;
  enrollmentId: string;
};

/** A partner was enrolled: the `partner.enrolled` delivery body. */
export type PartnerEnrolledEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "partner.enrolled";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PartnerEnrolledEventData;
};

/** `data` of a `partner.approved` event: An application was approved, or a partner joined a program that approves at once. `enrollmentId` is present when approved from an application. */
export type PartnerApprovedEventData = {
  programId: string;
  partnerId: string;
  enrollmentId?: string;
};

/** A partner was approved: the `partner.approved` delivery body. */
export type PartnerApprovedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "partner.approved";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PartnerApprovedEventData;
};

/** `data` of a `enrollment.suspended` event: The merchant suspended the partner's enrollment in this program: their links and coupons in it stop attributing until it is reinstated. Their other programs are unaffected. */
export type EnrollmentSuspendedEventData = {
  programId: string;
  partnerId: string;
  enrollmentId: string;
};

/** A partner was suspended in one program: the `enrollment.suspended` delivery body. */
export type EnrollmentSuspendedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "enrollment.suspended";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: EnrollmentSuspendedEventData;
};

/** `data` of a `enrollment.reinstated` event: The enrollment is approved again, and its links and coupons in this program attribute as before. */
export type EnrollmentReinstatedEventData = {
  programId: string;
  partnerId: string;
  enrollmentId: string;
};

/** A suspended partner was reinstated in one program: the `enrollment.reinstated` delivery body. */
export type EnrollmentReinstatedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "enrollment.reinstated";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: EnrollmentReinstatedEventData;
};

/** `data` of a `partner.level_up` event: Partner leveling promoted the partner; `referrals` is the count that qualified them. */
export type PartnerLevelUpEventData = {
  programId: string;
  partnerId: string;
  level: string;
  referrals: number;
};

/** A partner reached a new level: the `partner.level_up` delivery body. */
export type PartnerLevelUpEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "partner.level_up";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PartnerLevelUpEventData;
};

/** `data` of a `payout.scheduled` event: A payout run included the partner; nothing has been paid yet. `clawbackMinor` is what was deducted for clawbacks of reversed paid commissions (`amountMinor` is after it). */
export type PayoutScheduledEventData = {
  payoutId: string;
  partnerId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  /** Integer minor units (cents). */
  clawbackMinor: number;
};

/** A payout was created in a run: the `payout.scheduled` delivery body. */
export type PayoutScheduledEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "payout.scheduled";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PayoutScheduledEventData;
};

/** `data` of a `payout.submitted` event: The payout provider accepted the payout and settles it asynchronously; `payout.sent` or `payout.failed` follows. */
export type PayoutSubmittedEventData = {
  payoutId: string;
  partnerId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
};

/** A payout was submitted to the provider: the `payout.submitted` delivery body. */
export type PayoutSubmittedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "payout.submitted";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PayoutSubmittedEventData;
};

/** `data` of a `payout.sent` event: The money left: the provider confirmed the payout (at once, or later through its settlement webhook). */
export type PayoutSentEventData = {
  payoutId: string;
  partnerId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
};

/** A payout was paid: the `payout.sent` delivery body. */
export type PayoutSentEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "payout.sent";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PayoutSentEventData;
};

/** `data` of a `payout.failed` event: The provider refused or failed the payout; `reason` is its message. The lines go back to the partner's approved balance. */
export type PayoutFailedEventData = {
  payoutId: string;
  partnerId: string;
  reason: string;
};

/** A payout failed: the `payout.failed` delivery body. */
export type PayoutFailedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "payout.failed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PayoutFailedEventData;
};

/** `data` of a `payout.cancelled` event: One per payout when an unexecuted payout run is cancelled. */
export type PayoutCancelledEventData = {
  payoutId: string;
  partnerId: string;
};

/** A payout was cancelled: the `payout.cancelled` delivery body. */
export type PayoutCancelledEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "payout.cancelled";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PayoutCancelledEventData;
};

/** `data` of a `payout.clawback_recorded` event: With the program setting `clawbackPaidReversals`, a refund or dispute reversed a commission line the partner was already paid; `amountMinor` (the part they received) comes off their next payout in `currency`. */
export type PayoutClawbackRecordedEventData = {
  clawbackId: string;
  partnerId: string;
  programId: string;
  commissionId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
};

/** A paid commission is owed back: the `payout.clawback_recorded` delivery body. */
export type PayoutClawbackRecordedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "payout.clawback_recorded";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PayoutClawbackRecordedEventData;
};

/** `data` of a `tax.form_delivered` event: A filed 1099-NEC was accepted and delivered; `emailed` says whether the filing provider also emailed it. */
export type TaxFormDeliveredEventData = {
  documentId: string;
  partnerId: string;
  taxYear: number;
  form: "1099-nec";
  corrected: boolean;
  emailed: boolean;
};

/** A tax form was delivered to a partner: the `tax.form_delivered` delivery body. */
export type TaxFormDeliveredEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "tax.form_delivered";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: TaxFormDeliveredEventData;
};

/** `data` of a `referee_reward.earned` event: The friend's side of a double-sided program: the referred customer's reward was issued. */
export type RefereeRewardEarnedEventData = {
  rewardId: string;
  referralId: string;
  programId: string;
  customerRef: string;
  customerExternalRef: string | null;
  kind: "store_credit" | "coupon" | "gift_card";
  /** Integer minor units (cents). */
  amountMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  code: string | null;
  billingEventId: string | null;
  commissionId: string | null;
};

/** A referred customer earned their reward: the `referee_reward.earned` delivery body. */
export type RefereeRewardEarnedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referee_reward.earned";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: RefereeRewardEarnedEventData;
};

/** `data` of a `referee_reward.reversed` event: A refund or dispute on the payment that earned a referee reward clawed back its share: `amountMinor` is this reversal, `reversedMinor` the total reversed so far. Fires alongside `commission.reversed`; take the credit or coupon back. */
export type RefereeRewardReversedEventData = {
  rewardId: string;
  referralId: string;
  programId: string;
  customerRef: string;
  kind: "store_credit" | "coupon" | "gift_card";
  /** The amount reversed by this refund. */
  amountMinor: number;
  /** The total reversed so far, at most the reward. */
  reversedMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
  billingEventId: string | null;
};

/** A referred customer's reward was reversed: the `referee_reward.reversed` delivery body. */
export type RefereeRewardReversedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "referee_reward.reversed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: RefereeRewardReversedEventData;
};

/** `data` of a `coupon.created` event: With a `stripe_promotion` referee reward, Referalli made a promotion code for this partner code on your Stripe account (the program's coupon). Pass `stripePromotionCodeId` as `discounts[0].promotion_code` to a Checkout Session, or let customers type `code`. */
export type CouponCreatedEventData = {
  couponCodeId: string;
  programId: string;
  partnerId: string;
  code: string;
  stripeCouponId: string;
  stripePromotionCodeId: string;
};

/** A partner code became a Stripe promotion code: the `coupon.created` delivery body. */
export type CouponCreatedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "coupon.created";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CouponCreatedEventData;
};

/** `data` of a `credit.redeemed` event: From `POST /v1/rewards/{id}/redeem` or `POST /v1/rewards/redeem-by-code`. `amountMinor` is what this redemption used (capped at the balance); a repeated `externalId` does not fire again. */
export type CreditRedeemedEventData = {
  grantId: string;
  rewardId: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  /** What is left on the grant afterwards. */
  remainingMinor: number;
};

/** A referee reward was redeemed: the `credit.redeemed` delivery body. */
export type CreditRedeemedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "credit.redeemed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: CreditRedeemedEventData;
};

/** `data` of a `billing_event.recorded` event: Fires once per newly recorded billing event from any connection, never for duplicates. */
export type BillingEventRecordedEventData = {
  billingEventId: string;
  type: string;
  customerRef: string;
  /** Lowercase ISO 4217 code. */
  currency: string;
  /** Integer minor units (cents). */
  amountMinor: number;
};

/** A billing event was recorded: the `billing_event.recorded` delivery body. */
export type BillingEventRecordedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "billing_event.recorded";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: BillingEventRecordedEventData;
};

/** `data` of a `order.attributed` event: Fires once per paid billing event per credited referral, in the same transaction as the commission lines (so a payment that credits two referrals sends two events). `orderId` is the invoice ref, else the charge ref, else the provider event id. `amountMinor` is what the buyer paid, `basisMinor` the order value the commission was computed on (null for fixed amounts). `visitToken` is the opaque visit token on the referral's click, or null. */
export type OrderAttributedEventData = {
  /** The invoice ref, else the charge ref, else the provider event id. */
  orderId: string;
  billingEventId: string;
  /** What the buyer paid (gross); for `order.refunded`, the refunded amount. */
  amountMinor: number;
  basisMinor: number | null;
  /** Lowercase ISO 4217 code. */
  currency: string;
  partnerId: string;
  partnerName: string;
  partnerExternalRef: string | null;
  programId: string;
  programSlug: string;
  referralId: string;
  customerRef: string;
  visitToken: string | null;
  occurredAt: string;
};

/** A paid order was attributed to a partner: the `order.attributed` delivery body. */
export type OrderAttributedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "order.attributed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: OrderAttributedEventData;
};

/** `data` of a `order.refunded` event: Fires when a refund or dispute reverses an order that earned a referral, once per credited referral. Same fields as `order.attributed`; `refundOf` is the original `orderId` and `amountMinor` the refunded amount (the whole order for a dispute). `billingEventId` is the refund's own billing event. */
export type OrderRefundedEventData = {
  /** The invoice ref, else the charge ref, else the provider event id. */
  orderId: string;
  billingEventId: string;
  /** What the buyer paid (gross); for `order.refunded`, the refunded amount. */
  amountMinor: number;
  basisMinor: number | null;
  /** Lowercase ISO 4217 code. */
  currency: string;
  partnerId: string;
  partnerName: string;
  partnerExternalRef: string | null;
  programId: string;
  programSlug: string;
  referralId: string;
  customerRef: string;
  visitToken: string | null;
  occurredAt: string;
  /** The `orderId` of the order that was refunded. */
  refundOf: string;
};

/** An attributed order was refunded: the `order.refunded` delivery body. */
export type OrderRefundedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "order.refunded";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: OrderRefundedEventData;
};

/** `data` of a `billing_event.held` event: A payment over its connection's `maxAmountMinor` (approximate US cents), dated more than a day ahead, or in a currency that isn't ISO 4217, earned nothing and waits for POST /v1/billing/events/{id}/release. */
export type BillingEventHeldEventData = {
  /** The payment. */
  billingEventId: string;
  reason: "amount_over_limit" | "occurred_in_future" | "unknown_currency";
  customerRef: string;
  invoiceRef: string;
  /** Lowercase ISO 4217 code. */
  currency: string;
  /** Integer minor units (cents). */
  amountMinor: number;
};

/** A payment was held for review: the `billing_event.held` delivery body. */
export type BillingEventHeldEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "billing_event.held";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: BillingEventHeldEventData;
};

/** `data` of a `billing_event.expired` event: A refund or dispute waited 7 days for a payment that never arrived, and reversed nothing. A payment arriving later earns in full; adjust it by hand if the refund still applies. */
export type BillingEventExpiredEventData = {
  /** The refund or dispute. */
  billingEventId: string;
  type: "refund" | "dispute";
  customerRef: string;
  invoiceRef: string | null;
  chargeRef: string | null;
  /** Lowercase ISO 4217 code. */
  currency: string;
  /** Integer minor units (cents). */
  amountMinor: number;
};

/** A parked refund or dispute expired: the `billing_event.expired` delivery body. */
export type BillingEventExpiredEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "billing_event.expired";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: BillingEventExpiredEventData;
};

/** `data` of a `roi.payback_reached` event: Once per credit grant, the first time its recipient's profit after it covered its cost. A later refund that un-pays it doesn't fire it again. */
export type RoiPaybackReachedEventData = {
  grantId: string;
  /** Whole days from the grant until it paid back. */
  paybackDays: number;
  /** Profit after minus cost, when it paid back. */
  netMinor: number;
  /** Lowercase ISO 4217 code. */
  currency: string;
};

/** A credit grant paid back: the `roi.payback_reached` delivery body. */
export type RoiPaybackReachedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "roi.payback_reached";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: RoiPaybackReachedEventData;
};

/** `data` of a `roi.pattern_detected` event: A daily summary, at most once per pattern per day, only when the set of matching subjects changed and `count` is above zero. Read the full list from `GET /v1/roi/patterns/{pattern}`. */
export type RoiPatternDetectedEventData = {
  pattern: "credit_only" | "churn_at_exhaustion" | "bonus_collector" | "negative_partner";
  /** Subjects matching today. */
  count: number;
  /** Of those, how many were not in the pattern's last report. */
  newCount: number;
  /** Up to 10 ids: credit grant ids for the first two patterns, partner ids for the others. */
  sample: Array<string>;
};

/** A value pattern changed: the `roi.pattern_detected` delivery body. */
export type RoiPatternDetectedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "roi.pattern_detected";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: RoiPatternDetectedEventData;
};

/** `data` of a `fraud.case_opened` event: A case is waiting in the queue. `kind` is `self_referral`, `quality`, `ring`, `identity_risk` or `value_pattern`; the other fields depend on it (`partnerId`, `referralId`, ring `members`, identity-risk `reasons`, value `pattern`). A self-referral rejected by policy has `referralId: null` and `rejected: true`. */
export type FraudCaseOpenedEventData = {
  caseId: string;
  kind: "self_referral" | "quality" | "ring" | "identity_risk" | "value_pattern";
  partnerId?: string | null;
  referralId?: string | null;
  members?: Array<string>;
  reasons?: Array<string>;
  pattern?: string;
  rejected?: boolean;
};

/** A fraud case was opened: the `fraud.case_opened` delivery body. */
export type FraudCaseOpenedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "fraud.case_opened";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: FraudCaseOpenedEventData;
};

/** `data` of a `deal.submitted` event: A B2B deal waiting for the merchant to approve. */
export type DealSubmittedEventData = {
  dealId: string;
  partnerId: string;
  company: string;
};

/** A partner registered a deal: the `deal.submitted` delivery body. */
export type DealSubmittedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "deal.submitted";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: DealSubmittedEventData;
};

/** `data` of a `dispute.resolved` event: The merchant resolved a partner's dispute with the `resolution` note. */
export type DisputeResolvedEventData = {
  disputeId: string;
  resolution: string;
};

/** A partner dispute was resolved: the `dispute.resolved` delivery body. */
export type DisputeResolvedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "dispute.resolved";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: DisputeResolvedEventData;
};

/** `data` of a `privacy.request_completed` event: An access or erasure request opened with `POST /v1/privacy/requests` completed or failed; `found` is present when completed. */
export type PrivacyRequestCompletedEventData = {
  requestId: string;
  type: "access" | "erasure";
  status: "completed" | "failed";
  found?: boolean;
};

/** A data-subject request finished: the `privacy.request_completed` delivery body. */
export type PrivacyRequestCompletedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "privacy.request_completed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: PrivacyRequestCompletedEventData;
};

/** `data` of a `api_key.expiring` event: Sent 30, 7 and 1 days before an API key with an expiry stops working (once each; a key first seen inside a window gets only that notice). Rotate it with `POST /v1/api-keys/{id}/rotate` or extend it with `PATCH /v1/api-keys/{id}`. A key rotated out (in its grace period) gets no notice. */
export type ApiKeyExpiringEventData = {
  keyId: string;
  name: string;
  /** The first 12 characters of the secret, as listed. */
  prefix: string;
  owner: string | null;
  expiresAt: string;
  /** Which notice this is. */
  daysBefore: 30 | 7 | 1;
};

/** An API key expires soon: the `api_key.expiring` delivery body. */
export type ApiKeyExpiringEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "api_key.expiring";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: ApiKeyExpiringEventData;
};

/** `data` of a `fx.rates_updated` event: Sent when the rates your cross-currency payouts convert at change: a rate recorded with `POST /v1/fx-rates` (`recorded`), new daily feed rates (`feed_synced`, once per sync that inserted any), or a manual rate cleared back to the feed (`override_cleared`, `rate` null). Read the current rates with `GET /v1/fx-rates`. Org-wide, so program-scoped webhook endpoints never get it. */
export type FxRatesUpdatedEventData = {
  reason: "recorded" | "feed_synced" | "override_cleared";
  /** `manual` for a recorded or cleared rate, or the feed (`ecb`). */
  source: string;
  /** When the new rates take effect; null for a cleared override. */
  effectiveAt: string | null;
  pairs: Array<{
    /** Lowercase ISO 4217 code. */
    base: string;
    /** Lowercase ISO 4217 code. */
    quote: string;
    /** Exact decimal string; null when the override was cleared. */
    rate: string | null;
  }>;
};

/** The org's FX rates changed: the `fx.rates_updated` delivery body. */
export type FxRatesUpdatedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "fx.rates_updated";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: FxRatesUpdatedEventData;
};

/** `data` of a `webhook_endpoint.disabled` event: Sent to your other active endpoints when one is disabled after every delivery failed for 72 hours (or 1000 attempts in a row). */
export type WebhookEndpointDisabledEventData = {
  endpointId: string;
  url: string;
  reason: string;
  lastStatusCode: number | null;
  days: number;
};

/** A failing webhook endpoint was disabled: the `webhook_endpoint.disabled` delivery body. */
export type WebhookEndpointDisabledEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "webhook_endpoint.disabled";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: WebhookEndpointDisabledEventData;
};

/** `data` of a `webhook_endpoint.failing` event: Sent to your other active endpoints (never the failing one) when an endpoint has failed every delivery for 1 hour, and again at 24 hours. It's disabled at `disablesAt` unless a delivery succeeds first. */
export type WebhookEndpointFailingEventData = {
  endpointId: string;
  url: string;
  stage: "1h" | "24h";
  failingSince: string;
  consecutiveFailures: number;
  lastStatusCode: number | null;
  sampleError: string | null;
  disablesAt: string;
};

/** A webhook endpoint keeps failing: the `webhook_endpoint.failing` delivery body. */
export type WebhookEndpointFailingEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "webhook_endpoint.failing";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: WebhookEndpointFailingEventData;
};

/** `data` of a `stripe_credit.applied` event: The Stripe balance credit rail applied a credit (or a reversal debit) to a Stripe customer balance with your key. `stripeBalanceTransactionId` is the Stripe balance transaction. */
export type StripeCreditAppliedEventData = {
  id: string;
  programId: string;
  /** The settled commission line, the reversal, or the referee reward this applies. */
  sourceEventId: string;
  kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
  commissionId: string | null;
  partnerId: string | null;
  customerRef: string | null;
  /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
  amountMinor: number;
  /** The commission's currency. */
  currency: string;
  /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
  appliedAmountMinor: number | null;
  /** The Stripe customer balance currency the row is applied in. */
  appliedCurrency: string | null;
  stripeCustomerId: string | null;
  status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
  attempts: number;
  stripeBalanceTransactionId: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
};

/** A Stripe balance credit or debit was applied: the `stripe_credit.applied` delivery body. */
export type StripeCreditAppliedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "stripe_credit.applied";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: StripeCreditAppliedEventData;
};

/** `data` of a `stripe_credit.failed` event: The Stripe balance credit rail stopped retrying a credit or debit after its last attempt: no Stripe customer matched (`no_customer`), several did (`ambiguous_customer`), no FX rate converts to the balance currency (`fx_rate_missing`) or Stripe refused it (`failed`). `POST /v1/programs/{id}/stripe-credits/requeue` gives the first three another round. `lastError` says why. */
export type StripeCreditFailedEventData = {
  id: string;
  programId: string;
  /** The settled commission line, the reversal, or the referee reward this applies. */
  sourceEventId: string;
  kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
  commissionId: string | null;
  partnerId: string | null;
  customerRef: string | null;
  /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
  amountMinor: number;
  /** The commission's currency. */
  currency: string;
  /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
  appliedAmountMinor: number | null;
  /** The Stripe customer balance currency the row is applied in. */
  appliedCurrency: string | null;
  stripeCustomerId: string | null;
  status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
  attempts: number;
  stripeBalanceTransactionId: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
};

/** A Stripe balance credit or debit gave up: the `stripe_credit.failed` delivery body. */
export type StripeCreditFailedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "stripe_credit.failed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: StripeCreditFailedEventData;
};

/** `data` of a `account_credit.applied` event: The account-credit rail credited a referrer (or a referee's store-credit reward) on their customer account in your billing system, with your credentials: a Stripe customer balance transaction or a Chargebee promotional credit. Sent for every provider; Stripe rows also send `stripe_credit.applied`. `transactionId` is the provider's record. */
export type AccountCreditAppliedEventData = {
  id: string;
  programId: string;
  /** The settled commission line, the reversal, or the referee reward this applies. */
  sourceEventId: string;
  kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
  commissionId: string | null;
  partnerId: string | null;
  customerRef: string | null;
  /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
  amountMinor: number;
  /** The commission's currency. */
  currency: string;
  /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
  appliedAmountMinor: number | null;
  /** The Stripe customer balance currency the row is applied in. */
  appliedCurrency: string | null;
  status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
  attempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  /** The billing provider credited: `stripe` or `chargebee`. */
  provider: string;
  /** The billing connection whose credentials were used; null for Stripe on its own key path. */
  connectionId: string | null;
  /** The provider's customer id (Stripe `cus_…`, Chargebee customer id). */
  customerId: string | null;
  /** The provider's record of the credit or debit once applied (Stripe balance transaction, Chargebee promotional credit). */
  transactionId: string | null;
};

/** An account credit was applied in your billing system: the `account_credit.applied` delivery body. */
export type AccountCreditAppliedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "account_credit.applied";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: AccountCreditAppliedEventData;
};

/** `data` of a `account_credit.reversed` event: The account-credit rail debited back (part of) an applied credit after `commission.reversed`, in the credit's currency and at its rate. Stripe rows also send `stripe_credit.applied`. */
export type AccountCreditReversedEventData = {
  id: string;
  programId: string;
  /** The settled commission line, the reversal, or the referee reward this applies. */
  sourceEventId: string;
  kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
  commissionId: string | null;
  partnerId: string | null;
  customerRef: string | null;
  /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
  amountMinor: number;
  /** The commission's currency. */
  currency: string;
  /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
  appliedAmountMinor: number | null;
  /** The Stripe customer balance currency the row is applied in. */
  appliedCurrency: string | null;
  status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
  attempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  /** The billing provider credited: `stripe` or `chargebee`. */
  provider: string;
  /** The billing connection whose credentials were used; null for Stripe on its own key path. */
  connectionId: string | null;
  /** The provider's customer id (Stripe `cus_…`, Chargebee customer id). */
  customerId: string | null;
  /** The provider's record of the credit or debit once applied (Stripe balance transaction, Chargebee promotional credit). */
  transactionId: string | null;
};

/** An account credit was debited back after a reversal: the `account_credit.reversed` delivery body. */
export type AccountCreditReversedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "account_credit.reversed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: AccountCreditReversedEventData;
};

/** `data` of a `account_credit.failed` event: The account-credit rail stopped retrying a credit or debit after its last attempt: no customer matched (`no_customer`), several did (`ambiguous_customer`), no FX rate converts to the balance currency (`fx_rate_missing`) or the provider refused it (`failed`). `POST /v1/programs/{id}/credit-rail/requeue` gives the first three another round. Stripe rows also send `stripe_credit.failed`. */
export type AccountCreditFailedEventData = {
  id: string;
  programId: string;
  /** The settled commission line, the reversal, or the referee reward this applies. */
  sourceEventId: string;
  kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
  commissionId: string | null;
  partnerId: string | null;
  customerRef: string | null;
  /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
  amountMinor: number;
  /** The commission's currency. */
  currency: string;
  /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
  appliedAmountMinor: number | null;
  /** The Stripe customer balance currency the row is applied in. */
  appliedCurrency: string | null;
  status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
  attempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
  /** The billing provider credited: `stripe` or `chargebee`. */
  provider: string;
  /** The billing connection whose credentials were used; null for Stripe on its own key path. */
  connectionId: string | null;
  /** The provider's customer id (Stripe `cus_…`, Chargebee customer id). */
  customerId: string | null;
  /** The provider's record of the credit or debit once applied (Stripe balance transaction, Chargebee promotional credit). */
  transactionId: string | null;
};

/** An account credit or debit gave up: the `account_credit.failed` delivery body. */
export type AccountCreditFailedEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "account_credit.failed";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: AccountCreditFailedEventData;
};

/** `data` of a `webhook_endpoint.recovered` event: Sent to your active endpoints, including the recovered one, when a delivery succeeds after the endpoint was failing. */
export type WebhookEndpointRecoveredEventData = {
  endpointId: string;
  url: string;
  failingSince: string;
  downForMs: number;
};

/** A failing webhook endpoint recovered: the `webhook_endpoint.recovered` delivery body. */
export type WebhookEndpointRecoveredEvent = {
  /** The event id (`evt_…`); the same event delivered to several endpoints has the same id. */
  id: string;
  topic: "webhook_endpoint.recovered";
  orgId: string;
  /** false for events from test mode. */
  livemode: boolean;
  createdAt: string;
  data: WebhookEndpointRecoveredEventData;
};

export type GetTOrgTokenCallNumberResponse = {
  /** The partner's tracking number, E.164. */
  number: string;
  /** The number formatted for people. */
  display: string;
};

export type GetTOrgTokenConfigJsonResponse = {
  /** How long aff.js keeps the context, in days (1 to 400): the default it is served with. */
  cookieWindowDays: number;
  /** The consent mode aff.js is served with: the `?program=`'s own, else the org's. */
  consentMode?: string;
  cookieName: string;
  /** The pre-rename cookie name, written alongside until 2027-01-31. */
  legacyCookieName: string;
  /** localStorage keys aff.js writes (same names and value as the cookies). */
  storageKeys: Array<string>;
  /** The program's landing parameter names (`?program=`, or the page's program): `code` carries the partner code, `click` the click id. `via` and `ref_click_id` when the program sets none or none is named. */
  landingParams: {
    code: string;
    click: string;
  };
};

export type PostTOrgTokenVisitResponse = {
  ok: true;
  clickId: string | null;
  /** The link's own cookie window in days when the click came from a link that sets one; aff.js keeps the referral context that long. */
  cookieWindowDays: number | null;
};

export type GetTOrgTokenCodesCodeResponse = {
  valid: true;
  /** First name only. */
  partnerDisplayName: string;
  refereeReward: {
    kind: string;
    bps?: number;
    /** Integer minor units (cents). */
    amountMinor?: number;
    /** Integer minor units (cents). */
    capMinor?: number;
    currency: string;
    on: string;
  } | null;
};

export type PostTOrgTokenCartResponse = {
  ok: true;
  /** True when the add was stored: cartWindowDays is on and the visitor's referral context is live. */
  recorded: boolean;
};

export type PostTOrgTokenBarResponse = {
  /** The program's base commission in words; null with no published rule. */
  earns: string | null;
  /** The partner's link for the page; null for a `preview`. */
  shortUrl: string | null;
};

export type GetTOrgTokenWidgetMeResponse = {
  program: {
    id: string;
    name: string;
    /** The program's settings.howItWorksMd; empty when unset. */
    howItWorksMd: string;
  };
  partner: {
    displayName: string;
  };
  /** The code as issued (one spelling for code, coupon and link when they are the same code). Matching is case-insensitive everywhere. */
  code: string | null;
  /** The code lowercased, for comparing or storing. */
  canonicalCode: string | null;
  coupon: string | null;
  link: string | null;
  share: {
    x: string;
    facebook: string;
    linkedin: string;
    whatsapp: string;
    email: string;
  } | null;
  progress: {
    clicks: number;
    signups: number;
    payingCustomers: number;
  };
  earnings: Array<{
    currency: string;
    /** Integer minor units (cents). */
    pending: number;
    /** Integer minor units (cents). */
    approved: number;
    /** Integer minor units (cents). */
    paid: number;
  }>;
  refereeReward: {
    kind: string;
    bps?: number;
    /** Integer minor units (cents). */
    amountMinor?: number;
    /** Integer minor units (cents). */
    capMinor?: number;
    currency: string;
    on: string;
  } | null;
  /** Newest first, 20 at a time; the next page with ?referralsAfter=nextCursors.referralsAfter. */
  referrals: Array<{
    id: string;
    /** A masked label (the last characters of your customerRef); never a name or email. */
    label: string;
    status: string;
    createdAt: string;
  }>;
  /** Newest first, 20 at a time; the next page with ?commissionsAfter=nextCursors.commissionsAfter. */
  commissions: Array<{
    id: string;
    /** Net of reversals and adjustments. */
    amountMinor: number;
    currency: string;
    status: "pending" | "approved" | "paid" | "reversed";
    /** When a pending commission is approved (its hold ends); null otherwise. */
    releasesAt: string | null;
    createdAt: string;
  }>;
  nextCursors: {
    referralsAfter: string | null;
    commissionsAfter: string | null;
  };
  payout: {
    /** none: no payout method; pending: one is chosen but its details are incomplete; ready: it can be paid. */
    methodStatus: "none" | "pending" | "ready";
    method: string | null;
    /** The next scheduled payout day (YYYY-MM-DD), or null when payouts are not scheduled. */
    nextRunDate: string | null;
    /** The balance needed before a payout, in `currency`. */
    minThresholdMinor: number;
    currency: string;
  };
  terms: {
    /** The program's termsUrl, else its public join page, else null. */
    url: string | null;
    /** The commission rule in one sentence (English), else the program's termsMd. */
    summary: string | null;
  };
  /** POST it with the same widget token for a single-use partner-portal sign-in link. */
  portalLink: string;
};

export type PostTOrgTokenWidgetPortalLinkResponse = {
  /** Single-use; opens the portal signed in, read-only, for this partner and program. */
  url: string;
  expiresAt: string;
};

export type GetTOrgTokenMobileResolveResponse = {
  matched: boolean;
  clickId?: string;
  code?: string;
  destination?: string;
  programId?: string;
  /** How the click was matched, strongest first: the exact user agent, the device hint on the same network, or the exact IP alone. */
  matchType?: "user_agent" | "device" | "ip";
};

export type PostTOrgTokenMobileInstallResponse = {
  attributed: boolean;
  referralId: string | null;
  partnerId: string | null;
  programId: string;
};

/** An embed-v1 manifest (https://cookiemunch.net/schemas/embed-v1.json). */
export type GetWellKnownReferalliEmbedJsonResponse = {
  schema: "https://cookiemunch.net/schemas/embed-v1.json";
  product: "referalli";
  updated: string;
  openapi: string;
  status: string;
  docs: string;
  surfaces: Record<string, {
    csp: Record<string, Array<string>>;
    consentCategory: string;
    storage: Array<{
      name: string;
      type: "cookie" | "localStorage" | "sessionStorage" | "indexedDB";
      category: string;
      lifetime: string;
      purpose: Record<string, string>;
      [key: string]: unknown;
    }>;
    [key: string]: unknown;
  }>;
  changes: Array<unknown>;
};

export type GetWellKnownAppleAppSiteAssociationResponse = {
  applinks: {
    details: Array<{
      appIDs: Array<string>;
      components: Array<{
        "/": string;
      }>;
    }>;
  };
};

export type GetWellKnownAssetlinksJsonResponse = Array<{
  relation: Array<string>;
  target: {
    namespace: "android_app";
    package_name: string;
    sha256_cert_fingerprints: Array<string>;
  };
}>;

export type PostAgentsRegisterResponse = {
  agentId: string;
  wallet: string;
  instantPayout: boolean;
};

export type PostTOrgTokenAgentAttributeResponse = {
  attributed: true;
  referralId: string;
  agentWallet: string;
};

export type PostTOrgTokenAgentNegotiateResponse = {
  decision: "accept" | "counter" | "reject";
  rateBps?: number;
  counterBps?: number | null;
  partnerId?: string;
  reason: string;
};

export type PostTOrgTokenConsentResponse = {
  ok: true;
  customerRef: string;
  granted: boolean;
};

export type GetVersionsResponse = {
  latest: string;
  versions: Array<{
    version: string;
    released: string;
    changes: Array<string>;
  }>;
  deprecationPolicy: string;
};

export type GetAuthProvidersResponse = {
  providers: Array<"instance" | "atlasid">;
  details: Array<{
    id: "instance" | "atlasid";
    /** The provider, for the sign-in button. */
    name: string;
    /** Atlas, which has its own branded one-click button. */
    atlas: boolean;
  }>;
};

export type PostAuthBackchannelLogoutResponse = {
  ok: true;
};

export type PostAuthLogoutResponse = {
  ok: true;
  logoutUrl: string | null;
};

export type PostOrgsResponse = {
  orgId: string;
};

export type GetMeResponse = {
  user: ({
    id: string;
    email: string;
    name: string | null;
    emailVerified: boolean;
  }) | null;
  memberships: Array<{
    orgId: string;
    role: string;
    roiDigest?: boolean;
  }>;
  /** Set when called with an API key (user is then null). */
  apiKey?: {
    id: string;
    name: string;
    prefix: string;
    scopes: Array<string>;
    /** The API version this key is pinned to (what it gets without a Referalli-Version header). */
    apiVersion: string | null;
    /** The newest API version. When apiVersion is older, responses without a referalli-version header carry referalli-version-warning. */
    latestApiVersion: string;
    livemode: boolean;
    publishable: boolean;
    owner: string | null;
    expiresAt: string | null;
    /** The programs this key is limited to; null = the whole org. */
    programIds: Array<string> | null;
  };
  org?: {
    id: string;
    name: string;
  };
};

export type GetPortalAuthCurrentResponse = {
  adapter: "referalli" | "oidc" | "custom";
  /** The sign-in button label. */
  name: string | null;
  /** Where the button sends the partner; null for Referalli accounts. */
  startUrl: string | null;
};

export type GetOrgPortalAuthResponse = {
  adapter: "referalli" | "oidc" | "custom";
  /** The stored settings; a client secret is sealed and never returned. */
  config: Record<string, unknown>;
  adapters: Array<{
    id: "referalli" | "oidc" | "custom";
    label: string;
    status: "ga" | "beta";
    docsUrl: string;
  }>;
  /** For the `custom` adapter: the `aud` your tokens must carry. */
  jwtAudience: string;
  /** For the `custom` adapter: send the partner here with `token=<jwt>`. */
  jwtSignInUrl: string;
  /** For the `oidc` adapter: the redirect URI to register at your IdP. */
  redirectUri: string;
  hasSecret: boolean;
  status: string;
  lastOkAt: string | null;
  lastError: string | null;
};

export type PutOrgPortalAuthResponse = {
  adapter: "referalli" | "oidc" | "custom";
  /** The stored settings; a client secret is sealed and never returned. */
  config: Record<string, unknown>;
  adapters: Array<{
    id: "referalli" | "oidc" | "custom";
    label: string;
    status: "ga" | "beta";
    docsUrl: string;
  }>;
  /** For the `custom` adapter: the `aud` your tokens must carry. */
  jwtAudience: string;
  /** For the `custom` adapter: send the partner here with `token=<jwt>`. */
  jwtSignInUrl: string;
  /** For the `oidc` adapter: the redirect URI to register at your IdP. */
  redirectUri: string;
};

export type PostOrgPortalAuthTestResponse = {
  ok: boolean;
  detail: string;
  fix?: string;
};

export type GetHostsCurrentResponse = ({
  /** A merchant's verified partner-portal domain. */
  kind: "portal";
  orgId: string;
  orgName: string;
  branding: {
    logoUrl: string;
    theme: Record<string, string>;
  };
  /** The org's active programs with a public signup page (/join/:handle). */
  programs: Array<{
    handle: string;
    name: string;
  }>;
  /** Portal design: colour scheme, brand lockup, font stylesheet, announcement, header and footer, home and navigation layout, string overrides, embed switches (the look itself is /v1/hosts/current/theme.css). */
  portalTheme: Record<string, unknown>;
  consent: {
    mode: "cookiemunch" | "cmp" | "builtin" | "none";
    provider: string;
    tags: Array<{
      tag: "script";
      attrs: Record<string, string | true>;
      inline?: string;
    }>;
    settingsLink: {
      call?: string;
      attrs?: Record<string, string>;
    } | null;
    builtin?: {
      policyUrl: string;
      text?: Record<string, string>;
    };
  };
  chat: ({
    provider: string;
    tags: Array<{
      tag: "script";
      attrs: Record<string, string | true>;
      inline?: string;
    }>;
  }) | null;
  /** The Content-Security-Policy for this host's pages, built from the enabled adapters. */
  csp: string;
}) | {
  /** A merchant's verified link domain. */
  kind: "link";
  csp: string;
} | {
  /** Referalli's own app. */
  kind: "app";
};

export type GetChatlyIdentityResponse = {
  identity: {
    /** `merchant:<user id>` or `partner:<partner account id>`: kept on the page to notice an account switch, not sent to Chatly. */
    externalId: string;
    /** Atlas's Chatly token for this session (at most 120 s): pass it to the widget as `userToken`. */
    userToken: string;
  } | null;
};

export type PostMobilePurchasesResponse = {
  conversions: number;
  linesCreated: number;
  reversals: number;
};

export type PatchOrgResponse = {
  id: string;
  name: string;
  plan: string;
  settings: GetOpenapiJsonResponse;
  payout_kyc_required: boolean;
};

export type GetOrgMembersResponse = {
  object: "list";
  data: Array<Member>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostOrgMembersResponse = {
  userId: string;
  role: string;
};

export type PatchOrgMembersUserIdResponse = {
  userId: string;
  role: string;
};

export type PutOrgPayoutScheduleResponse = {
  dayOfMonth?: number | null;
  schedule?: PayoutSchedule | null;
  nextRunDate?: string | null;
};

export type GetOrgAlertsResponse = {
  topics: Array<{
    topic: string;
    severity: "info" | "warning" | "critical";
  }>;
  destinations: Array<AlertDestination>;
};

export type PostOrgAlertsResponse = AlertDestination & {
  /** `webhook` only, shown once. */
  signingSecret?: string;
};

export type PostOrgAlertsIdTestResponse = {
  ok: boolean;
  error: string | null;
};

export type GetOrgPayoutScheduleResponse = {
  schedule: PayoutSchedule | null;
  nextRunDate: string | null;
  programs: Array<{
    programId: string;
    name: string;
    override: (PayoutSchedule | {
      kind: "off";
    }) | null;
    nextRunDate: string | null;
  }>;
};

export type PutProgramsIdPayoutScheduleResponse = {
  programId: string;
  schedule: (PayoutSchedule | {
    kind: "off";
  }) | null;
  nextRunDate: string | null;
};

export type PutPartnersIdVatResponse = {
  vatId: string | null;
  vatCountry: string | null;
  vatVerifiedAt: string | null;
  selfBillingAcceptedAt: string | null;
  selfBillingVersion: string | null;
};

export type GetPartnerOrgsOrgIdSelfBillingResponse = {
  vatId: string | null;
  vatCountry: string | null;
  vatVerifiedAt: string | null;
  selfBillingAcceptedAt: string | null;
  selfBillingVersion: string | null;
  currentVersion: string;
};

export type PostPartnerOrgsOrgIdSelfBillingResponse = {
  vatId: string | null;
  vatCountry: string | null;
  vatVerifiedAt: string | null;
  selfBillingAcceptedAt: string | null;
  selfBillingVersion: string | null;
  currentVersion: string;
};

export type PutOrgTaxFilingResponse = {
  provider: "test" | "tax1099";
  connected: boolean;
};

export type GetTax1099FilingsResponse = {
  object: "list";
  data: Array<{
    id: string;
    taxYear: number;
    kind: "original" | "correction";
    provider: string;
    providerFilingId: string | null;
    status: "submitting" | "submitted" | "accepted" | "rejected";
    recipientCount: number;
    /** Integer minor units (cents). */
    totalMinor: number;
    error: string | null;
    documents: Array<{
      id: string;
      partnerId: string;
      /** Integer minor units (cents). */
      amountMinor: number;
      status: string;
      [key: string]: unknown;
    }>;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostTax1099FilingsIdRefreshResponse = {
  id: string;
  status: "submitting" | "submitted" | "accepted" | "rejected";
};

export type GetPartnerTaxDocumentsResponse = {
  object: "list";
  data: Array<{
    id: string;
    partnerId: string;
    taxYear: number;
    form: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    status: "pending" | "filed" | "accepted" | "rejected" | "delivered";
    correctionOf: string | null;
    deliveredAt: string | null;
    createdAt: string;
    orgId: string;
    orgName: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetStatusResponse = {
  state: "operational" | "degraded" | "major_outage";
  components: Array<{
    id: string;
    state: "operational" | "degraded" | "major_outage";
    detail: Record<string, unknown>;
  }>;
  openIncidents: Array<Incident>;
  checkedAt: string;
};

export type GetStatusIncidentsResponse = {
  object: "list";
  data: Array<Incident>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetOrgReferralParamsResponse = {
  /** Always read: via, ref, aff. */
  builtIn: Array<string>;
  params: Array<string>;
};

export type GetProgramsHandleAvailabilityResponse = {
  handle: string;
  available: boolean;
  /** `invalid`: not 3 to 48 of a-z, 0-9 and `-`; `taken`: another program (in any org) has it. */
  reason?: "taken" | "invalid";
};

export type GetProgramsResponse = {
  object: "list";
  data: Array<Program>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetProgramsIdResponse = Program & ({
  /** The program's effective default link destination: the widget's, else a sign-in connection's; null when it has none. */
  destinationUrl: string | null;
  /** The consent mode aff.js serves this program: its own `trackingConsent`, else the org's. Readable by program-scoped keys. */
  effectiveTrackingConsent: string;
  /** The tracking token aff.js and links use for this program in this mode (the org's; public, it is in every page's snippet). Readable by program-scoped keys. */
  trackingToken: string;
});

export type GetProgramsIdDoctorContextResponse = {
  programId: string;
  tracking: {
    /** Public: it is in every page's script tag. */
    trackingToken: string;
    scriptPath: string;
    /** The consent mode aff.js serves this program: its own `trackingConsent`, else the org's. */
    consent: string;
  };
  payouts: {
    settlement: string;
    connections: Array<{
      provider: string;
      env: string;
      status: string;
    }>;
  };
  email: {
    /** `program`/`org`: a BYOK provider; `platform`: the operator's shared sender; `none`: no email is sent. */
    source: "program" | "org" | "platform" | "none";
    provider: string | null;
    fromAddress: string | null;
    domainStatus: string | null;
    sends: boolean;
  };
};

export type PatchProgramsIdResponse = Program & {
  /** With `destinationUrl` or `widget.destinationUrl`: how many links followed the moved default. */
  repointedLinks?: number;
};

export type PutProgramsByExternalRefRefResponse = {
  program: Program & ({
    /** The program's effective default link destination, or null. */
    destinationUrl: string | null;
  });
  /** The program's generic billing connection (scoped to it alone); null when it has none and `billing` was not sent. */
  billingConnectionId: string | null;
  /** What this call changed: program fields and settings by name, plus `commissionRule` (a new rule version) and `billing` (the connection was created). On create, the fields sent. Empty when nothing changed. */
  changed: Array<string>;
  /** True when this call created the program. */
  created: boolean;
  /** Only when this call created the billing connection: its signing secret (as `webhookSecret` from POST /v1/billing/connections), shown once. */
  secret?: string;
};

export type PostProgramsIdReferrersResponse = {
  partnerId: string;
  programId: string;
  externalRef: string;
  code: string;
  linkUrl: string | null;
};

export type PostProgramsIdEnrollmentsResponse = Enrollment & ({
  /** With `mint`: their referral code in the program. */
  code?: string;
  /** With `mint`: their tracked link; null when only a coupon was minted. */
  linkUrl?: string | null;
});

export type GetProgramsIdEnrollmentsResponse = {
  object: "list";
  data: Array<{
    id: string;
    partnerId: string;
    partnerEmail: string;
    partnerName: string;
    /** This program's own externalRef for the partner, when it differs from the partner's. */
    externalRef: string | null;
    status: string;
    createdAt: string;
    networkWarning: NetworkWarning;
    /** Traffic sources the partner declared when applying. */
    trafficSources: Array<string>;
    promotionUrl: string | null;
    /** Declared sources the program does not allow (the application still went in). */
    trafficMismatch: Array<string>;
    /** The note sent with `POST /v1/programs/{id}/applications`, or null. */
    applicationNote: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostProgramsIdEnrollmentsEnrollmentIdApproveResponse = {
  id: string;
  status: "approved";
};

export type PostProgramsIdEnrollmentsEnrollmentIdRejectResponse = {
  id: string;
  status: "rejected";
};

export type PostProgramsIdEnrollmentsEnrollmentIdSuspendResponse = {
  id: string;
  programId: string;
  partnerId: string;
  status: "suspended";
};

export type PostProgramsIdEnrollmentsEnrollmentIdReinstateResponse = {
  id: string;
  programId: string;
  partnerId: string;
  status: "approved";
};

export type GetProgramsIdPartnersResponse = {
  object: "list";
  data: Array<{
    /** The enrollment; the cursor for `starting_after`. */
    enrollmentId: string;
    partnerId: string;
    /** This program's own externalRef for the partner, else the partner's; null when neither is set. */
    externalRef: string | null;
    email: string;
    name: string;
    status: "applied" | "approved" | "rejected" | "removed" | "suspended";
    enrolledAt: string;
    /** With `include=links`: their newest active link in the program (else their newest); null when they have none. */
    primaryLink?: {
      code: string;
      shortUrl: string;
    } | null;
    /** With `include=links`: every link of theirs in the program, newest first. */
    links?: Array<{
      id: string;
      code: string;
      shortUrl: string;
      destinationUrl: string | null;
      status: string;
      createdAt: string;
    }>;
    /** With `include=coupons`: every coupon of theirs in the program, newest first. */
    coupons?: Array<{
      id: string;
      code: string;
      status: string;
      createdAt: string;
    }>;
    /** With `include=stats`: as `GET /v1/partners/{id}/stats?programId=` (eligible clicks, customers with a payment, balances per currency), for this program. */
    stats?: {
      clicks: number;
      convertedCustomers: number;
      balances: Array<{
        currency: string;
        /** Integer minor units (cents). */
        pending: number;
        /** Integer minor units (cents). */
        approved: number;
        /** Integer minor units (cents). */
        paid: number;
      }>;
    };
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostProgramsIdApplicationsResponse = {
  /** The enrollment. */
  id: string;
  programId: string;
  partnerId: string;
  email: string;
  /** `applied` for a new application; an existing enrollment is returned with its own status. */
  status: "applied" | "approved" | "rejected" | "removed" | "suspended";
  note: string | null;
  createdAt: string;
  /** False when the email already had an enrollment in this program (returned unchanged). */
  created: boolean;
};

export type PostProgramsIdStoreSetupResponse = {
  programId: string;
  provider: "shopify" | "woocommerce" | "bigcommerce";
  connectionId: string;
  /** Every step succeeded; a false step says what to do by hand. */
  ok: boolean;
  checklist: Array<{
    step: string;
    ok: boolean;
    detail: string;
  }>;
};

export type GetProgramsIdStoreSetupResponse = {
  programId: string;
  ok: boolean;
  checklist: Array<{
    step: string;
    ok: boolean;
    detail: string;
  }>;
};

export type PostPartnersResponse = Partner & ({
  /** With `upsert`, when an existing partner was returned: what matched it. */
  matchedBy?: "email" | "externalRef";
  /** With `upsert`: true when the partner's own externalRef (another product's) was kept and yours was not applied to it (it is on their enrollment). */
  externalRefKept?: boolean;
});

export type GetPartnersResponse = {
  object: "list";
  data: Array<Partner>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnersIdResponse = Partner & {
  networkWarning: NetworkWarning;
};

export type GetPartnersIdEnrollmentsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    programName: string;
    status: string;
    groupId: string | null;
    /** This program's own externalRef for the partner, or null (the partner's own applies). */
    externalRef: string | null;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type DeletePartnersIdResponse = {
  ok: true;
  /** Test mode only: rows removed per table with the partner. */
  removed?: Record<string, number>;
};

export type GetProgramsIdGraphResponse = GraphPartner & {
  depth: number;
  truncated: boolean;
};

export type PostApiKeysResponse = IssuedApiKey | {
  pairId: string;
  live: IssuedApiKey;
  test: IssuedApiKey;
} | ApiKeyDryRun;

export type GetApiKeysResponse = {
  object: "list";
  data: Array<ApiKey>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PatchApiKeysIdResponse = {
  id: string;
  apiVersion: string;
  owner: string | null;
  expiresAt: string | null;
  programIds: Array<string> | null;
};

export type PostApiKeysIdRotateResponse = IssuedApiKey & {
  /** The key this one replaces. */
  rotatedFrom: {
    id: string;
    /** When the old key stops working (the end of the grace period). */
    expiresAt: string;
  };
};

export type DeleteApiKeysIdResponse = {
  ok: true;
  revoked: Array<string>;
};

export type GetAuditLogsResponse = {
  object: "list";
  data: Array<AuditLogEntry>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetTestClockResponse = {
  now: string;
  /** How far the test clock is ahead of real time. */
  offsetSeconds: number;
};

export type PostTestClockAdvanceResponse = {
  now: string;
  offsetSeconds: number;
  /** Held commission lines approved because their hold ended. */
  approved: number;
  /** Scheduled payout runs that fell due and ran. */
  payoutRuns: number;
};

export type PostTestModePurgeResponse = {
  ok: true;
  programId: string | null;
  /** Rows deleted per table (referrals, links, program_enrollments, partners and everything that pointed at them). */
  removed: Record<string, number>;
};

export type GetTestEmailsResponse = {
  object: "list";
  data: Array<{
    id: string;
    event: string;
    to: string;
    subject: string;
    text: string;
    html: string;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostCliDeviceCodesResponse = {
  /** Secret: the CLI polls with it. */
  deviceCode: string;
  userCode: string;
  verificationUri: string;
  verificationUriComplete: string;
  expiresIn: number;
  interval: number;
};

export type PostCliDeviceCodesTokenResponse = {
  status: "pending" | "approved" | "denied" | "expired" | "consumed";
  /** The issued API key, returned once when approved. */
  key?: string;
  orgId?: string;
  orgName?: string;
  scopes?: Array<string>;
};

export type GetCliDeviceCodesUserCodeResponse = {
  userCode: string;
  clientName: string | null;
  createdAt: string;
  expiresAt: string;
};

export type PostCliDeviceCodesUserCodeApproveResponse = {
  ok: true;
  keyId: string;
  scopes: Array<string>;
  programIds: Array<string> | null;
};

export type PostCliListenersResponse = {
  id: string;
  /** Signs forwarded events (Standard Webhooks); shown once. */
  secret: string;
  topics: Array<string>;
  idleTimeoutSec: number;
};

export type GetCliListenersIdEventsResponse = {
  events: Array<{
    id: string;
    eventId: string;
    topic: string;
    /** The exact bytes to forward. */
    body: string;
    headers: Record<string, string>;
  }>;
};

export type PostCliTriggerResponse = {
  eventId: string;
  topic: string;
  payload: GetOpenapiJsonResponse;
  deliveredTo: {
    listeners: number;
    endpoints: number;
  };
};

export type GetCliTopicsResponse = {
  topics: Array<string>;
};

export type GetCliLogsResponse = {
  entries: Array<{
    seq: number;
    requestId: string;
    method: string;
    path: string;
    status: number;
    latencyMs: number;
    actorType: string;
    actorId: string | null;
    ts: string;
  }>;
  cursor: number;
};

export type GetLinksResponse = {
  object: "list";
  data: Array<Link>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostProgramsIdLinksRepointResponse = {
  programId: string;
  from: string;
  to: string;
  repointedLinks: number;
};

export type PostLinksRepointResponse = {
  from: string;
  to: string;
  dryRun: boolean;
  /** Links moved (or, with dryRun, that would move) across every program in scope. */
  repointedLinks: number;
  /** Every program in scope, including those with nothing to move. */
  programs: Array<{
    programId: string;
    repointedLinks: number;
    /** Whether the program's default destination (widget.destinationUrl) started with `from` and moved (would move). */
    widgetDestinationUpdated: boolean;
  }>;
};

export type PostCouponsResponse = {
  id: string;
  code: string;
  label: string | null;
  status: "active" | "disabled";
};

export type GetCouponsResponse = {
  object: "list";
  data: Array<Coupon>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostWidgetTokensResponse = {
  token: string;
  partnerId: string;
  expiresAt: string;
  /** GET it with `Authorization: Widget <token>`: the customer's referral data. */
  meUrl: string;
};

export type GetReferralsResponse = {
  object: "list";
  data: Array<Referral>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetReferralsIdJourneyResponse = {
  id: string;
  programId: string;
  partnerId: string;
  customerRef: string;
  source: string;
  matchedVia: string;
  confidence: number;
  clickId: string | null;
  linkId: string | null;
  status: "active" | "pending_review" | "paused" | "void";
  ts: string;
  windowExpiresAt: string;
  touchCredits: Array<{
    partnerId: string;
    weight: number;
    clickId: string | null;
  }>;
  reasoning: AttributionReasoning;
  /** The opaque third-party visit token stored on the referral's click (`GET /v1/referrals/{id}` only), or null. */
  visitToken?: string | null;
  touchpoints: Array<{
    clickId: string;
    ts: string;
    url: string | null;
    linkId: string | null;
    fraudScore: number;
    eligible: boolean;
    customerRef: string | null;
    productRef: string | null;
    kind: string | null;
    metadata: Record<string, unknown> | null;
    weight: number;
    winner: boolean;
  }>;
};

export type PostAttributionReplayResponse = {
  recomputed: number;
  changed: number;
};

export type PostTrackEventsResponse = {
  clickId?: string;
  eventId?: string;
  event?: string;
  recorded?: boolean;
  referralId?: string | null;
  duplicate?: boolean;
  commissionId?: string | null;
  /** Integer minor units (cents). */
  amountMinor?: number;
  currency?: string | null;
};

export type PostCommissionRulesResponse = {
  id: string;
  programId: string;
  version: number;
  config: GetOpenapiJsonResponse;
  effectiveAt?: string | null;
};

export type PutProgramsIdCommissionRuleResponse = {
  id: string;
  programId: string;
  version: number;
  config: GetOpenapiJsonResponse;
  /** False when the latest version already was this rule: nothing was published. */
  changed: boolean;
  /** Defaults applied to what the request left out, e.g. "holdDays defaulted to 30". */
  warnings?: Array<string>;
};

export type GetCommissionRulesResponse = {
  object: "list";
  data: Array<CommissionRule>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetProgramsIdTermsResponse = {
  programId: string;
  /** The commission rule version these terms come from (the latest). */
  ruleVersion: number;
  base: {
    kind: "percent";
    /** Basis points: 2000 is 20%. */
    percentBps: number;
  } | {
    kind: "fixed";
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
  };
  recurring: {
    type: "one_time";
  } | {
    type: "lifetime";
  } | {
    type: "months";
    months: number;
  } | {
    type: "first_earning_payment_after_referral";
  };
  /** A later rule version published with an `effectiveAt` still in the future: its full terms plus `effectiveAt`. Absent when none. */
  upcoming?: GetOpenapiJsonResponse;
  holdDays: number;
  /** The rule's cap per referred customer: the most one referral earns its partner, over every payment. */
  capPerReferral: {
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
  } | null;
  /** The program's signupToConversionDays when set (null at the 365-day default): a payment more than this many days after sign-up earns nothing. */
  signupWindowDays: number | null;
  /** The traffic sources the program allows; null when it does not restrict them. */
  trafficSources: Array<string> | null;
  /** The program's country targeting; null when none is set. */
  countries: {
    allow?: Array<string>;
    block?: Array<string>;
  } | null;
  /** The program's conversion caps; null when none are set. */
  caps: {
    conversionsPerDay?: number;
    conversionsPerMonth?: number;
    commissionPerMonthMinor?: number;
    currency?: string;
  } | null;
  /** Overrides, tiers or new-vs-expansion rates can change the rate a partner earns. */
  ratesVary: boolean;
  /** The same sentence in each partner-portal locale. */
  summary: {
    en: string;
    es: string;
    de: string;
    fr: string;
    pt: string;
    it: string;
    nl: string;
    sv: string;
    ja: string;
    zh: string;
  };
  /** With `?locale=` or `Accept-Language`: the locale chosen (`en` when the one asked for is not supported). */
  locale?: string;
  /** With `?locale=` or `Accept-Language`: the summary in `locale`. */
  text?: string;
  /** The latest rule is a draft: it accrues nothing, and partners and the join page see no terms until a version without `draft` is published. */
  draft?: true;
};

export type GetCommissionsResponse = {
  object: "list";
  data: Array<CommissionEvent>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnersIdBalancesResponse = {
  object: "list";
  data: Array<Balance>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnersIdStatsResponse = {
  partnerId: string;
  programId: string | null;
  /** Eligible clicks on their links. */
  clicks: number;
  referrals: {
    total: number;
    active: number;
    pendingReview: number;
    paused: number;
    void: number;
  };
  /** Referred customers (not void) with at least one payment. */
  convertedCustomers: number;
  balances: Array<Balance>;
};

export type GetPartnersIdSummaryResponse = {
  partnerId: string;
  programId: string | null;
  /** Eligible clicks on their links. */
  clicks: number;
  referrals: {
    total: number;
    active: number;
    pendingReview: number;
    paused: number;
    void: number;
  };
  /** Referred customers (not void) with at least one payment. */
  convertedCustomers: number;
  balances: Array<Balance>;
  /** Their current code in the program (coupon, else link). */
  code: string | null;
  /** Their newest link in the program; null when they have only a coupon. */
  linkUrl: string | null;
  /** The program's terms (as `GET /v1/programs/{id}/terms`); null when it has no rule yet. */
  terms: ProgramTerms | null;
};

export type PostCommissionsApproveDueResponse = {
  approved: number;
};

export type PostCommissionsIdHoldResponse = {
  id: string;
  holdUntil: string;
};

export type PostCommissionsIdApproveResponse = {
  id: string;
};

export type PostCommissionsIdAdjustResponse = {
  id: string;
};

export type PutBillingConnectionsIdSecretResponse = {
  id: string;
  provider: string;
  ok: true;
};

export type PutBillingConnectionsIdCredentialsResponse = {
  id: string;
  provider: string;
  ok: true;
};

export type GetBillingConnectionsResponse = {
  object: "list";
  data: Array<BillingConnection>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutProgramsIdStripeConnectAccountResponse = {
  programId: string;
  /** The connected Stripe account (`acct_…`) whose events earn in this program. */
  accountId: string;
  createdAt: string;
  /** False when the program already had this account. */
  changed: boolean;
};

export type DeleteProgramsIdStripeConnectAccountResponse = {
  ok: true;
  programId: string;
  accountId: string;
};

export type PostBillingConnectionsIdEventsResponse = {
  received: number;
  results: Array<PostBillingEventsIdReleaseResponse>;
  ignoredReason?: string;
} | BillingDryRun;

export type PutBillingAccountsAccountRefOwnerResponse = {
  accountRef: string;
  /** Null after a deletion (or a rename of an account with no owner). */
  ownerCustomerRef: string | null;
  previousOwnerCustomerRef: string | null;
  changed: boolean;
  relinked: number;
  reprocessedPayments: number;
  /** The previous id, on a rename. */
  renamedFrom: string | null;
  deleted: boolean;
};

export type GetBillingAccountsAccountRefResponse = {
  accountRef: string;
  ownerCustomerRef: string | null;
  since: string;
  /** The id the account was renamed to; it follows that account. */
  renamedTo: string | null;
  deleted: boolean;
};

export type PutBillingConnectionsIdValueMappingResponse = {
  id: string;
  valueMapping: ValueMapping;
};

export type PostBillingConnectionsIdRotateSecretResponse = {
  id: string;
  provider: string;
  /** Returned only here. The previous secret keeps verifying until previousSecretExpiresAt. */
  webhookSecret: string;
  /** Null with `graceHours: 0`: the old secret stopped working at once. */
  previousSecretExpiresAt: string | null;
};

export type DeleteBillingConnectionsIdResponse = {
  ok: true;
  /** Whether the provider webhooks registered with `autoRegister` were removed (only where credentials were kept: BigCommerce). Best effort. */
  providerWebhookRemoved: boolean;
};

export type GetBillingEventsResponse = {
  object: "list";
  data: Array<BillingEvent>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostBillingEventsIdReleaseResponse = {
  duplicate: boolean;
  billingEventId: string | null;
  conversions: number;
  linesCreated: number;
  reversals: number;
  /** Recorded as ignored_by_filter: earned nothing. `unmapped_connect_account`: a Stripe Connect event from a connected account no program is mapped to. */
  ignored?: "filter" | "internal_customer" | "unmapped_connect_account";
  /** A won dispute: the commission lines it restored (`commission.restored`). */
  restorations?: number;
  /** Recorded as held: earns nothing until released. */
  held?: "amount_over_limit" | "occurred_in_future" | "unknown_currency";
  /** Programs with attributionScope "payment": who this payment was credited to (the click or coupon, its link, the window used), or null when no eligible click or coupon fell in the window. */
  attribution?: ({
    partnerId: string;
    linkId: string | null;
    clickId: string | null;
    matchedVia: "click" | "coupon";
    windowDays: number;
  }) | null;
  /** Every credited group when productMatch "required" sent an order's lines to different partners. */
  attributions?: Array<{
    partnerId: string;
    linkId: string | null;
    clickId: string | null;
    matchedVia: "click" | "coupon";
    windowDays: number;
  }>;
  /** Recorded as a conversion but earned no commission: the referral's click country is outside the program's countries, or a program cap is reached. */
  withheld?: "outside_countries" | "cap_reached" | "condition_unmet";
};

export type PostBillingInternalCustomersResponse = {
  customerRef: string;
  note: string;
};

export type PutPartnersIdPayoutProfileResponse = {
  id: string;
};

export type PatchPartnersIdPayoutProfileResponse = {
  partnerId: string;
  method: string;
  payoutCurrency: string;
  /** Integer minor units (cents). */
  minThresholdMinor: number;
};

export type PostPayoutRunsIdExecuteResponse = {
  sent: number;
  submitted: number;
  failed: number;
};

export type PostPayoutRunsIdCancelResponse = {
  cancelled: number;
};

export type GetPayoutRunsResponse = {
  object: "list";
  data: Array<PayoutRun>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPayoutsResponse = {
  object: "list";
  data: Array<Payout>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnersIdClawbacksResponse = {
  /** Every clawback recorded for the partner, newest first. */
  data: Array<PayoutClawback>;
  /** Per currency: clawbacks less what pending, submitted and sent payouts deducted. Only currencies with something outstanding are listed. */
  outstanding: Array<{
    currency: string;
    /** Integer minor units (cents). */
    amountMinor: number;
  }>;
  /** The same per program and currency. A payout run limited to some programs deducts only their clawbacks. */
  outstandingByProgram: Array<{
    programId: string;
    currency: string;
    /** Integer minor units (cents). */
    amountMinor: number;
  }>;
};

export type PostPayoutsIdStatusResponse = {
  id: string;
  status: "failed" | "reversed";
  failureReason: string | null;
};

export type GetTax1099Response = {
  object: "list";
  data: Array<{
    partnerId: string;
    taxFormType: string;
    /** Integer minor units (cents). */
    totalPaidUsdMinor: number;
    requiresForm: boolean;
    fxMissingCurrencies: Array<string>;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetFxRatesResponse = {
  object: "list";
  data: Array<FxRate>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetOrgFxFeedResponse = {
  enabled: boolean;
  source: "ecb";
  lastRateDate: string | null;
};

export type PutOrgFxFeedResponse = {
  enabled: boolean;
  source: "ecb";
  synced: number;
};

export type PostFxRatesSyncResponse = {
  orgId: string;
  date: string | null;
  inserted: number;
};

export type PostFxRatesClearOverrideResponse = {
  base: string;
  quote: string;
  cleared: number;
};

export type GetPayoutConnectionsResponse = {
  object: "list";
  data: Array<{
    id: string;
    provider: string;
    programIds: Array<string> | null;
    env: string;
    status: string;
    connectedAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutPayoutConnectionsProviderResponse = {
  id: string;
  provider: string;
  env: string;
  status: "active";
  programIds: Array<string> | null;
  fromBillingConnectionId?: string;
};

export type DeletePayoutConnectionsProviderResponse = {
  provider: string;
  removed: true;
  id?: string;
};

export type PostFraudInvalidTrafficScanResponse = {
  window: string;
  partners: Array<{
    partnerId: string;
    clicks: number;
    probability: number;
    label: "clean" | "suspicious" | "invalid";
    contributions: Record<string, number>;
  }>;
  flagged: number;
};

export type GetFraudCasesResponse = {
  object: "list";
  data: Array<FraudCase>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnersIdQualityResponse = {
  partnerId: string;
  live: {
    score: number;
    metrics: {
      customers: number;
      repeatPayerRate: number;
      refundRate: number;
      disputeRate: number;
      trialToPaidRate: number;
      identityRiskRate?: number;
      valuePatternPenalty?: number;
    };
  };
  lastSnapshot: {
    score: number;
    metrics: GetOpenapiJsonResponse;
    computedAt: string;
  } | null;
};

export type PostQualityRecomputeResponse = {
  partners: number;
  casesOpened: number;
  suspended: number;
};

export type PostFraudDetectRingsResponse = {
  ringsFound: number;
};

export type GetReportsFilteredClicksResponse = {
  object: "list";
  data: Array<{
    day: string;
    filtered: number;
    total: number;
    avgScore: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAnalyticsOverviewResponse = {
  clicks: number;
  filteredClicks: number;
  visitors: number;
  signups: number;
  payments: number;
  /** Integer minor units (cents). */
  revenueMinor: number;
  /** Integer minor units (cents). */
  commissionEarnedMinor: number;
  /** Integer minor units (cents). */
  commissionReversedMinor: number;
  activePartners: number;
  funnel: {
    clickToSignup: number;
    signupToPaid: number;
  };
};

export type GetAnalyticsTimeseriesResponse = {
  object: "list";
  data: Array<{
    day: string;
    value: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAnalyticsCohortLtvResponse = {
  object: "list";
  data: Array<{
    cohort: string;
    customers: number;
    /** Integer minor units (cents). */
    revenueMinor: number;
    /** Integer minor units (cents). */
    ltvMinor: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAnalyticsByGeoResponse = {
  object: "list";
  data: Array<{
    geo: string;
    referrals: number;
    /** Integer minor units (cents). */
    revenueMinor: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAnalyticsByChannelResponse = {
  object: "list";
  data: Array<{
    channel: string;
    referrals: number;
    /** Integer minor units (cents). */
    revenueMinor: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAnalyticsCouponPerformanceResponse = {
  object: "list";
  data: Array<{
    code: string;
    partnerId: string;
    referrals: number;
    /** Integer minor units (cents). */
    revenueMinor: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetReportsPartnerPerformanceResponse = Array<{
  partnerId: string;
  displayName: string;
  email: string;
  status: string;
  clicks: number;
  referrals: number;
  payments: number;
  /** Integer minor units (cents). */
  revenueMinor: number;
  /** Integer minor units (cents). */
  earnedMinor: number;
  /** Integer minor units (cents). */
  reversedMinor: number;
}>;

export type GetReportsProductsResponse = Array<{
  /** The sub-ID the row is for with `groupBy=subId`; null otherwise. */
  subId: string | null;
  productId: string | null;
  sku: string | null;
  category: string | null;
  /** Eligible clicks on links pointing at the product, on its highest-commission currency row. */
  clicks: number;
  orders: number;
  items: number;
  revenueMinor: number;
  refundedMinor: number;
  /** Gross earned level-0 commission for the product; refund reversals are not netted. */
  commissionMinor: number;
  directOrders: number;
  indirectOrders: number;
  currency: string;
}>;

export type GetCatalogItemsResponse = {
  items: Array<{
    id: string;
    programId: string | null;
    source: string;
    externalId: string;
    sku: string | null;
    title: string;
    url: string;
    imageUrl: string | null;
    priceMinor: number | null;
    currency: string | null;
    category: string | null;
    inStock: boolean;
    /** False when the product disappeared from the last full sync. */
    active: boolean;
    updatedAt: string;
  }>;
  nextCursor: string | null;
};

export type PutCatalogItemsResponse = {
  upserted: number;
  deactivated: number;
};

export type GetCatalogFeedsResponse = {
  data: Array<PostCatalogFeedsResponse>;
};

export type PostCatalogFeedsResponse = {
  id: string;
  programId: string | null;
  url: string;
  format: "google_xml" | "csv" | "json";
  lastSyncedAt: string | null;
  lastError: string | null;
  createdAt: string;
};

export type PostCatalogFeedsIdSyncResponse = {
  upserted: number;
  deactivated: number;
  /** Why the sync failed; also stored as the feed lastError. */
  error: string | null;
};

export type GetPartnerStorefrontsResponse = PutPartnerStorefrontsResponse | null;

export type PutPartnerStorefrontsResponse = {
  id: string;
  programId: string;
  slug: string;
  title: string | null;
  bio: string | null;
  published: boolean;
  /** Where the storefront is shown: the verified portal domain, else Referalli with ?org=. */
  publicUrl: string;
  items: Array<{
    id: string;
    catalogItemId: string;
    title: string;
    imageUrl: string | null;
    priceMinor: number | null;
    currency: string | null;
    inStock: boolean;
    note: string | null;
    /** The partner's short link for the product. */
    url: string | null;
  }>;
};

export type GetPublicStorefrontsOrgSlugOrDomainSlugResponse = {
  title: string | null;
  bio: string | null;
  partner: {
    displayName: string;
  };
  items: Array<{
    title: string;
    imageUrl: string | null;
    priceMinor: number | null;
    currency: string | null;
    note: string | null;
    /** The partner's short link: a visit through it is credited to them. */
    url: string;
  }>;
};

export type PostPartnerStorefrontBarTokenResponse = {
  /** The shop page with the bar token in its URL fragment. */
  url: string;
  expiresAt: string;
};

export type GetPartnerSmartlinksResponse = {
  object: "list";
  data: Array<PostPartnerSmartlinksResponse>;
  has_more: boolean;
};

export type PostPartnerSmartlinksResponse = {
  id: string;
  name: string;
  code: string;
  strategy: "epc" | "rotate";
  programIds: Array<string>;
  url: string;
  createdAt: string;
};

export type DeletePartnerSmartlinksIdResponse = {
  id: string;
  deleted: true;
};

export type PutCallConnectionsProviderResponse = {
  provider: "twilio" | "webhook";
  connected: true;
  /** Twilio account SID; null for the webhook provider. The auth token is never returned. */
  accountSid: string | null;
  /** Webhook signing secret, in the response that created or rotated it only; null otherwise. */
  secret: string | null;
  /** Where the provider posts: the Twilio voice URL, or the JSON webhook URL. */
  webhookUrl: string;
  updatedAt: string;
};

export type DeleteCallConnectionsProviderResponse = {
  provider: "twilio" | "webhook";
  removed: true;
};

export type PostProgramsIdCallNumbersResponse = {
  id: string;
  programId: string;
  partnerId: string;
  /** E.164. */
  number: string;
  provider: "twilio" | "webhook";
  createdAt: string;
  releasedAt: string | null;
};

export type GetProgramsIdCallNumbersResponse = {
  object: "list";
  data: Array<PostProgramsIdCallNumbersResponse>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetCallsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    partnerId: string;
    numberId: string;
    provider: "twilio" | "webhook";
    providerCallId: string;
    durationSec: number;
    status: string;
    /** Whether the call paid the partner. */
    qualified: boolean;
    ts: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerCallNumbersResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    partnerId: string;
    /** E.164. */
    number: string;
    provider: "twilio" | "webhook";
    createdAt: string;
    releasedAt: string | null;
    programName: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetProfitabilitySettingsResponse = {
  reportingCurrency: string;
  defaultMarginBps: number | null;
  creditCostModel: "face" | "margin" | "fixed_ratio";
  creditCostRatioBps?: number;
  inference: "fifo_next_payments" | "report_only" | "on_grant";
  creditDraw: "grants_first" | "pro_rata";
  windowDays: 30 | 90 | 180 | 365 | 0;
  churnWindowDays: number;
  countReferrerSpend: boolean;
  costToServeMinorPerMonth?: number;
  taxFeesReduceProfit: boolean;
  valuePatternWeight: number;
  /** Target ROI as a multiple in bps (20000 = 2.0x); unset or null = no target. */
  targetRoiBps?: number | null;
};

export type GetProfitabilityProductsResponse = {
  data: Array<GetProfitabilityProductsProductRefResponse>;
};

export type GetProfitabilityProductsProductRefResponse = {
  productRef: string;
  marginBps: number | null;
  unitCostMinor: number | null;
  currency: string;
  updatedAt: string;
};

export type PostProfitabilityRebuildResponse = {
  jobId: string;
};

export type GetProfitabilityRebuildJobIdResponse = {
  status: "queued" | "running" | "done" | "failed";
  processed: number;
  total: number;
  error?: string;
};

export type GetRoiBreakdownResponse = {
  object: "list";
  data: Array<{
    currency: string;
    /** Integer minor units (cents). */
    creditCostMinor: number;
    /** Integer minor units (cents). */
    cashAfterMinor: number;
    profitAfterMinor: number | null;
    netMinor: number | null;
    /** Profit after ÷ cost, 4 decimals; null with no cost or unknown profit. */
    roi: number | null;
    /** Basis points (10000 = 100%); null when there is nothing to divide by. */
    paidBackShareBps: number | null;
    medianPaybackDays: number | null;
    grants: number;
    profitSources: Record<string, number>;
    coverage: {
      /** Basis points (10000 = 100%); null when there is nothing to divide by. */
      creditAppliedReportedBps: number | null;
      /** Basis points (10000 = 100%); null when there is nothing to divide by. */
      marginCoveredBps: number | null;
      /** Basis points (10000 = 100%); null when there is nothing to divide by. */
      inferredShareBps: number | null;
    };
    /** Face not yet used, expired or revoked, in the reporting currency. */
    outstandingCreditMinor: number;
    /** Outstanding credit priced by each grant's cost model; null when a model needs a margin and none is known. */
    outstandingCostIfUsedMinor: number | null;
    key: string;
    label: string;
    /** Partner and program rows: their referrals, both sides, commissions included. */
    referrals?: {
      count: number;
      /** Integer minor units (cents). */
      costMinor: number;
      /** Integer minor units (cents). */
      cashCommissionMinor: number;
      netMinor: number | null;
      /** Profit after ÷ cost, 4 decimals; null with no cost or unknown profit. */
      roi: number | null;
    };
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetRoiGrantsResponse = {
  object: "list";
  data: Array<RoiGrant>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetRoiPatternsResponse = {
  patterns: {
    credit_only: Array<RoiPatternEntry>;
    churn_at_exhaustion: Array<RoiPatternEntry>;
    bonus_collector: Array<RoiPatternEntry>;
    negative_partner: Array<RoiPatternEntry>;
  };
};

export type GetRoiPatternsPatternResponse = {
  object: "list";
  data: Array<RoiPatternEntry>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetRoiDataQualityResponse = {
  paymentsTotal: number;
  paymentsWithCreditInfo: number;
  productsWithMargin: number;
  productsSeen: number;
  partnersLinked: number;
  partnersTotal: number;
  excludedForFx: number;
  gaps: Array<{
    code: "margin_missing" | "credit_applied_unreported" | "partners_unlinked" | "fx_rate_missing";
    count: number;
    fix: {
      text: string;
      href: string;
    };
  }>;
};

export type PostValueEventsResponse = {
  results: Array<{
    index: number;
    id: string;
    created: boolean;
    superseded: Array<string>;
  }>;
  errors: Array<{
    index: number;
    message: string;
  }>;
};

export type PostValueImportResponse = {
  rows: Array<Record<string, unknown>>;
  errors: Array<{
    row: number;
    error: string;
  }>;
  total: number;
} | {
  recorded: number;
  duplicates: number;
  errors: Array<{
    row: number;
    error: string;
  }>;
} | {
  /** Status 202: the file is recorded in the background; poll GET /v1/value/import/{jobId}. */
  jobId: string;
};

export type GetValueImportJobIdResponse = {
  status: "queued" | "running" | "done" | "failed";
  /** Parsed rows handed to recording so far. */
  processed: number;
  /** Parsed rows to record (rows that failed to parse are only in errors). */
  total: number;
  recorded: number;
  duplicates: number;
  /** Parse and record errors so far, by spreadsheet row (header is row 1). */
  errors: Array<{
    row: number;
    error: string;
  }>;
  /** Why the job failed ('stale': its process stopped). */
  error?: string;
};

export type PostImportNativeResponse = {
  dryRun: boolean;
  /** Non-blank lines in the body. */
  rows: number;
  /** What was created (a dry run: what would be). `aliases` counts old spellings kept for renamed codes. */
  created: {
    partners: number;
    /** Program enrollments created, including an existing partner joining this program (with this program's externalRef when it differs from theirs). */
    enrollments: number;
    links: number;
    coupons: number;
    referrals: number;
    commissions: number;
    payouts: number;
    aliases: number;
  };
  /** Rows already imported (same row hash or `key`); skipped. */
  duplicates: number;
  /** Codes and referrals that already existed unchanged. */
  existing: number;
  collisions: Array<{
    kind: "link" | "coupon";
    programId: string;
    partnerExternalRef: string;
    /** The spelling you sent (the alias). */
    code: string;
    /** The code created instead. */
    proposed: string;
    /** False on a dry run. */
    resolved: boolean;
  }>;
  /** Rows that failed (nothing of them was written); the rest still load. */
  errors: Array<{
    /** 1-based line of the body. */
    line: number;
    /** Same as `line`. */
    row: number;
    error: string;
  }>;
};

export type GetPartnerKycStatusResponse = {
  kycStatus: string;
  sanctionsStatus: string;
  verifiedAt: string | null;
};

export type PostPartnerKycSubmitResponse = {
  kycStatus: "verified" | "pending" | "rejected";
  sanctionsStatus: "clear" | "flagged";
};

export type GetPartnerMeResponse = {
  account?: {
    id: string;
    email: string;
    name: string | null;
  };
  restricted?: {
    orgId: string;
    orgName: string;
    partnerId: string;
    partnerName: string;
    programId: string;
    programName: string;
  };
  memberships: Array<{
    orgId: string;
    orgName: string;
    partnerId: string;
    programs: Array<{
      programId: string;
      name: string;
      slug: string;
      enrollmentId: string;
      enrollmentStatus: string;
      /** The program pays you directly, outside Referalli (no payout details needed for it). */
      paidExternally: boolean;
      /** The program's brand name, else the merchant's name. */
      brandName: string;
    }>;
  }>;
};

export type GetPartnerStatsResponse = {
  object: "list";
  data: Array<{
    orgId: string;
    partnerId: string;
    clicks: number;
    referrals: number;
    payments: number;
    balances: Array<Balance>;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerReportsProductsResponse = Array<{
  /** The sub-ID the row is for with `groupBy=subId`; null otherwise. */
  subId: string | null;
  productId: string | null;
  sku: string | null;
  category: string | null;
  /** Eligible clicks on links pointing at the product, on its highest-commission currency row. */
  clicks: number;
  orders: number;
  items: number;
  revenueMinor: number;
  refundedMinor: number;
  /** Gross earned level-0 commission for the product; refund reversals are not netted. */
  commissionMinor: number;
  directOrders: number;
  indirectOrders: number;
  currency: string;
  orgId: string;
}>;

export type GetPartnerLinksResponse = {
  object: "list";
  data: Array<{
    id: string;
    orgId: string;
    programId: string;
    code: string;
    destinationUrl: string;
    productRef?: string | null;
    label?: string | null;
    status?: "active" | "disabled";
    cookieWindowDays?: number | null;
    commission?: unknown;
    shortPath: string;
    /** Absolute link, on the merchant's verified link domain when it has one. */
    shortUrl: string;
    directParam: string;
    clicks: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerAssetsResponse = {
  object: "list";
  data: Array<{
    id: string;
    orgId: string;
    orgName: string;
    programId: string;
    programName: string;
    kind: string;
    title: string;
    content: string;
    dimensions: string;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerDisputesResponse = {
  object: "list";
  data: Array<{
    id: string;
    orgId: string;
    orgName: string;
    referralId: string | null;
    kind: string;
    status: string;
    detail: string;
    resolution: string | null;
    createdAt: string;
    resolvedAt: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerCatalogResponse = {
  items: Array<{
    id: string;
    orgId: string;
    programId: string;
    source: string;
    externalId: string;
    sku: string | null;
    title: string;
    url: string;
    imageUrl: string | null;
    priceMinor: number | null;
    currency: string | null;
    category: string | null;
    inStock: boolean;
    updatedAt: string;
    commission: {
      /** The item's percentage in basis points; null for a fixed amount or a rule not yet published. */
      bps: number | null;
      /** Display text, e.g. `12%` or `$5.00 per sale`; null when the program has no published rule. */
      label: string | null;
    };
    /** The partner's existing link for this product, or null. */
    link: {
      id: string;
      shortUrl: string;
    } | null;
  }>;
  nextCursor: string | null;
};

export type GetPartnerLinksMatchResponse = {
  matches: Array<{
    orgId: string;
    programId: string;
    programName: string;
    catalogItemId: string | null;
    title: string | null;
    commission: {
      bps: number | null;
      label: string | null;
    };
    link: {
      id: string;
      shortUrl: string;
    } | null;
  }>;
};

export type PostPartnerLinksProductResponse = {
  id: string;
  orgId: string;
  programId: string;
  code: string;
  destinationUrl: string;
  productRef: string | null;
  shortUrl: string;
  created: boolean;
  catalogItemId: string | null;
};

export type PostPartnerLinksDeepResponse = {
  url: string;
};

export type GetPartnerReferralsResponse = {
  object: "list";
  data: Array<{
    id: string;
    orgId: string;
    programId: string;
    /** Redacted to the last 4 characters. */
    customer: string;
    status: string;
    matchedVia: string;
    ts: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerReferralsIdTransparencyResponse = {
  referralId: string;
  status: string;
  matchedVia: string;
  confidence: number;
  model: string | null;
  windowDays: number | null;
  consideredTouchpoints: number;
  yourCreditWeight: number;
  notes: Array<string>;
  noteCodes: Array<ReasonNote>;
};

export type GetPartnerPayoutsResponse = {
  object: "list";
  data: Array<{
    id: string;
    orgId: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
    status: string;
    rail: string;
    sentAt: string | null;
    createdAt: string;
    imported: boolean;
    /** Integer minor units (cents). */
    clawbackMinor: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerClawbacksResponse = {
  /** Clawbacks across merchants, newest first (up to 500). */
  data: Array<{
    id: string;
    orgId: string;
    programId: string;
    programName: string;
    commissionId: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
    createdAt: string;
  }>;
  /** What is still owed per merchant and currency; the next payouts deduct it. */
  outstanding: Array<{
    orgId: string;
    currency: string;
    /** Integer minor units (cents). */
    amountMinor: number;
  }>;
};

export type PutPartnerOrgsOrgIdPayoutProfileResponse = {
  id: string;
};

export type GetPartnerProgramsProgramIdLeaderboardResponse = {
  contest: ({
    startsAt: string;
    endsAt: string;
    prize: string | null;
  }) | null;
  rows: Array<{
    rank: number;
    name: string;
    /** Integer minor units (cents). */
    approvedMinor: number;
    you: boolean;
  }>;
};

export type PostPartnerProgramsProgramIdApplyResponse = {
  enrollmentId: string;
  status: "applied";
  /** Declared sources the program does not allow; the application still goes in. */
  trafficMismatch: Array<string>;
};

export type GetPartnerFeedsProductsResponse = {
  programId: string;
  items: Array<{
    id: string;
    sku: string | null;
    title: string;
    link: string;
    imageUrl: string | null;
    priceMinor: number | null;
    currency: string | null;
    category: string | null;
    inStock: boolean;
    earn: string | null;
  }>;
};

export type GetPartnerFeedsCouponsResponse = {
  programId: string;
  coupons: Array<{
    code: string;
    discount: ({
      percentOff: number | null;
      amountOffMinor: number | null;
      currency: string | null;
      duration: string;
    }) | null;
    expiresAt: string | null;
    trackingUrl: string | null;
  }>;
};

export type GetPartnerApiTokensResponse = {
  object: "list";
  data: Array<{
    id: string;
    name: string;
    /** The first characters, to tell tokens apart. */
    prefix: string;
    scopes: Array<"read" | "write">;
    createdAt: string;
    lastUsedAt: string | null;
    expiresAt: string | null;
  }>;
  has_more: boolean;
};

export type PostPartnerApiTokensResponse = {
  id: string;
  name: string;
  /** The first characters, to tell tokens apart. */
  prefix: string;
  scopes: Array<"read" | "write">;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  /** The rpt_ token. Shown once. */
  token: string;
};

export type DeletePartnerApiTokensIdResponse = {
  id: string;
  revoked: true;
};

export type PostPartnersIdPortalLinkResponse = {
  /** Single-use; opens the portal signed in, read-only, for this partner and program. */
  url: string;
  expiresAt: string;
};

export type PostWebhookEndpointsResponse = {
  id: string;
  url: string;
  topics: Array<string>;
  programIds: Array<string> | null;
  legacySignature: boolean;
  alertContacts: Array<string>;
  status: "active" | "paused";
  managedBy: string | null;
  /** Returned only here. whsec_ + base64 key (Standard Webhooks). */
  secret: string;
};

export type GetWebhookEndpointsResponse = {
  object: "list";
  data: Array<WebhookEndpoint>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PatchWebhookEndpointsIdResponse = WebhookEndpoint & {
  /** domain_changed: the URL moved to another host. */
  warnings: Array<{
    code: "domain_changed";
    message: string;
  }>;
};

export type PostWebhookEndpointsIdRotateSecretResponse = {
  id: string;
  /** The new secret, shown once. The old one keeps signing until previousSecretExpiresAt. */
  secret: string;
  /** Null with `graceHours: 0`: the old secret stopped working at once. */
  previousSecretExpiresAt: string | null;
};

export type GetWebhookDeliveriesResponse = {
  object: "list";
  data: Array<WebhookDelivery>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetWebhookEndpointsIdDeliveriesResponse = {
  object: "list";
  data: Array<WebhookDelivery>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetWebhookDeliveriesIdResponse = WebhookDelivery & ({
  eventId: string;
  /** Exactly what was sent (the delivery body). */
  payload: GetOpenapiJsonResponse;
  /** The start of the endpoint's last response (up to 2,000 characters). */
  lastResponseBody: string | null;
  /** The network error of the last attempt, when there was no response. */
  lastError: string | null;
  /** The X-ForgeDeck-Trace sent with it, when the triggering request carried one. */
  traceId: string | null;
});

export type PostWebhookEndpointsIdReplayResponse = {
  endpointId: string;
  since: string;
  replayed: number;
};

export type PostSandboxSimulateResponse = ({
  customerRef: string;
  events: number;
  conversions: number;
  linesCreated: number;
  reversals: number;
  /** `scenario: "referee_reward"` only: the reward issued before the refund (`referee_reward.earned`); null when the program has no referee reward or the line earned nothing. */
  refereeReward?: {
    issued: boolean;
    rewardId?: string;
    kind?: string;
    code?: string;
    amountMinor?: number;
    currency?: string;
  } | null;
}) | ({
  scenario: "signup_and_pay";
  /** Both steps succeeded: the sign-up was attributed and the payment earned a commission. */
  ok: boolean;
  /** The signup step, then the payment step. */
  steps: Array<({
    step: "signup";
    ok: boolean;
    via: "auth_connection" | "associate";
    customerRef: string;
    referralId: string | null;
    partnerId: string | null;
    /** Why the sign-up was not credited, when it was not. */
    notes: Array<string>;
  }) | ({
    step: "payment";
    ok: boolean;
    billingConnectionId: string;
    provider: string;
    /** The payment.paid event id; null when the step did not run. */
    eventId: string | null;
    results: Array<{
      duplicate: boolean;
      billingEventId: string | null;
      conversions: number;
      linesCreated: number;
      reversals: number;
      ignored?: string;
    }>;
    /** Why the payment earned nothing (awaiting_secret, program mismatch, no rule…). */
    notes: Array<string>;
  })>;
  /** Commission events the fixture created (earned, reversed…). */
  commissions: Array<{
    id: string;
    type: string;
    partnerId: string;
    amountMinor: number;
    currency: string;
    relatedCommissionId: string | null;
  }>;
});

export type GetSandboxBillingFixturesResponse = {
  data: Array<{
    provider: string;
    /** Provider-neutral name, e.g. `payment.paid`. */
    event: string;
    /** The provider's own event name (also accepted as `event`). */
    native: string;
    /** The `overrides` fields this fixture uses. */
    overrides: Array<string>;
  }>;
};

export type PostSandboxBillingFixturesResponse = {
  /** The event id the connector dedupes on (`evt_fixture_…`, your `eventId`, or derived from the object, e.g. `shopify_order_…`). */
  eventId: string;
  event: string;
  provider: string;
  /** The provider's own event name. */
  nativeEvent: string;
  /** Billing events the connector parsed from the fixture. */
  received: number;
  results: Array<{
    duplicate: boolean;
    billingEventId: string | null;
    conversions: number;
    linesCreated: number;
    reversals: number;
    ignored?: string;
  }>;
  /** Commission events the fixture created (earned, reversed…). */
  commissions: Array<{
    id: string;
    type: string;
    partnerId: string;
    amountMinor: number;
    currency: string;
    relatedCommissionId: string | null;
  }>;
  /** The provider payload that was processed (Recurly and BigCommerce: the enriched payload). */
  payload: GetOpenapiJsonResponse;
};

export type GetSandboxStripeFixturesResponse = {
  data: Array<{
    event: string;
    /** The `overrides` fields this fixture uses. */
    overrides: Array<string>;
  }>;
};

export type PostImportProviderResponse = {
  partnersCreated: number;
  partnersSkipped: number;
  linksCreated: number;
  couponsCreated: number;
  /** Codes another partner in this org already uses. */
  codesSkipped: Array<string>;
  /** The old tool's link parameter, now read by aff.js. */
  referralParams: Array<string>;
  /** Integer minor units (cents). */
  unpaidImportedMinor: number;
  /** Integer minor units (cents). */
  paidImportedMinor: number;
};

export type GetOpenapiJsonResponse = Record<string, unknown>;

export type GetBrandingResponse = {
  logoUrl: string | null;
  theme: GetOpenapiJsonResponse | null;
  portalDomain: string | null;
  portalDomainVerified: boolean;
  /** none; pending (waiting for DNS); provisioning (routed here, certificate being issued); active (links/portal served on it). */
  portalDomainStatus: "none" | "pending" | "provisioning" | "active";
  linkDomain: string | null;
  linkDomainVerified: boolean;
  /** none; pending (waiting for DNS); provisioning (routed here, certificate being issued); active (links/portal served on it). */
  linkDomainStatus: "none" | "pending" | "provisioning" | "active";
  emailFrom: string | null;
  /** Theme colour pairs below WCAG AA (4.5:1). */
  warnings: Array<{
    code: "low_contrast";
    foreground: string;
    background: string;
    ratio: number;
    minimum: number;
    message: string;
  }>;
};

export type PostBrandingLinkDomainResponse = {
  domain: string;
  cnameTarget: string;
  txtRecord: string;
  txtName: string;
  verified: false;
};

export type PostBrandingLinkDomainVerifyResponse = {
  domain: string;
  verified: boolean;
  status: "provisioning" | "active";
  message?: string;
};

export type PostBrandingDomainResponse = {
  domain: string;
  cnameTarget: string;
  txtRecord: string;
  txtName: string;
  verified: false;
  instructions: string;
};

export type GetProgramsIdLinkDomainResponse = {
  programId: string;
  domain: string | null;
  verified: boolean;
  /** none; pending (waiting for DNS); provisioning (routed here, certificate being issued); active (links/portal served on it). */
  status: "none" | "pending" | "provisioning" | "active";
  cnameTarget: string;
  txtName: string | null;
  /** The TXT value proving you control the domain; null with no domain set. */
  txtRecord: string | null;
};

export type PutBrandingResponse = {
  ok: true;
  warnings: Array<{
    code: "low_contrast";
    foreground: string;
    background: string;
    ratio: number;
    minimum: number;
    message: string;
  }>;
};

export type PostEmbedTokensResponse = {
  token: string;
  expiresAt: string;
};

export type GetEmbedSummaryResponse = {
  partner: {
    name: string;
    email: string;
  };
  clicks: number;
  referrals: number;
  balances: Array<{
    currency: string;
    /** Integer minor units (cents). */
    pending: number;
    /** Integer minor units (cents). */
    approved: number;
    /** Integer minor units (cents). */
    paid: number;
  }>;
  links: Array<{
    code: string;
    destinationUrl: string;
  }>;
};

export type PostDiscoverySearchResponse = {
  found: number;
  added: number;
};

export type PostDiscoveryCorpusResponse = {
  received: number;
  added: number;
};

export type GetProspectsResponse = {
  object: "list";
  data: Array<{
    id: string;
    name: string;
    url: string;
    channel: string;
    audienceSize: number;
    evidence: GetOpenapiJsonResponse | null;
    fitScore: number;
    contactEmail: string | null;
    status: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostOutreachDraftResponse = {
  messageIds: Array<string>;
};

export type GetOutreachResponse = {
  object: "list";
  data: Array<{
    id: string;
    prospectId: string;
    step: number;
    subject: string;
    status: string;
    createdAt: string;
    sentAt: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostOutreachSendDueResponse = {
  sent: number;
  suppressed: number;
  capped: boolean;
  failed: number;
};

export type PostUnsubscribeTokenResponse = {
  ok: boolean;
};

export type GetAssistantSuggestionsResponse = {
  object: "list";
  data: Array<{
    kind: string;
    message: string;
    suggestedAction: string;
    data: Record<string, string | number>;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetMarketplaceListingResponse = {
  object: "list";
  data: Array<{
    programId: string;
    visibility: string;
    category: string;
    headline: string;
    stats: {
      clicks: number;
      referrals: number;
      /** Integer minor units (cents). */
      epcMinor: number;
      conversionRate: number;
      payoutReliability: number | null;
      approvalLatencyHours: number | null;
    };
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerMarketplaceResponse = {
  object: "list";
  data: Array<{
    programId: string;
    programName: string;
    merchant: string;
    category: string;
    headline: string;
    sponsored: boolean;
    cookieWindowDays: number;
    /** Traffic sources the program allows; null when unrestricted. */
    trafficSources: Array<string> | null;
    /** Country targeting; null when none is set. */
    countries: {
      allow?: Array<string>;
      block?: Array<string>;
    } | null;
    /** Conversion caps; null when none are set. */
    caps: {
      conversionsPerDay?: number;
      conversionsPerMonth?: number;
      commissionPerMonthMinor?: number;
      currency?: string;
    } | null;
    commissionSummary: GetOpenapiJsonResponse | null;
    stats: {
      clicks: number;
      referrals: number;
      /** Integer minor units (cents). */
      epcMinor: number;
      conversionRate: number;
      payoutReliability: number | null;
      approvalLatencyHours: number | null;
    };
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerProfileVerifiedResponse = {
  programs: number;
  clicks: number;
  referrals: number;
  repeatPayerRate: number | null;
  verified: true;
};

export type PostPartnerDisputesResponse = {
  id: string;
  status: "open";
};

export type GetDisputesResponse = {
  object: "list";
  data: Array<{
    id: string;
    partnerId: string;
    partnerEmail: string;
    referralId: string | null;
    kind: string;
    status: string;
    detail: string;
    resolution: string | null;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetCreatorsResponse = {
  object: "list";
  data: Array<CreatorProfile>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostCreatorsAccountIdInviteResponse = {
  id: string;
  program: string;
};

export type GetInvitationsResponse = {
  object: "list";
  data: Array<{
    id: string;
    creatorName: string | null;
    accountId: string;
    programId: string;
    programName: string;
    status: string;
    message: string;
    createdAt: string;
    respondedAt: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerInvitationsResponse = {
  object: "list";
  data: Array<{
    id: string;
    merchant: string;
    orgId: string;
    programId: string;
    programName: string;
    status: string;
    message: string;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetBillingPlanResponse = {
  plan: string;
  planStatus: string;
  periodEnd: string | null;
  limits: GetOpenapiJsonResponse;
  usage: {
    programs: number;
    partners: number;
  };
  catalog: Record<string, GetOpenapiJsonResponse>;
  subscribed: boolean;
  canActivate: boolean;
};

export type PostBillingCheckoutResponse = {
  url?: string;
  sessionId?: string;
};

export type PostBillingPortalResponse = {
  url: string;
};

export type PostBillingActivateResponse = {
  plan: string;
  planStatus: string;
};

export type GetProgramsIdRefereeRewardResponse = {
  refereeReward: GetOpenapiJsonResponse | null;
};

export type PutProgramsIdRefereeRewardResponse = {
  ok: true;
  refereeReward: GetOpenapiJsonResponse | null;
  /** stripe_promotion only: promotion codes made (or switched off) on Stripe in this call; the rest follow hourly. */
  promotionCodes?: {
    created: number;
    failed: number;
    deactivated: number;
  };
};

export type GetRewardsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    referralId: string;
    customerRef: string;
    kind: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
    code: string | null;
    status: "issued" | "redeemed" | "void";
    createdAt: string;
    redeemedAt: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetRewardsLookupCodeResponse = {
  valid: boolean;
  rewardId?: string;
  kind?: string;
  /** Integer minor units (cents). */
  amountMinor?: number;
  currency?: string;
  status?: string;
};

export type PostRewardsRedeemByCodeResponse = {
  ok: true;
  rewardId: string;
  grantId: string;
  status: "issued" | "redeemed";
  currency: string;
  /** Integer minor units (cents). */
  requestedMinor: number;
  /** Amount recorded, capped at the remaining balance. */
  redeemedMinor: number;
  /** Integer minor units (cents). */
  remainingMinor: number;
  /** True when the request exceeded the remaining balance. */
  capped: boolean;
};

export type PostRewardsResponse = {
  id: string;
  partnerId: string;
  programId: string;
  ruleKey: string | null;
  reason: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  commissionId: string | null;
  idempotencyKey: string;
  createdAt: string;
  replayed: boolean;
};

export type GetRewardsGrantedResponse = Array<{
  id: string;
  partnerId: string;
  programId: string;
  ruleKey: string | null;
  reason: string;
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  commissionId: string | null;
  idempotencyKey: string;
  createdAt: string;
}>;

export type PutRewardsRulesKeyResponse = {
  key: string;
  event: string | null;
  programId: string | null;
  /** Integer minor units (cents). */
  amountMinor: number;
  currency: string;
  reason: string;
  enabled: boolean;
  updatedAt: string;
};

export type DeleteRewardsRulesKeyResponse = {
  ok: true;
};

export type GetProgramsIdGroupsResponse = {
  object: "list";
  data: Array<PartnerGroup>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutProgramsIdPartnersPartnerIdGroupResponse = {
  partnerId: string;
  programId: string;
  groupId: string | null;
};

export type GetProgramsIdPromotionsResponse = {
  object: "list";
  data: Array<Promotion>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerGroupsResponse = {
  object: "list";
  data: Array<{
    groupId: string;
    groupName: string;
    orgName: string;
    programId: string;
    programName: string;
    onboardingMessage: string | null;
    onboardingChecklist: Array<string>;
    holdDays: number | null;
    minThresholdMinor: number | null;
    payoutCurrency: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostContractsResponse = {
  id: string;
  status: "draft" | "sent";
};

export type GetContractsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    partnerId: string;
    title: string;
    compensation: GetOpenapiJsonResponse;
    status: string;
    createdAt: string;
    respondedAt: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerContractsResponse = {
  object: "list";
  data: Array<{
    id: string;
    merchant: string;
    program: string;
    title: string;
    termsMd: string;
    compensation: GetOpenapiJsonResponse;
    status: string;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutProgramsIdIncrementalityResponse = {
  ok: true;
  holdoutBps: number;
};

export type GetIncrementalityResponse = {
  programId: string;
  holdoutBps: number;
  treatment: {
    referrals: number;
    converted: number;
    rate: number;
  };
  control: {
    referrals: number;
    converted: number;
    rate: number;
  };
  lift: number;
  byPartner: Array<{
    partnerId: string;
    treatmentReferrals: number;
    controlReferrals: number;
    lift: number;
  }>;
};

export type PutProgramsIdAutopricingResponse = {
  ok: true;
  autopricing: GetOpenapiJsonResponse | null;
};

export type GetProgramsIdAutopricingResponse = {
  /** Null when self-pricing is off. Configs stored before objectives existed read as roas / targetRoi 2. */
  autopricing: ({
    enabled: boolean;
    targetRoas: number;
    minBps: number;
    maxBps: number;
    objective: "roas" | "roi";
    targetRoi: number;
  }) | null;
};

export type PostProgramsIdAutopriceRunResponse = {
  objective: "roas" | "roi";
  targetRoas: number;
  /** Objective roi only. */
  targetRoi?: number;
  changes: Array<{
    partnerId: string;
    fromBps: number;
    toBps: number;
    /** Revenue ÷ commission; null under objective roi. */
    realizedRoas: number | null;
    /** Objective roi only: referral ROI over matured referrals, both sides: profit after ÷ (referee credit cost + cash commissions + referrer credit cost). */
    realizedRoi?: number | null;
  }>;
  /** Objective roi only: partners whose rate was kept, and why. */
  held?: Array<{
    partnerId: string;
    reason: "roi_unknown" | "too_few_matured";
    /** The partner's matured referrals in the program (the name predates referral-based ROI). */
    maturedGrants: number;
  }>;
};

export type GetPassportPublicKeyResponse = {
  algorithm: "ed25519";
  publicKey: string;
};

export type PostPassportVerifyResponse = {
  valid: boolean;
  claims?: GetOpenapiJsonResponse;
  reason?: string;
};

export type GetPartnerAdvanceOfferResponse = {
  currency: string;
  /** Integer minor units (cents). */
  monthlyRunRateMinor: number;
  /** Integer minor units (cents). */
  projectedMinor: number;
  /** Integer minor units (cents). */
  maxAdvanceMinor: number;
  feeBps: number;
  qualityScore: number;
};

export type PostPartnerAdvanceAcceptResponse = {
  id: string;
  /** Integer minor units (cents). */
  principalMinor: number;
  /** Integer minor units (cents). */
  feeMinor: number;
  /** Integer minor units (cents). */
  outstandingMinor: number;
  status: string;
};

export type GetPartnerAdvanceResponse = {
  object: "list";
  data: Array<{
    id: string;
    currency: string;
    /** Integer minor units (cents). */
    principalMinor: number;
    /** Integer minor units (cents). */
    feeMinor: number;
    /** Integer minor units (cents). */
    outstandingMinor: number;
    status: string;
    createdAt: string;
    repaidAt: string | null;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutNetworkSettingsResponse = {
  enabled: boolean;
};

export type GetNetworkSettingsResponse = {
  enabled: boolean;
};

export type GetNetworkJourneyResponse = {
  emailHash: string;
  model: string;
  touchpoints: Array<{
    partnerAccountId: string;
    ts: string;
    credit: number;
  }>;
  partners: number;
};

export type PutProgramsIdNegotiationPolicyResponse = {
  ok: true;
  negotiationPolicy: GetOpenapiJsonResponse | null;
};

export type GetProgramsIdNegotiationPolicyResponse = {
  negotiationPolicy: GetOpenapiJsonResponse | null;
};

export type GetNegotiationsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    agentAccountId: string;
    proposedBps: number;
    decision: string;
    rateBps: number | null;
    round: number;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetCleanroomConsentResponse = {
  customerRef: string;
  consent: ({
    granted: boolean;
    purposes: Array<string>;
    declared: GetOpenapiJsonResponse;
    emailHash: string | null;
    updatedAt: string;
  }) | null;
};

export type GetCleanroomQueryResponse = {
  dimension: string;
  k: number;
  cohorts: Array<{
    key: string;
    count: number;
    [key: string]: string | number;
  }>;
  suppressedCohorts: number;
  suppressedRows: number;
};

export type GetAgentsResponse = {
  object: "list";
  data: Array<{
    partnerId: string;
    accountId: string;
    name: string;
    wallet: string | null;
    metadata: GetOpenapiJsonResponse | null;
    instantPayout: boolean;
    status: string;
    recommendations: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAgentsRecommendationsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    customerRef: string;
    agent: string;
    wallet: string | null;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetAdminMetricsResponse = {
  orgs: number;
  suspendedOrgs: number;
  partnerAccounts: number;
  bannedPartners: number;
  programs: number;
  /** Integer minor units (cents). */
  commissionEarnedMinor: number;
  payoutsSent: number;
  openFraudCases: number;
};

export type GetAdminOrgsResponse = {
  object: "list";
  data: Array<{
    id: string;
    name: string;
    plan: string;
    planStatus: string | null;
    suspended: boolean;
    createdAt: string;
    programs: number;
    partners: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostAdminOrgsIdSuspendResponse = {
  ok: true;
  suspended: true;
};

export type PostAdminOrgsIdPlanResponse = {
  plan: string;
  planStatus: string;
};

export type PostAdminOrgsIdUnsuspendResponse = {
  ok: true;
  suspended: false;
};

export type GetAdminPartnerAccountsResponse = {
  object: "list";
  data: Array<{
    id: string;
    email: string;
    name: string | null;
    banned: boolean;
    kycStatus: string | null;
    sanctionsStatus: string | null;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostAdminPartnerAccountsIdBanResponse = {
  ok: true;
  banned: true;
};

export type PostAdminPartnerAccountsIdUnbanResponse = {
  ok: true;
  banned: false;
};

export type GetNotificationsResponse = {
  object: "list";
  data: Array<Notification>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerNotificationsResponse = {
  object: "list";
  data: Array<Notification>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostAssetsResponse = {
  id: string;
  programId: string;
  kind: string;
  title: string;
  content: string;
  dimensions: string;
  groupId?: string | null;
};

export type GetAssetsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    kind: string;
    title: string;
    content: string;
    dimensions: string;
    groupId: string | null;
    clicks: number;
    referrals: number;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostPartnerDealsResponse = {
  id: string;
  status: "submitted";
};

export type GetPartnerDealsResponse = {
  object: "list";
  data: Array<{
    id: string;
    orgId: string;
    company: string;
    /** Integer minor units (cents). */
    valueMinor: number;
    currency: string;
    status: string;
    protectionExpiresAt: string | null;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetDealsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    partnerId: string;
    partnerEmail: string;
    company: string;
    contactEmail: string;
    /** Integer minor units (cents). */
    valueMinor: number;
    currency: string;
    status: string;
    protectionExpiresAt: string | null;
    referralId: string | null;
    notes: string;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PostDealsIdApproveResponse = {
  id: string;
  status: "approved";
  protectionExpiresAt: string;
};

export type PostDealsIdRejectResponse = {
  id: string;
  status: "rejected";
};

export type PostDealsIdWonResponse = {
  id: string;
  status: "won";
  referralId: string;
};

export type PostProgramsIdApplyLevelingResponse = {
  evaluated: number;
  promoted: number;
};

export type PostPayoutRunsRunScheduledResponse = Array<{
  orgId: string;
  runId: string;
  payouts: number;
  sent: number;
  failed: number;
}>;

export type PutPartnerOrgsOrgIdPostbackResponse = {
  url: string;
  secret: string;
  macros: Array<string>;
};

export type GetPartnerPostbackLogsResponse = {
  object: "list";
  data: Array<{
    topic: string;
    url: string;
    statusCode: number | null;
    ts: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerRecruitResponse = {
  code: string;
  url: string;
};

export type GetPartnerAchievementsResponse = {
  object: "list";
  data: Array<{
    id: string;
    title: string;
    unlocked: boolean;
    progress: number;
    target: number;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPartnerTermsResponse = {
  object: "list";
  data: Array<{
    versionId: string;
    programId: string;
    programName: string;
    version: number;
    termsMd: string;
    accepted: boolean;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetProgramsIdTermsAcceptancesResponse = {
  object: "list";
  data: Array<{
    version: number;
    partnerEmail: string;
    acceptedAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetSetupStatusResponse = {
  checks: Record<string, boolean>;
  hints: Array<string>;
  /** Stable keys for each hint, in the same order, for localized clients. */
  hintKeys: Array<string>;
  progress: string;
};

export type PostAnomaliesScanResponse = Array<{
  orgId: string;
  metric: "clicks" | "referrals" | "refunds";
  kind: "spike" | "drop";
  last24h: number;
  daily7dAvg: number;
}>;

export type PostPrivacyForgetResponse = {
  ok: true;
  /** Erasure by customerRef. */
  pseudonym?: string;
  /** True when this customerRef was erased by an earlier request: a retry succeeds. */
  alreadyErased?: boolean;
  partners?: Array<{
    partnerId: string;
    alreadyForgotten: boolean;
  }>;
  customers?: Array<{
    customerRef: string;
    pseudonym: string;
  }>;
};

export type PostPrivacyLookupResponse = {
  found: boolean;
  customerRefs: Array<string>;
  partnerId: string | null;
};

export type PostPrivacyRequestsResponse = {
  id: string;
  status: "completed" | "failed";
};

export type GetPrivacyRequestsResponse = {
  object: "list";
  data: Array<PrivacyRequest>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPrivacyRequestsIdResultResponse = {
  found: boolean;
  customers: Array<CustomerExport | {
    customerRef: string;
    pseudonym: string;
  }>;
  partner?: PartnerExport | null;
  partners?: Array<{
    partnerId: string;
    alreadyForgotten: boolean;
  }>;
};

export type DeleteProgramsIdResponse = {
  /** The completed erasure request (`GET /v1/privacy/requests/{id}`). */
  receiptId: string;
  programId: string;
  status: "archived";
  erase: Array<"partners" | "referrals">;
  counts: {
    /** Partners only in this program: identity, payout details and codes erased, the row kept for the ledger. */
    partnersErased: number;
    /** Partners also in another program: removed from this one (enrollment, links, coupons); their row and other programs' data stay. */
    partnersRemoved: number;
    /** Referred customers pseudonymised in this program. */
    customersErased: number;
  };
};

export type PostEmailSettingsVerifyDomainResponse = EmailSettings & ({
  domain: string;
  /** Why the status is not verified: the provider's own error (for example a missing scope), or what is missing on its side. Null when verified. */
  domainDetail: string | null;
});

export type PostProgramsIdEmailSettingsVerifyDomainResponse = ProgramEmailSettings & ({
  domain: string;
  /** Why the status is not verified: the provider's own error (for example a missing scope), or what is missing on its side. Null when verified. */
  domainDetail: string | null;
});

export type PostProgramsIdEmailSettingsTestResponse = {
  sent: true;
  id: string;
  provider: string;
  captured?: boolean;
};

export type GetEmailTemplatesResponse = {
  object: "list";
  data: Array<EmailTemplateEvent>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutEmailTemplatesEventLocaleResponse = {
  event: string;
  locale: string;
  subject: string;
  text: string;
  html: string | null;
  updatedAt: string;
};

export type DeleteEmailTemplatesEventLocaleResponse = {
  ok: true;
  reset: boolean;
};

export type PostEmailTestResponse = {
  sent: true;
  id: string;
  provider: string;
};

export type PutMeLocaleResponse = {
  locale: string;
};

export type PutMeRoiDigestResponse = {
  enabled: boolean;
};

export type PutPartnerLocaleResponse = {
  locale: string;
};

export type GetIntegrationsResponse = {
  zapier: {
    hooks: number;
    events: Array<string>;
  };
  hubspot: IntegrationConnection | null;
  segment: IntegrationConnection | null;
  lucida: IntegrationConnection | null;
};

export type PostIntegrationsHubspotTestResponse = {
  ok: boolean;
  portalId: number | null;
  createdProperties: Array<string>;
  error: string | null;
};

export type PostIntegrationsSegmentTestResponse = {
  ok: boolean;
  error: string | null;
};

export type PostIntegrationsLucidaTestResponse = {
  ok: boolean;
  error: string | null;
};

export type GetIntegrationsDeliveriesResponse = {
  object: "list";
  data: Array<IntegrationDelivery>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetZapierEventsResponse = Array<{
  key: string;
}>;

export type GetZapierHooksResponse = {
  object: "list";
  data: Array<ZapierHook>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetZapierTriggersEventResponse = Array<{
  id: string;
  event: string;
  createdAt: string;
  [key: string]: unknown;
}>;

export type PostZapierConversionsResponse = {
  connectionId: string;
  [key: string]: unknown;
};

export type PostPartnerSecurityTotpSetupResponse = {
  secret: string;
  otpauthUrl: string;
};

export type PostPartnerSecurityTotpEnableResponse = {
  enabled: true;
};

export type PostPartnerSecurityTotpDisableResponse = {
  enabled: false;
};

export type GetPartnerSecurityResponse = {
  totpEnabled: boolean;
};

export type GetAuthConnectionsProvidersResponse = {
  data: Array<IdentityProvider>;
};

export type GetAuthConnectionsResponse = {
  object: "list";
  data: Array<AuthConnection>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type PutAuthConnectionsIdSecretResponse = {
  id: string;
  provider: string;
  ok: true;
};

export type PostAuthConnectionsIdRotateSecretResponse = {
  id: string;
  provider: string;
  /** The new secret, shown once. The previous one keeps working until previousSecretExpiresAt. */
  secret: string;
  previousSecretExpiresAt: string;
};

export type PatchAuthConnectionsIdResponse = {
  id: string;
  provider: string;
  name: string;
  status: "active" | "paused";
  autoEnrollUsers?: boolean;
  destinationUrl?: string | null;
  resolveBillingCustomers?: boolean;
  signatureVersion?: "v1+v2" | "v2";
  requiresV2?: boolean;
  /** With `destinationUrl`: how many of the program's links followed it from the old one. */
  repointedLinks?: number;
  tokenVerification?: TokenVerification;
  /** Browser origins allowed to call POST /v1/widget/session. */
  allowedOrigins?: Array<string>;
};

export type PostAuthConnectionsIdRevokePreviousSecretResponse = {
  ok: true;
  revoked: boolean;
};

export type PostAuthConnectionsIdSignupsResponse = {
  /** Present on a test signup ("test": true or atlas-test: 1): answered as a real call, nothing stored. */
  test?: true;
  referral: ({
    id: string;
    partnerId: string;
    partnerExternalRef: string | null;
    matchedVia: string;
    status: string;
    /** Test signups only: true when this referral already existed; false when it exists only in this answer. */
    persisted?: boolean;
  }) | null;
  reasoning?: {
    /** English, for people; wording may change. */
    notes: Array<string>;
    /** One stable code per distinct reason behind notes, in order. */
    codes: Array<SignupReasonCode>;
  };
  partner?: {
    id: string;
    code: string;
    /** The partner's absolute tracked link (/go/{trackingToken}/{code}), on the org's verified link domain when it has one; null when they have only a coupon. */
    link: string | null;
    /** Test signups only: true when this partner already existed; false when it exists only in this answer. */
    persisted?: boolean;
  };
};

export type PostAuthConnectionsIdPartnersResponse = {
  partner: {
    id: string;
    code: string;
    /** Their tracked link, when the connection has a destination. */
    link: string | null;
  };
};

export type PostAuthConnectionsIdEraseResponse = {
  ok: true;
  /** False when nothing was filed under the customer (a retry settles cleanly). */
  erased: boolean;
  customer: {
    customerRef: string;
    pseudonym: string;
  } | null;
  partner: {
    partnerId: string;
    alreadyForgotten: boolean;
  } | null;
};

export type GetAuthConnectionsIdExportResponse = {
  customer: CustomerExport;
  partner: PartnerExport | null;
};

export type PostAuthConnectionsIdPingResponse = {
  ok: true;
  connectionId: string;
  programId: string;
  orgName: string;
  autoEnrollUsers: boolean;
  serverTime: string;
  /** What the connection takes beyond sign-ups: `partners` is user-chosen referral codes through `/partners`; `origins` is setting its own `allowedOrigins` through `PUT …/origins`; `accounts` is organization owners through `/accounts`. */
  capabilities: {
    partners: boolean;
    origins: boolean;
    accounts: boolean;
  };
};

export type PutAuthConnectionsIdOriginsResponse = {
  id: string;
  allowedOrigins: Array<string>;
};

export type PatchAuthConnectionsIdOriginsResponse = {
  id: string;
  allowedOrigins: Array<string>;
};

export type PostAuthConnectionsIdAliasesResponse = {
  ok: true;
  customerRef: string;
  referralIds: Array<string>;
  partnerId: string | null;
  alreadyAliased: boolean;
  reprocessedPayments: number;
};

export type PostAuthConnectionsIdUsersResponse = {
  ok: true;
  deleted?: true;
  erased?: boolean;
  customer?: {
    customerRef: string;
    pseudonym: string;
  } | null;
  partner: ({
    partnerId: string;
    alreadyForgotten: boolean;
  } | {
    id: string;
    status: string;
  }) | null;
  updated?: Array<string>;
  notes?: Array<string>;
};

export type GetAuthConnectionsIdUsersCustomerRefReferralResponse = {
  partnerId: string;
  code: string | null;
  linkUrl: string | null;
  enrolledAt: string;
};

export type PostAuthConnectionsIdAccountsResponse = {
  ok: true;
  accountRef: string;
  /** Null after a deletion (or a rename of an account with no owner). */
  ownerCustomerRef: string | null;
  previousOwnerCustomerRef: string | null;
  changed: boolean;
  relinked: number;
  reprocessedPayments: number;
  /** The previous id, on a rename. */
  renamedFrom: string | null;
  deleted: boolean;
};

export type PostAuthConnectionsIdSignalsResponse = {
  ok: true;
  signal: "email_verified" | "banned" | "unbanned" | "fraud_confirmed" | "self_referral";
  referrals: Array<{
    id: string;
    status: string;
  }>;
  reversed: Array<{
    lineId: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    currency: string;
  }>;
  partner: {
    id: string;
    status: string;
  } | null;
  notes?: Array<string>;
};

export type PostAuthConnectionsInstallResponse = {
  /** Send the browser here: back to the platform with a code, or error=access_denied. */
  redirectTo: string;
};

export type PostOauthTokenResponse = {
  token_type: "connection_secret";
  connectionId: string;
  provider: string;
  instanceId: string;
  programId: string;
  /** The connection signing secret. Returned only here. */
  secret: string;
  reinstalled: boolean;
  signupsUrl: string;
  partnersUrl: string;
  eraseUrl: string;
  exportUrl: string;
  /** A one-hour `rat_…` token for this org, scoped `connections:write webhooks:write`: require v2 signatures and register the sync webhook. */
  access_token: string;
  expires_in: number;
  scope: string;
} | {
  /** A one-hour `rat_…` bearer token (client_credentials or token exchange, REF-S28). */
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  scope: string;
  issued_token_type?: string;
  resource?: string;
};

export type GetProductLinksResponse = {
  object: "list";
  data: Array<DeleteProductLinksIdResponse>;
  next_cursor: string | null;
};

export type PostProductLinksResponse = {
  object: "partner_link";
  id: string;
  client_id: string;
  partner: string;
  name: string | null;
  scopes: Array<string>;
  client_secret_prefix: string;
  token_endpoint: string;
  auth_methods: Array<string>;
  status: "active" | "expired" | "revoked";
  expires_at: number;
  revoked_at: number | null;
  last_used_at: number | null;
  created_at: number;
  /** Shown once. */
  client_secret: string;
};

export type DeleteProductLinksIdResponse = {
  object: "partner_link";
  id: string;
  client_id: string;
  partner: string;
  name: string | null;
  scopes: Array<string>;
  client_secret_prefix: string;
  token_endpoint: string;
  auth_methods: Array<string>;
  status: "active" | "expired" | "revoked";
  expires_at: number;
  revoked_at: number | null;
  last_used_at: number | null;
  created_at: number;
};

export type GetOrgSsoResponse = {
  configured: boolean;
  /** The deployment's SSO provider; null when SSO isn't configured. */
  provider: {
    name: string;
    label: string;
  } | null;
  /** The provider's role keys → Referalli roles, before the org's own mapping. */
  defaultRoleMapping: Record<string, string>;
  linked: boolean;
  /** The org's directory tenant at the provider. */
  tenantId: string | null;
  /** Deprecated: tenantId, when the provider is Atlas. */
  atlasOrgId: string | null;
  connections: Array<{
    id: string;
    type: string;
    status: string;
    allowedDomains: Array<string>;
  }>;
  domains: Array<string>;
  requireSso: boolean;
  roleMapping: Record<string, string>;
  tickets: Array<{
    id: string;
    status: string;
    expiresAt: string;
    createdAt: string;
  }>;
  /** Why the provider couldn't be read just now, if it couldn't. */
  providerError: string | null;
  /** Deprecated: providerError. */
  atlasError: string | null;
};

export type PostOrgSsoLinkResponse = {
  linked: true;
  provider: string;
  tenantId: string;
  atlasOrgId: string | null;
};

export type PostOrgSsoTicketsResponse = {
  id: string;
  /** The SSO provider's hosted setup page for the IT admin. Shown once; not stored. */
  url: string;
  expiresAt: string;
};

export type PostOrgSsoTicketsIdRevokeResponse = {
  id: string;
  status: "revoked";
};

export type GetOrgSsoConnectionsIdSamlMetadataResponse = {
  spEntityId: string;
  acsUrl: string;
  metadataXml: string;
};

export type PatchOrgSsoResponse = {
  requireSso: boolean;
  roleMapping: Record<string, string>;
};

export type PutOrgSsoDirectResponse = {
  adapter: "oidc" | "workos";
  /** The stored settings; the secret is sealed and never returned. */
  config: Record<string, unknown>;
  hasSecret: true;
  /** Where members start sign-in (GET /v1/auth/sso/start?org=…). */
  signInUrl: string;
  /** The redirect URI to register at the IdP. */
  redirectUri: string;
};

export type DeleteOrgSsoDirectResponse = {
  removed: true;
};

export type PostPartnerAuthWalletNonceResponse = {
  nonce: string;
  message: string;
};

export type PostPartnerAuthWalletVerifyResponse = {
  accountId: string;
  wallet: string;
};

export type PostOnchainConnectionsResponse = {
  id: string;
  secret: string;
  webhookUrl: string;
};

export type GetOnchainConnectionsResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    name: string;
    status: string;
    createdAt: string;
  }>;
  /** Whether another page follows; pass next_cursor as starting_after to get it. */
  has_more: boolean;
  next_cursor: string | null;
};

export type GetPublicProgramsHandleResponse = {
  handle: string;
  /** True when the program is paused or archived: the page says it is not accepting applications, and joining is refused. */
  closed: boolean;
  programId: string;
  programName: string;
  /** The program's brand name when it has one, else the org name. */
  merchant: string;
  /** The program's own brand name; null when it uses the org's. */
  brandName?: string | null;
  trackingToken: string;
  cookieWindowDays: number;
  termsMd: string;
  pitch: string;
  autoApprove: boolean;
  commission: GetOpenapiJsonResponse | null;
  /** The program's terms (as `GET /v1/programs/{id}/terms`, with `?locale=`/`Accept-Language`); null when it has no rule yet. */
  terms: ProgramTerms | null;
  branding: {
    logoUrl: string | null;
    theme: GetOpenapiJsonResponse | null;
  };
  termsUrl?: string | null;
  faqUrl?: string | null;
  supportUrl?: string | null;
  /** The hosted terms page, generated from the live commission rule. */
  hostedTermsUrl?: string;
  /** The join page's canonical URL: on the org's portal domain when it has one. */
  canonicalUrl?: string;
  noindex?: boolean;
};

export type PostPublicProgramsHandleJoinResponse = {
  accountId: string;
  status: "approved" | "applied";
  link: string | null;
  linkUrl: string | null;
  code: string | null;
  portalUrl: string;
};

export type GetIntegrationHealthResponse = {
  ok: boolean;
  checks: Array<HealthCheck>;
  generatedAt: string;
  /** Present for a program-scoped key: its programs, and the org-wide checks left out. */
  scope?: {
    programIds: Array<string>;
    skipped: Array<string>;
  };
};

export type GetPlansResponse = {
  plans: Array<{
    key: string;
    label: string;
    /** Integer minor units (cents). */
    priceMinor: number;
    currency: "usd";
    interval: "month";
    /** null: unlimited. */
    maxPrograms: number | null;
    /** null: unlimited. */
    maxPartners: number | null;
    marketplace: boolean;
    discovery: boolean;
    linkDomain: boolean;
    portalDomain: boolean;
    apiPerSec: number;
    apiBurst: number;
  }>;
};

export type GetEventsResponse = {
  events: Array<{
    id: string;
    topic: string;
    orgId: string;
    livemode: boolean;
    createdAt: string;
    /** The topic's payload (see the webhooks section). */
    data: GetOpenapiJsonResponse;
  }>;
  hasMore: boolean;
  /** Pass as `after` for the next page; null on the last. */
  nextCursor: string | null;
};

export type GetSupportContextResponse = {
  partner: ({
    id: string;
    name: string;
    status: string;
    tier: string | null;
    programs: Array<string>;
    referralLink: string | null;
    /** Integer minor units (cents). */
    pendingMinor: number;
    /** Integer minor units (cents). */
    approvedMinor: number;
    /** Integer minor units (cents). */
    paidMinor: number;
    currency: string;
    nextPayoutAt: string | null;
    flags: Array<string>;
  }) | null;
  customer: ({
    referredBy: {
      partnerId: string;
      name: string;
    } | null;
    attributedAt: string | null;
    rewardState: {
      kind: string;
      status: string;
      /** Integer minor units (cents). */
      amountMinor: number;
      currency: string;
      /** Integer minor units (cents). */
      remainingMinor: number;
    } | null;
    /** Integer minor units (cents). */
    commissionsMinor: number;
    currency: string | null;
  }) | null;
  links: {
    dashboard: string;
    partner: string | null;
    referral: string | null;
  };
};

export type GetSupportAppsResponse = Array<{
  id: string;
  name: string;
  status: "ga" | "beta";
  docsUrl: string;
  vendorDocsUrl: string;
  secretSource: "vendor" | "minted" | "public_key";
  install: {
    kind?: "api" | "manifest" | "oauth";
    steps: Array<string>;
    manifestPath?: string;
  };
  cardUrl: string;
  enabled: boolean;
  configured: boolean;
  config: {
    subdomain: unknown;
    cardKey: unknown;
    hasPublicKey: boolean;
  } | null;
  lastOkAt: string | null;
  lastError: string | null;
}>;

export type PutSupportAppsAdapterResponse = {
  adapter: string;
  enabled: boolean;
  cardUrl: string;
  secret?: string;
};

export type DeleteSupportAppsAdapterResponse = {
  ok: true;
};

export type PostSupportAppsAdapterTestResponse = {
  found: boolean;
  context: GetSupportContextResponse | null;
  rendered: unknown;
};

export type GetSupportPlatformChatlyAnswersResponse = Record<string, unknown>;

export type GetPrivacyExecutorsResponse = Array<{
  id: string;
  name: string;
  status: "ga" | "beta";
  docsUrl: string;
  vendorDocsUrl: string;
  keyKind: "bearer" | "hmac" | "standard-webhooks" | "vendor-jwt";
  install: {
    kind?: "api" | "manifest" | "oauth";
    steps: Array<string>;
    manifestPath?: string;
  };
  url: string;
  enabled: boolean;
  hasKey: boolean;
  hasVendorSecret: boolean;
  /** The programs the tool is limited to; null = the whole org (unless `programsCreatedByKeyId`). */
  programIds: Array<string> | null;
  /** The tool also reaches every program this API key created, including later ones (RF-B2). */
  programsCreatedByKeyId: string | null;
  config: ({
    hasPublicKey: boolean;
    algorithm: string | null;
    sombraUrl: string | null;
  }) | null;
  health: {
    ok: boolean;
    detail: string;
    fix: string | null;
  };
  lastOkAt: string | null;
  lastError: string | null;
}>;

export type PostPrivacyExecutorKeysResponse = {
  adapter: string;
  url: string;
  enabled: boolean;
  programIds: Array<string> | null;
  programsCreatedByKeyId: string | null;
  key?: string;
};

export type DeletePrivacyExecutorsAdapterResponse = {
  ok: true;
};

export type PostPrivacyExecutorsAdapterCheckResponse = {
  adapter: string;
  ok: boolean;
  detail: string;
  fix: string | null;
};

export type GetPrivacyExecutorRequestsResponse = Array<{
  id: string;
  adapter: string;
  vendorRequestId: string | null;
  op: string;
  status: string;
  createdAt: string;
  completedAt: string | null;
}>;

export type PostAccountCloseResponse = {
  closed: true;
};

export type GetClicksConsentCoverageResponse = {
  days: number;
  since: string;
  /** Attributed (non-void) sign-ups in the window. */
  attributed: number;
  /** Of those, how many have consent evidence on their click or association. */
  withEvidence: number;
  /** withEvidence / attributed, 4 decimals; null with no sign-ups. */
  share: number | null;
};

export type GetClicksIdResponse = {
  id: string;
  programId: string;
  partnerId: string;
  linkId: string | null;
  ts: string;
  source: "redirect" | "snippet" | "api";
  eligible: boolean;
  fraudScore: number;
  anonId: string | null;
  /** The visitor's consent when the click was stored (a redirect click: from the first consented visit). */
  consent: ({
    provider: string;
    state: "granted" | "denied" | "unknown";
    at?: string;
    stamp?: string;
    tcString?: string;
    gppString?: string;
    purposes?: Array<string>;
  }) | null;
};

export type GetOrgTrackingConsentResponse = {
  /** `auto`, `none`, `pending` or a consent adapter id. */
  mode: string;
  noCmp?: "persist" | "memory";
  category?: string;
  tcfVendorId?: number;
  gcmSignal?: "ad_storage" | "analytics_storage";
  /** False for an org that never chose (its tag behaves as before: `none`). */
  configured: boolean;
  adapters: Array<{
    id: string;
    name: string;
    defaultCategory: string | null;
    status: "ga" | "beta";
    docsUrl: string;
  }>;
  /** Programs with their own `trackingConsent` mode; every other program uses the org's. */
  programOverrides: Array<{
    programId: string;
    programName: string;
    mode: string;
  }>;
};

export type PutOrgTrackingConsentResponse = {
  /** `auto`, `none`, `pending` or a consent adapter id. */
  mode: string;
  noCmp?: "persist" | "memory";
  category?: string;
  tcfVendorId?: number;
  gcmSignal?: "ad_storage" | "analytics_storage";
  /** False for an org that never chose (its tag behaves as before: `none`). */
  configured: boolean;
  adapters: Array<{
    id: string;
    name: string;
    defaultCategory: string | null;
    status: "ga" | "beta";
    docsUrl: string;
  }>;
};

export type GetOrgConsentPartnersCookiemunchResponse = {
  provider: "cookiemunch";
  /** Your org id: the externalId of the `referalli` partner link in Cookie Munch. */
  externalId: string;
  receiverUrl: string;
  sites: Array<string>;
  stampCheck: {
    /** `live`: stamps are checked with Cookie Munch; `not_configured`: no partner token, stamps are kept as received. */
    status: "live" | "not_configured";
    detail: string;
  };
  /** Per registered site: whether its owner granted Referalli that site in Cookie Munch (GET /v1/partner/links). */
  grants: Array<{
    cbid: string;
    state: "granted" | "waiting_on_partner" | "revoked" | "expired" | "none" | "unknown";
    linkId: string | null;
    label: string | null;
  }>;
  grantCheck: {
    status: "live" | "not_configured" | "error";
    detail: string | null;
  };
  /** The programs each site was registered for; null: the whole org. */
  sitePrograms: Array<{
    cbid: string;
    programIds: Array<string> | null;
  }>;
  /** Each registered site in the three setup steps (the same document POST …/link answers), with what is left to do. */
  handshakes: Array<{
    cbid: string;
    /** The documented steps in order, and where each stands. */
    steps: Array<{
      id: "register_site" | "partner_link" | "executor_key";
      status: "done" | "action_required" | "unknown" | "waiting_on_cookiemunch";
      /** partner_link: the site's grant as Cookie Munch reports it. */
      state: ("granted" | "waiting_on_partner" | "revoked" | "expired" | "none" | "unknown") | null;
      linkId: string | null;
    }>;
    /** The executor slot holding the key Cookie Munch minted for these programs; null until it has. */
    executorKeyId: string | null;
    /** What is left for the merchant (in Cookie Munch) or for Cookie Munch, and why Referalli can't do it server-side: the partner link is the site owner's grant, made with the merchant's own Cookie Munch credentials, and the executor key is fetched by Cookie Munch in a signed call. Empty when everything is done. */
    nextSteps: Array<string>;
  }>;
};

export type PostOrgConsentPartnersCookiemunchLinkResponse = {
  provider: "cookiemunch";
  cbid: string;
  programIds: Array<string> | null;
  externalId: string;
  receiverUrl: string;
  /** The documented steps in order, and where each stands. */
  steps: Array<{
    id: "register_site" | "partner_link" | "executor_key";
    status: "done" | "action_required" | "unknown" | "waiting_on_cookiemunch";
    /** partner_link: the site's grant as Cookie Munch reports it. */
    state: ("granted" | "waiting_on_partner" | "revoked" | "expired" | "none" | "unknown") | null;
    linkId: string | null;
  }>;
  /** The executor slot holding the key Cookie Munch minted for these programs; null until it has. */
  executorKeyId: string | null;
  /** What is left for the merchant (in Cookie Munch) or for Cookie Munch, and why Referalli can't do it server-side: the partner link is the site owner's grant, made with the merchant's own Cookie Munch credentials, and the executor key is fetched by Cookie Munch in a signed call. Empty when everything is done. */
  nextSteps: Array<string>;
};

export type PostOrgConsentPartnersCookiemunchLookupTestResponse = {
  /** The key Cookie Munch holds for this site, never in full; null until it has minted one. */
  executor: ({
    id: string;
    keyHint: string;
    programIds: Array<string> | null;
    mintedAt: string;
    lastError: string | null;
  }) | null;
  request: {
    path: string;
    headers: Record<string, string>;
    body: Record<string, unknown>;
  };
  /** Referalli's answer to that lookup, as Cookie Munch would get it. */
  answer: {
    status: number;
    body: unknown;
  } | null;
  detail: string | null;
};

export type PatchOrgConsentPartnersCookiemunchSitesCbidResponse = {
  cbid: string;
  /** null: the whole org. */
  programIds: Array<string> | null;
};

export type PutOrgConsentPartnersCookiemunchResponse = {
  provider: "cookiemunch";
  /** Your org id: the externalId of the `referalli` partner link in Cookie Munch. */
  externalId: string;
  receiverUrl: string;
  sites: Array<string>;
  stampCheck: {
    /** `live`: stamps are checked with Cookie Munch; `not_configured`: no partner token, stamps are kept as received. */
    status: "live" | "not_configured";
    detail: string;
  };
  /** Per registered site: whether its owner granted Referalli that site in Cookie Munch (GET /v1/partner/links). */
  grants: Array<{
    cbid: string;
    state: "granted" | "waiting_on_partner" | "revoked" | "expired" | "none" | "unknown";
    linkId: string | null;
    label: string | null;
  }>;
  grantCheck: {
    status: "live" | "not_configured" | "error";
    detail: string | null;
  };
};

export type GetOrgConsentPartnersCookiemunchEventsResponse = {
  data: Array<{
    id: string;
    /** Cookie Munch's event id (`evt_…`). */
    eventId: string;
    type: "consent.recorded" | "consent.withdrawn";
    cbid: string;
    /** The visitor's consent-receipt id. */
    stamp: string | null;
    choices: Record<string, boolean>;
    withdrawn: Array<string>;
    region: string | null;
    /** The Cookie Munch key that signed the delivery. */
    keyId: string;
    occurredAt: string;
    receivedAt: string;
  }>;
  stampCheck: {
    /** `live`: stamps are checked with Cookie Munch; `not_configured`: no partner token, stamps are kept as received. */
    status: "live" | "not_configured";
    detail: string;
  };
  /** With `stamp`: what Cookie Munch said about it, newest first. */
  checks?: Array<{
    cbid: string;
    /** `consented` only when Cookie Munch found the stamp with `referrals` on. */
    verdict: "consented" | "not_consented" | "withdrawn" | "not_found" | "no_grant" | "error";
    categories: Record<string, boolean>;
    withdrawn: Array<string>;
    withdrawnAt: string | null;
    decidedAt: string | null;
    detail: string | null;
    checkedAt: string;
    stamp: string;
    credited: boolean;
    clickId: string | null;
    eventId: string | null;
  }>;
};

export type PostOrgConsentPartnersCookiemunchStampsCheckResponse = {
  stamp: string;
  credited: boolean;
  cbid: string;
  /** `consented` only when Cookie Munch found the stamp with `referrals` on. */
  verdict: "consented" | "not_consented" | "withdrawn" | "not_found" | "no_grant" | "error";
  categories: Record<string, boolean>;
  withdrawn: Array<string>;
  withdrawnAt: string | null;
  decidedAt: string | null;
  detail: string | null;
  checkedAt: string;
};

export type PostOrgsOrgIdPrivacyExecutorKeyResponse = {
  /** The cm-standard-v2 bearer key for `executorUrl`. Shown once. */
  secret: string;
  executorUrl: string;
  contract: "cm-standard-v2";
  orgId: string;
  linkId: string;
  cbid: string;
  /** An earlier key existed and stopped working. */
  rotated: boolean;
  /** The programs the key is limited to. */
  programIds?: Array<string>;
  /** The key reaches every program this API key created, including later ones. */
  programsCreatedByKeyId?: string;
};

export type GetOrgHostedPagesResponse = {
  consent: {
    adapter: string;
    config: Record<string, unknown>;
  };
  chat: {
    adapter: string;
    config: Record<string, unknown>;
  } | null;
  customOrigins: Record<string, Array<string>>;
  status: "unchecked" | "ok" | "error";
  lastOkAt: string | null;
  lastError: string | null;
  served: {
    consent: {
      mode: "cookiemunch" | "cmp" | "builtin" | "none";
      provider: string;
      tags: Array<{
        tag: "script";
        attrs: Record<string, string | true>;
        inline?: string;
      }>;
      settingsLink: {
        call?: string;
        attrs?: Record<string, string>;
      } | null;
      builtin?: {
        policyUrl: string;
        text?: Record<string, string>;
      };
    };
    chat: ({
      provider: string;
      tags: Array<{
        tag: "script";
        attrs: Record<string, string | true>;
        inline?: string;
      }>;
    }) | null;
    /** The Content-Security-Policy for this host's pages, built from the enabled adapters. */
    csp: string;
  };
  adapters: {
    consent: Array<{
      id: string;
      name: string;
      status: "ga" | "beta";
      docsUrl: string;
      vendorDocsUrl: string;
    }>;
    chat: Array<{
      id: string;
      name: string;
      status: "ga" | "beta";
      docsUrl: string;
      vendorDocsUrl: string;
    }>;
  };
};

export type PostOrgHostedPagesCheckResponse = {
  ok: boolean;
  checks: Array<{
    id: string;
    ok: boolean;
    detail: string;
    fix?: string;
  }>;
};

export type GetHostsCurrentChatIdentityResponse = {
  /** The merchant's chat adapter on this portal domain, or null. */
  provider: string | null;
  /** Head tags that identify the signed-in partner to that chat (empty when there is nothing to identify). */
  tags: Array<{
    tag: "script";
    attrs: Record<string, string | true>;
    inline?: string;
  }>;
};

export type GetPortalThemeResponse = {
  /** What partners see now. */
  published: {
    primaryColor?: string;
    primaryColorDark?: string;
    accentColor?: string;
    palette?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    paletteDark?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    colorScheme?: "system" | "light" | "dark";
    colorSchemeStrict?: boolean;
    contentWidth?: "standard" | "wide" | "full";
    density?: "compact" | "cozy" | "comfortable";
    font?: "sans" | "serif" | "mono" | "system";
    customFontUrl?: string | "";
    customFontFamily?: string;
    headingFontFamily?: string;
    bodyFontFamily?: string;
    moneyFontFamily?: string;
    monoFontFamily?: string;
    fonts?: {
      faces?: Array<{
        family: string;
        src: string;
        format?: "woff2" | "woff" | "truetype" | "opentype";
        weight?: number | string;
        style?: "normal" | "italic" | "oblique";
        display?: "auto" | "block" | "swap" | "fallback" | "optional";
      }>;
    };
    typography?: {
      baseSize?: number;
      headingScale?: number;
      headingWeight?: number;
      bodyWeight?: number;
      headingTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
      headingTracking?: number;
      bodyLeading?: number;
      numerals?: "proportional" | "tabular";
    };
    brandName?: string | false;
    logoUrl?: string;
    logoUrlLight?: string;
    logoUrlDark?: string;
    logoMark?: string;
    logoIncludesName?: boolean;
    logoDarkMode?: "none" | "invert" | "plate";
    logoHeight?: number;
    faviconUrl?: string;
    pageTitle?: string;
    components?: {
      radius?: number;
      radiusSmall?: number;
      shadow?: "none" | "soft" | "medium" | "strong";
      cards?: {
        border?: boolean;
        elevation?: "flat" | "raised";
      };
      buttons?: {
        radius?: number;
        case?: "none" | "uppercase";
        weight?: number;
        style?: "solid" | "outline" | "soft";
      };
      inputs?: {
        radius?: number;
        style?: "outline" | "filled" | "underline";
      };
      focusRing?: {
        color?: string;
        width?: number;
      };
      links?: {
        underline?: "always" | "hover" | "none";
        color?: string;
        colorDark?: string;
      };
    };
    announcement?: {
      text: string;
      level?: "info" | "success" | "warning" | "danger";
      link?: {
        label: string;
        href: string;
        newTab?: boolean;
        translations?: Record<string, string>;
      };
      dismissible?: boolean;
      background?: string;
      ink?: string;
      startsAt?: string;
      endsAt?: string;
    };
    chrome?: {
      header?: {
        links?: Array<{
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        }>;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
        sticky?: boolean;
        showLocaleSwitcher?: boolean;
        showThemeToggle?: boolean;
        brandAlign?: "start" | "center";
        border?: boolean;
      };
      footer?: {
        columns?: Array<{
          heading: string;
          links: Array<{
            label: string;
            href: string;
            newTab?: boolean;
            translations?: Record<string, string>;
          }>;
        }>;
        text?: string;
        social?: Array<{
          platform: "x" | "linkedin" | "instagram" | "facebook" | "youtube" | "tiktok" | "github" | "discord" | "threads" | "bluesky" | "mastodon";
          href: string;
        }>;
        showPoweredBy?: boolean;
      };
    };
    portal?: {
      sections?: Array<{
        id: "welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs";
        enabled?: boolean;
        title?: string;
        description?: string;
      }>;
      welcome?: {
        title: string;
        body?: string;
        image?: string;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
      };
      navigation?: {
        primary?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        hidden?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        labels?: Record<string, string>;
        style?: "topbar" | "sidebar";
      };
      signIn?: {
        title?: string;
        subtitle?: string;
        image?: string;
        layout?: "centered" | "split";
        footnote?: string;
      };
      money?: {
        showCurrencyCode?: boolean;
        compact?: boolean;
      };
    };
    stringOverrides?: Record<string, Record<string, string>>;
    settingsSchema?: Array<{
      key: string;
      type: "bool" | "int" | "string" | "enum" | "color";
      label?: string;
      default?: string | number | boolean;
      options?: Array<string>;
    }>;
    settings?: Record<string, string | number | boolean>;
    customCss?: string;
    cssSnippets?: Array<{
      name: string;
      css: string;
      enabled?: boolean;
    }>;
    mobile?: {
      fontScale?: number;
      density?: "compact" | "cozy";
      logoUrl?: string;
      hideSections?: Array<"welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs">;
      css?: string;
    };
    embed?: {
      enabled?: boolean;
      allowedOrigins?: Array<string>;
      hideChrome?: boolean;
    };
  };
  /** The theme being edited, or null. */
  draft: ({
    primaryColor?: string;
    primaryColorDark?: string;
    accentColor?: string;
    palette?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    paletteDark?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    colorScheme?: "system" | "light" | "dark";
    colorSchemeStrict?: boolean;
    contentWidth?: "standard" | "wide" | "full";
    density?: "compact" | "cozy" | "comfortable";
    font?: "sans" | "serif" | "mono" | "system";
    customFontUrl?: string | "";
    customFontFamily?: string;
    headingFontFamily?: string;
    bodyFontFamily?: string;
    moneyFontFamily?: string;
    monoFontFamily?: string;
    fonts?: {
      faces?: Array<{
        family: string;
        src: string;
        format?: "woff2" | "woff" | "truetype" | "opentype";
        weight?: number | string;
        style?: "normal" | "italic" | "oblique";
        display?: "auto" | "block" | "swap" | "fallback" | "optional";
      }>;
    };
    typography?: {
      baseSize?: number;
      headingScale?: number;
      headingWeight?: number;
      bodyWeight?: number;
      headingTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
      headingTracking?: number;
      bodyLeading?: number;
      numerals?: "proportional" | "tabular";
    };
    brandName?: string | false;
    logoUrl?: string;
    logoUrlLight?: string;
    logoUrlDark?: string;
    logoMark?: string;
    logoIncludesName?: boolean;
    logoDarkMode?: "none" | "invert" | "plate";
    logoHeight?: number;
    faviconUrl?: string;
    pageTitle?: string;
    components?: {
      radius?: number;
      radiusSmall?: number;
      shadow?: "none" | "soft" | "medium" | "strong";
      cards?: {
        border?: boolean;
        elevation?: "flat" | "raised";
      };
      buttons?: {
        radius?: number;
        case?: "none" | "uppercase";
        weight?: number;
        style?: "solid" | "outline" | "soft";
      };
      inputs?: {
        radius?: number;
        style?: "outline" | "filled" | "underline";
      };
      focusRing?: {
        color?: string;
        width?: number;
      };
      links?: {
        underline?: "always" | "hover" | "none";
        color?: string;
        colorDark?: string;
      };
    };
    announcement?: {
      text: string;
      level?: "info" | "success" | "warning" | "danger";
      link?: {
        label: string;
        href: string;
        newTab?: boolean;
        translations?: Record<string, string>;
      };
      dismissible?: boolean;
      background?: string;
      ink?: string;
      startsAt?: string;
      endsAt?: string;
    };
    chrome?: {
      header?: {
        links?: Array<{
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        }>;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
        sticky?: boolean;
        showLocaleSwitcher?: boolean;
        showThemeToggle?: boolean;
        brandAlign?: "start" | "center";
        border?: boolean;
      };
      footer?: {
        columns?: Array<{
          heading: string;
          links: Array<{
            label: string;
            href: string;
            newTab?: boolean;
            translations?: Record<string, string>;
          }>;
        }>;
        text?: string;
        social?: Array<{
          platform: "x" | "linkedin" | "instagram" | "facebook" | "youtube" | "tiktok" | "github" | "discord" | "threads" | "bluesky" | "mastodon";
          href: string;
        }>;
        showPoweredBy?: boolean;
      };
    };
    portal?: {
      sections?: Array<{
        id: "welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs";
        enabled?: boolean;
        title?: string;
        description?: string;
      }>;
      welcome?: {
        title: string;
        body?: string;
        image?: string;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
      };
      navigation?: {
        primary?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        hidden?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        labels?: Record<string, string>;
        style?: "topbar" | "sidebar";
      };
      signIn?: {
        title?: string;
        subtitle?: string;
        image?: string;
        layout?: "centered" | "split";
        footnote?: string;
      };
      money?: {
        showCurrencyCode?: boolean;
        compact?: boolean;
      };
    };
    stringOverrides?: Record<string, Record<string, string>>;
    settingsSchema?: Array<{
      key: string;
      type: "bool" | "int" | "string" | "enum" | "color";
      label?: string;
      default?: string | number | boolean;
      options?: Array<string>;
    }>;
    settings?: Record<string, string | number | boolean>;
    customCss?: string;
    cssSnippets?: Array<{
      name: string;
      css: string;
      enabled?: boolean;
    }>;
    mobile?: {
      fontScale?: number;
      density?: "compact" | "cozy";
      logoUrl?: string;
      hideSections?: Array<"welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs">;
      css?: string;
    };
    embed?: {
      enabled?: boolean;
      allowedOrigins?: Array<string>;
      hideChrome?: boolean;
    };
  }) | null;
  hasDraft: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
  previewExpiresAt: string | null;
};

/** The theme as JSON Schema (draft 2020-12), for editors and validators. */
export type GetPortalThemeSchemaResponse = Record<string, unknown>;

export type GetPortalThemeCompiledResponse = {
  css: string;
  view: Record<string, unknown>;
};

export type GetPortalThemeVersionsResponse = {
  data: Array<{
    id: string;
    publishedBy: string | null;
    note: string | null;
    createdAt: string;
  }>;
};

export type PostPortalThemePreviewResponse = {
  token: string;
  expiresAt: string;
  /** The preview on your verified portal domain, or null without one. */
  url: string | null;
};

export type PostPortalThemeImportBrandResponse = {
  /** What partners see now. */
  published: {
    primaryColor?: string;
    primaryColorDark?: string;
    accentColor?: string;
    palette?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    paletteDark?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    colorScheme?: "system" | "light" | "dark";
    colorSchemeStrict?: boolean;
    contentWidth?: "standard" | "wide" | "full";
    density?: "compact" | "cozy" | "comfortable";
    font?: "sans" | "serif" | "mono" | "system";
    customFontUrl?: string | "";
    customFontFamily?: string;
    headingFontFamily?: string;
    bodyFontFamily?: string;
    moneyFontFamily?: string;
    monoFontFamily?: string;
    fonts?: {
      faces?: Array<{
        family: string;
        src: string;
        format?: "woff2" | "woff" | "truetype" | "opentype";
        weight?: number | string;
        style?: "normal" | "italic" | "oblique";
        display?: "auto" | "block" | "swap" | "fallback" | "optional";
      }>;
    };
    typography?: {
      baseSize?: number;
      headingScale?: number;
      headingWeight?: number;
      bodyWeight?: number;
      headingTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
      headingTracking?: number;
      bodyLeading?: number;
      numerals?: "proportional" | "tabular";
    };
    brandName?: string | false;
    logoUrl?: string;
    logoUrlLight?: string;
    logoUrlDark?: string;
    logoMark?: string;
    logoIncludesName?: boolean;
    logoDarkMode?: "none" | "invert" | "plate";
    logoHeight?: number;
    faviconUrl?: string;
    pageTitle?: string;
    components?: {
      radius?: number;
      radiusSmall?: number;
      shadow?: "none" | "soft" | "medium" | "strong";
      cards?: {
        border?: boolean;
        elevation?: "flat" | "raised";
      };
      buttons?: {
        radius?: number;
        case?: "none" | "uppercase";
        weight?: number;
        style?: "solid" | "outline" | "soft";
      };
      inputs?: {
        radius?: number;
        style?: "outline" | "filled" | "underline";
      };
      focusRing?: {
        color?: string;
        width?: number;
      };
      links?: {
        underline?: "always" | "hover" | "none";
        color?: string;
        colorDark?: string;
      };
    };
    announcement?: {
      text: string;
      level?: "info" | "success" | "warning" | "danger";
      link?: {
        label: string;
        href: string;
        newTab?: boolean;
        translations?: Record<string, string>;
      };
      dismissible?: boolean;
      background?: string;
      ink?: string;
      startsAt?: string;
      endsAt?: string;
    };
    chrome?: {
      header?: {
        links?: Array<{
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        }>;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
        sticky?: boolean;
        showLocaleSwitcher?: boolean;
        showThemeToggle?: boolean;
        brandAlign?: "start" | "center";
        border?: boolean;
      };
      footer?: {
        columns?: Array<{
          heading: string;
          links: Array<{
            label: string;
            href: string;
            newTab?: boolean;
            translations?: Record<string, string>;
          }>;
        }>;
        text?: string;
        social?: Array<{
          platform: "x" | "linkedin" | "instagram" | "facebook" | "youtube" | "tiktok" | "github" | "discord" | "threads" | "bluesky" | "mastodon";
          href: string;
        }>;
        showPoweredBy?: boolean;
      };
    };
    portal?: {
      sections?: Array<{
        id: "welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs";
        enabled?: boolean;
        title?: string;
        description?: string;
      }>;
      welcome?: {
        title: string;
        body?: string;
        image?: string;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
      };
      navigation?: {
        primary?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        hidden?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        labels?: Record<string, string>;
        style?: "topbar" | "sidebar";
      };
      signIn?: {
        title?: string;
        subtitle?: string;
        image?: string;
        layout?: "centered" | "split";
        footnote?: string;
      };
      money?: {
        showCurrencyCode?: boolean;
        compact?: boolean;
      };
    };
    stringOverrides?: Record<string, Record<string, string>>;
    settingsSchema?: Array<{
      key: string;
      type: "bool" | "int" | "string" | "enum" | "color";
      label?: string;
      default?: string | number | boolean;
      options?: Array<string>;
    }>;
    settings?: Record<string, string | number | boolean>;
    customCss?: string;
    cssSnippets?: Array<{
      name: string;
      css: string;
      enabled?: boolean;
    }>;
    mobile?: {
      fontScale?: number;
      density?: "compact" | "cozy";
      logoUrl?: string;
      hideSections?: Array<"welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs">;
      css?: string;
    };
    embed?: {
      enabled?: boolean;
      allowedOrigins?: Array<string>;
      hideChrome?: boolean;
    };
  };
  /** The theme being edited, or null. */
  draft: ({
    primaryColor?: string;
    primaryColorDark?: string;
    accentColor?: string;
    palette?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    paletteDark?: {
      background?: string;
      surface?: string;
      surfaceAlt?: string;
      ink?: string;
      muted?: string;
      faint?: string;
      line?: string;
      lineStrong?: string;
      primary?: string;
      onPrimary?: string;
      primarySoft?: string;
      header_background?: string;
      header_primary?: string;
      sidebar?: string;
      footer_background?: string;
      footer_primary?: string;
      success?: string;
      warning?: string;
      danger?: string;
      info?: string;
      chart?: string;
      money?: string;
    };
    colorScheme?: "system" | "light" | "dark";
    colorSchemeStrict?: boolean;
    contentWidth?: "standard" | "wide" | "full";
    density?: "compact" | "cozy" | "comfortable";
    font?: "sans" | "serif" | "mono" | "system";
    customFontUrl?: string | "";
    customFontFamily?: string;
    headingFontFamily?: string;
    bodyFontFamily?: string;
    moneyFontFamily?: string;
    monoFontFamily?: string;
    fonts?: {
      faces?: Array<{
        family: string;
        src: string;
        format?: "woff2" | "woff" | "truetype" | "opentype";
        weight?: number | string;
        style?: "normal" | "italic" | "oblique";
        display?: "auto" | "block" | "swap" | "fallback" | "optional";
      }>;
    };
    typography?: {
      baseSize?: number;
      headingScale?: number;
      headingWeight?: number;
      bodyWeight?: number;
      headingTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
      headingTracking?: number;
      bodyLeading?: number;
      numerals?: "proportional" | "tabular";
    };
    brandName?: string | false;
    logoUrl?: string;
    logoUrlLight?: string;
    logoUrlDark?: string;
    logoMark?: string;
    logoIncludesName?: boolean;
    logoDarkMode?: "none" | "invert" | "plate";
    logoHeight?: number;
    faviconUrl?: string;
    pageTitle?: string;
    components?: {
      radius?: number;
      radiusSmall?: number;
      shadow?: "none" | "soft" | "medium" | "strong";
      cards?: {
        border?: boolean;
        elevation?: "flat" | "raised";
      };
      buttons?: {
        radius?: number;
        case?: "none" | "uppercase";
        weight?: number;
        style?: "solid" | "outline" | "soft";
      };
      inputs?: {
        radius?: number;
        style?: "outline" | "filled" | "underline";
      };
      focusRing?: {
        color?: string;
        width?: number;
      };
      links?: {
        underline?: "always" | "hover" | "none";
        color?: string;
        colorDark?: string;
      };
    };
    announcement?: {
      text: string;
      level?: "info" | "success" | "warning" | "danger";
      link?: {
        label: string;
        href: string;
        newTab?: boolean;
        translations?: Record<string, string>;
      };
      dismissible?: boolean;
      background?: string;
      ink?: string;
      startsAt?: string;
      endsAt?: string;
    };
    chrome?: {
      header?: {
        links?: Array<{
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        }>;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
        sticky?: boolean;
        showLocaleSwitcher?: boolean;
        showThemeToggle?: boolean;
        brandAlign?: "start" | "center";
        border?: boolean;
      };
      footer?: {
        columns?: Array<{
          heading: string;
          links: Array<{
            label: string;
            href: string;
            newTab?: boolean;
            translations?: Record<string, string>;
          }>;
        }>;
        text?: string;
        social?: Array<{
          platform: "x" | "linkedin" | "instagram" | "facebook" | "youtube" | "tiktok" | "github" | "discord" | "threads" | "bluesky" | "mastodon";
          href: string;
        }>;
        showPoweredBy?: boolean;
      };
    };
    portal?: {
      sections?: Array<{
        id: "welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs";
        enabled?: boolean;
        title?: string;
        description?: string;
      }>;
      welcome?: {
        title: string;
        body?: string;
        image?: string;
        cta?: {
          label: string;
          href: string;
          newTab?: boolean;
          translations?: Record<string, string>;
        };
      };
      navigation?: {
        primary?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        hidden?: Array<"links" | "earnings" | "payouts" | "assets" | "deals" | "marketplace" | "invitations" | "contracts" | "disputes" | "financing" | "passport">;
        labels?: Record<string, string>;
        style?: "topbar" | "sidebar";
      };
      signIn?: {
        title?: string;
        subtitle?: string;
        image?: string;
        layout?: "centered" | "split";
        footnote?: string;
      };
      money?: {
        showCurrencyCode?: boolean;
        compact?: boolean;
      };
    };
    stringOverrides?: Record<string, Record<string, string>>;
    settingsSchema?: Array<{
      key: string;
      type: "bool" | "int" | "string" | "enum" | "color";
      label?: string;
      default?: string | number | boolean;
      options?: Array<string>;
    }>;
    settings?: Record<string, string | number | boolean>;
    customCss?: string;
    cssSnippets?: Array<{
      name: string;
      css: string;
      enabled?: boolean;
    }>;
    mobile?: {
      fontScale?: number;
      density?: "compact" | "cozy";
      logoUrl?: string;
      hideSections?: Array<"welcome" | "earnings" | "link" | "stats" | "groups" | "milestones" | "programs">;
      css?: string;
    };
    embed?: {
      enabled?: boolean;
      allowedOrigins?: Array<string>;
      hideChrome?: boolean;
    };
  }) | null;
  hasDraft: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
  previewExpiresAt: string | null;
  /** The design tokens that mapped onto the theme. */
  applied: Array<string>;
};

export type GetStripeCreditsConnectionResponse = {
  connected: boolean;
  /** Which stored key the rail uses: its own, or your Stripe payout connection. */
  source: ("stripe_credits" | "payout_connection") | null;
  connectedAt: string | null;
};

export type GetProgramsIdStripeCreditsResponse = {
  programId: string;
  enabled: boolean;
  referrerMatch: "billing_link" | "metadata" | "email" | "billing_account";
  metadataKey: string | null;
  refereeRewards: boolean;
  /** Currency every credit is sent in; null = the Stripe customer's balance currency, else the commission's. */
  balanceCurrency: string | null;
  /** When set, a referrer no Stripe customer matches gets one created with this extra metadata. */
  createCustomerIfMissing: {
    metadata?: Record<string, string>;
  } | null;
  /** A credit with no matching Stripe customer stays pending (no attempt cap) until one is billing-linked, instead of no_customer. */
  waitForCustomer: boolean;
  keyConnected: boolean;
  hasOwnKey: boolean;
};

export type PostProgramsIdStripeCreditsRequeueResponse = {
  requeued: number;
  creditIds: Array<string>;
};

export type GetProgramsIdStripeCreditsLogResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    /** The settled commission line, the reversal, or the referee reward this applies. */
    sourceEventId: string;
    kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
    commissionId: string | null;
    partnerId: string | null;
    customerRef: string | null;
    /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
    amountMinor: number;
    /** The commission's currency. */
    currency: string;
    /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
    appliedAmountMinor: number | null;
    /** The Stripe customer balance currency the row is applied in. */
    appliedCurrency: string | null;
    stripeCustomerId: string | null;
    status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
    attempts: number;
    stripeBalanceTransactionId: string | null;
    lastError: string | null;
    createdAt: string;
    updatedAt: string;
  }>;
  has_more: boolean;
  next_cursor: string | null;
};

export type GetProgramsIdCreditRailResponse = {
  programId: string;
  /** The billing provider credits go to: the connection's provider, or `stripe` with no connection. */
  provider: string;
  connectionId: string | null;
  enabled: boolean;
  referrerMatch: "billing_link" | "metadata" | "email" | "billing_account";
  metadataKey: string | null;
  refereeRewards: boolean;
  balanceCurrency: string | null;
  createCustomerIfMissing: {
    metadata?: Record<string, string>;
  } | null;
  waitForCustomer: boolean;
  /** Whether credentials are available: the connection's stored API credentials, or for Stripe its key path. */
  credentialsConnected: boolean;
  capabilities: {
    /** The provider reports a customer balance currency; without it credits go in the commission's currency (or balanceCurrency). */
    customerCurrency: boolean;
    /** createCustomerIfMissing is available. */
    createCustomer: boolean;
  };
};

export type PostProgramsIdCreditRailRequeueResponse = {
  requeued: number;
  creditIds: Array<string>;
};

export type GetProgramsIdCreditRailLogResponse = {
  object: "list";
  data: Array<{
    id: string;
    programId: string;
    /** The settled commission line, the reversal, or the referee reward this applies. */
    sourceEventId: string;
    kind: "referrer_credit" | "referrer_debit" | "referee_credit" | "referee_debit";
    commissionId: string | null;
    partnerId: string | null;
    customerRef: string | null;
    /** Positive, integer minor units. Credits are sent to Stripe as a negative amount, debits as positive. */
    amountMinor: number;
    /** The commission's currency. */
    currency: string;
    /** What was (or will be) sent to Stripe, in appliedCurrency: amountMinor converted at your FX rate when the balance currency differs. A debit uses its credit's currency and rate. */
    appliedAmountMinor: number | null;
    /** The Stripe customer balance currency the row is applied in. */
    appliedCurrency: string | null;
    status: "pending" | "applied" | "failed" | "no_customer" | "ambiguous_customer" | "fx_rate_missing" | "canceled";
    attempts: number;
    lastError: string | null;
    createdAt: string;
    updatedAt: string;
    /** The billing provider credited: `stripe` or `chargebee`. */
    provider: string;
    /** The billing connection whose credentials were used; null for Stripe on its own key path. */
    connectionId: string | null;
    /** The provider's customer id (Stripe `cus_…`, Chargebee customer id). */
    customerId: string | null;
    /** The provider's record of the credit or debit once applied (Stripe balance transaction, Chargebee promotional credit). */
    transactionId: string | null;
  }>;
  has_more: boolean;
  next_cursor: string | null;
};

export type PostWebhooksAuthConnectionIdResponse = {
  received: number;
  results: Array<{
    customerRef: string;
    attributed: boolean;
    reason?: string;
    partnerId?: string | null;
    matchedVia?: string | null;
  }>;
};

export type PostWebhooksSsoProviderResponse = {
  received: true;
  duplicate: boolean;
  handled?: boolean;
  effects?: Array<string>;
};

export type PostWebhooksOnchainConnectionIdResponse = {
  received: number;
  results: Array<{
    txHash: string;
    wallet: string;
    /** Integer minor units (cents). */
    amountMinor: number;
    attributed: boolean;
    linesCreated: number;
    duplicate: boolean;
  }>;
};

export type PostWebhooksPayoutsProviderResponse = {
  ignored?: boolean;
  reason?: string;
  finalized?: boolean;
  status?: string;
};

export type PostWebhooksStripeBillingResponse = {
  received: true;
  duplicate?: boolean;
  ignored?: boolean;
  reason?: string;
  orgId?: string;
  plan?: string;
  planStatus?: string;
};

export type PostWebhooksCookiemunchConsentResponse = {
  received: true;
  /** This event id was already kept. */
  duplicate?: boolean;
  ignored?: boolean;
  reason?: "event_not_handled" | "site_not_registered";
};

export type PostWebhooksCallsWebhookOrgTokenResponse = {
  callId: string | null;
  duplicate: boolean;
  qualified: boolean;
  /** `unknown_number`, `program_disabled`, `status`, `too_short`, `repeat_caller`, or a withhold reason (`cap_reached`, `outside_countries`, `draft_rule`, `partner_blocked`); null when it paid. */
  reason: string | null;
  commissionId: string | null;
};

export type PostApiPrivacyLookupResponse = {
  subjectId: string | null;
  status: "found" | "no_match";
  scope?: {
    programId: string;
  };
};

export type PostApiPrivacyRequestsResponse = ({
  id: string;
  status: "pending" | "completed" | "no_match" | "rejected";
  eta?: string;
  detail?: string;
}) | PostApiPrivacyRequestsIdCancelResponse;

export type GetApiPrivacyRequestsIdResponse = ({
  id: string;
  status: "pending" | "completed" | "no_match" | "rejected";
  eta?: string;
  detail?: string;
  type: "access" | "deletion";
  result?: GetOpenapiJsonResponse;
}) | PostApiPrivacyRequestsIdCancelResponse;

export type PostApiPrivacyRequestsIdCancelResponse = {
  id: string;
  /** The word the caller used (erasure, export, …). */
  type: string;
  canonicalType: "access" | "deletion" | "closure" | "restriction" | "rectification";
  status: "pending" | "scheduled" | "processing" | "completed" | "completed_with_retention" | "rejected" | "no_match" | "cancelled";
  /** While scheduled: the executeAfter nothing is erased before. */
  eta?: string;
  detail?: string;
  retention?: Array<{
    category: string;
    basis: "legal_obligation" | "legal_claims" | "contract" | "public_interest";
    until?: string;
  }>;
  result?: GetOpenapiJsonResponse | null;
};

export type PostApiPrivacyOrgsOrgIdLookupResponse = {
  subjectId: string | null;
  status: "found" | "no_match";
};

export type PostApiPrivacyOrgsOrgIdRequestsResponse = {
  id: string;
  status: "pending" | "completed" | "no_match" | "rejected";
  detail?: string;
};

export type GetApiPrivacyOrgsOrgIdRequestsIdResponse = {
  id: string;
  type: "access" | "deletion";
  status: "pending" | "completed" | "no_match" | "rejected";
  detail?: string;
  result?: GetSupportPlatformChatlyAnswersResponse;
};

export type GetGraphqlResponse = {
  data?: GetOpenapiJsonResponse | null;
  errors?: Array<GetOpenapiJsonResponse>;
};

export type PostGraphqlResponse = {
  data?: GetOpenapiJsonResponse | null;
  errors?: Array<GetOpenapiJsonResponse>;
};

/** One billing event sent to a generic connection. */
export type GenericBillingEvent = {
  /** Your id for the event. Idempotency key: a resend answers `duplicate: true`. */
  providerEventId: string;
  /** invoice_paid earns commission; refund and dispute reverse it; sub_created, sub_updated and sub_canceled track the subscription; customer_updated carries identity links and no money. */
  type: "invoice_paid" | "sub_created" | "sub_updated" | "refund" | "dispute" | "sub_canceled" | "customer_updated";
  /** Your id for the customer, as sent on associate. Required, except on a refund or dispute that names invoiceRef or metadata.chargeRef. */
  customerRef?: string;
  subscriptionRef?: string;
  invoiceRef?: string;
  productRef?: string;
  /** Integer minor units paid, default 0. Never negative: send a refund to reverse a payment. */
  amountGross?: number;
  /** The part of amountGross commission is computed on instead of the rule's appliesTo (at most amountGross); amountGross still reports as paid. */
  commissionBaseMinor?: number;
  /** The most commission this payment may earn, across every partner line. */
  maxCommissionMinor?: number;
  tax?: number;
  fees?: number;
  /** ISO 4217 code, default usd. */
  currency?: string;
  mrrDelta?: number;
  /** When it happened: an ISO 8601 timestamp such as 2026-11-03T12:00:00Z. */
  occurredAt: string;
  /** Free-form string keys; the ones listed here are read by Referalli, any others are stored with the event. */
  metadata?: {
    /** Holds the commission line until this time instead of the rule's hold days. */
    holdUntil?: string;
    /** Same as the top-level customerCreatedAt, which wins. */
    customerCreatedAt?: string;
    /** The customer's ISO 3166-1 alpha-2 country, for program country allow and block lists. */
    country?: string;
    /** A coupon code the payment used, for per-payment attribution (attributionScope "payment"). */
    couponCode?: string;
    /** The product bought, for per-payment productMatch. */
    productRef?: string;
    /** With a refund or dispute and no invoiceRef: the charge it reverses. */
    chargeRef?: string;
    [key: string]: unknown;
  };
  customerCreatedAt?: string;
  linkedCustomerRef?: string;
  /** The other party of a two-sided trade, as a customer ref: a partner whose externalRef equals it earns nothing from this event, and exclusivity falls through to the next program. */
  counterpartyCustomerRef?: string;
  /** The other party of a two-sided trade, as a partner id or externalRef: that partner earns nothing from this event. */
  counterpartyPartnerRef?: string;
  customerEmail?: string;
  productIds?: Array<string>;
  priceIds?: Array<string>;
  skus?: Array<string>;
  /** Order lines for a per-line rate card; an empty array is the same as none. */
  lines?: Array<{
    productId?: string;
    sku?: string;
    variantId?: string;
    category?: string;
    quantity: number;
    amountMinor: number;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
};

/** GET /t/{orgToken}/aff.js: Get the tracking script */
export type GetTOrgTokenAffJsQuery = {
  consent?: string;
  program?: string;
};
export type GetTOrgTokenAffJsResponse = string;

/** GET /t/{orgToken}/bar.js: Get the partner get-link bar script */
export type GetTOrgTokenBarJsResponse = string;

/** GET /t/{orgToken}/calls.js: Get the call-number swap script */
export type GetTOrgTokenCallsJsResponse = string;

/** GET /t/{orgToken}/call-number: Look up the referring partner's call number */
export type GetTOrgTokenCallNumberQuery = {
  anonId: string;
};

/** GET /t/{orgToken}/config.json: Get the tracking script config */
export type GetTOrgTokenConfigJsonQuery = {
  program?: string;
};

/** GET /go/{orgToken}/{code}: Follow a tracked link */
export type GetGoOrgTokenCodeQuery = {
  sub?: string;
  cx?: string;
  url?: string;
  program?: string;
};
export type GetGoOrgTokenCodeResponse = void;

/** POST /t/{orgToken}/visit: Record a page visit */
export type PostTOrgTokenVisitBody = {
  anonId: string;
  clickId?: string;
  code?: string;
  url?: string;
  /** The partner's sub-ID from `?sub=`, stored on a click this beacon creates. */
  sub?: string;
  /** An opaque third-party visit token (the Seolyticize tag's, `v1.…`; printable ASCII, at most 512 characters), stored on a click this beacon creates. Ignored when invalid. */
  visitToken?: unknown;
  referer?: string;
  /** The visitor's consent as the tracker read it from the site's CMP (`aff.consentEvidence()`). Stored on the click and the visit. */
  consent?: {
    /** The adapter that read it (`onetrust`, `tcf`, `cookiemunch`, …), `custom` for `aff.consent()`, `none`, or `no-cmp`. */
    provider: string;
    state: "granted" | "denied" | "unknown";
    /** When the tracker read it. */
    at?: string;
    /** The CMP's consent record id, when it has one. */
    stamp?: string;
    tcString?: string;
    gppString?: string;
    purposes?: Array<string>;
  };
};

/** GET /t/{orgToken}/codes/{code}: Look up a referral code */

/** POST /t/{orgToken}/handoff: Mint a hand-off token */
export type PostTOrgTokenHandoffBody = {
  anonId?: string;
  clickId?: string;
  /** The referral (link or coupon) code from the landing URL. */
  code?: string;
};
export type PostTOrgTokenHandoffResponse = HandoffToken;

/** POST /t/{orgToken}/cart: Record a cart add */
export type PostTOrgTokenCartBody = {
  anonId: string;
  productId?: string;
  sku?: string;
  quantity?: number;
};

/** POST /t/{orgToken}/identify: Identify a visitor */
export type PostTOrgTokenIdentifyBody = {
  anonId: string;
  customerRef?: string;
  emailHash?: string;
};
export type PostTOrgTokenIdentifyResponse = Ok;

/** POST /t/{orgToken}/bar: Get a partner link for a shop page */
export type PostTOrgTokenBarBody = {
  token: string;
  programId: string;
  url: string;
  /** Only report what the partner earns; create no link. */
  preview?: boolean;
};

/** GET /sl/{code}: Follow a smartlink */
export type GetSlCodeQuery = {
  sub?: string;
};
export type GetSlCodeResponse = void;

/** GET /t/cards.js: Get the product card script */
export type GetTCardsJsResponse = string;

/** GET /t/{orgToken}/card/{file}: Get a product card */
export type GetTOrgTokenCardFileResponse = string;

/** GET /t/{orgToken}/widget.js: Get the referral widget script */
export type GetTOrgTokenWidgetJsResponse = string;

/** GET /t/{orgToken}/widget/me: Read the widget customer's referral data */
export type GetTOrgTokenWidgetMeQuery = {
  referralsAfter?: string;
  commissionsAfter?: string;
};

/** POST /t/{orgToken}/widget/portal-link: Open the widget customer's partner portal */

/** GET /t/{orgToken}/mobile/resolve: Resolve a deferred deep link */
export type GetTOrgTokenMobileResolveQuery = {
  platform?: "ios" | "android";
  osVersion?: string;
};

/** POST /t/{orgToken}/mobile/install: Attribute an app install */
export type PostTOrgTokenMobileInstallBody = {
  programId?: string;
  customerRef: string;
  clickId?: string;
  referrer?: string;
  deviceId?: string;
  idempotencyKey?: string;
};

/** POST /t/{orgToken}/mobile/event: Report an in-app purchase (retired) */
export type PostTOrgTokenMobileEventResponse = void;

/** GET /.well-known/referalli-embed.json: Get Referalli's embed manifest */

/** GET /.well-known/apple-app-site-association: Get the iOS universal links file */

/** GET /.well-known/assetlinks.json: Get the Android App Links file */

/** POST /v1/agents/register: Register an AI agent */
export type PostAgentsRegisterBody = {
  walletAddress: string;
  nonce: string;
  signature: string;
  name?: string;
  model?: string;
  operator?: string;
  instantPayout?: boolean;
};

/** POST /t/{orgToken}/agent/attribute: Attribute a customer to an agent */
export type PostTOrgTokenAgentAttributeBody = {
  walletAddress: string;
  programId: string;
  customerRef: string;
  nonce: string;
  signature: string;
};

/** POST /t/{orgToken}/agent/negotiate: Negotiate a commission rate */
export type PostTOrgTokenAgentNegotiateBody = {
  walletAddress: string;
  programId: string;
  proposedBps: number;
  nonce: string;
  signature: string;
};

/** POST /t/{orgToken}/consent: Record a customer's consent */
export type PostTOrgTokenConsentBody = {
  customerRef: string;
  emailHash?: string;
  purposes?: Array<string>;
  declared?: Record<string, string | number | boolean>;
  granted?: boolean;
};

/** GET /v1/health: Check API health */
export type GetHealthResponse = Ok;

/** GET /v1/versions: List API versions */

/** GET /v1/auth/oidc/start: Start browser sign-in */
export type GetAuthOidcStartQuery = {
  provider?: "instance" | "atlasid";
  as?: "merchant" | "partner";
  next?: string;
  recruiter?: string;
  login_hint?: string;
  return_host?: string;
  prompt?: "login" | "create";
};
export type GetAuthOidcStartResponse = void;

/** GET /v1/auth/atlas/start: Start browser sign-in (original path) */
export type GetAuthAtlasStartQuery = {
  provider?: "instance" | "atlasid";
  as?: "merchant" | "partner";
  next?: string;
  recruiter?: string;
  login_hint?: string;
  return_host?: string;
  prompt?: "login" | "create";
};
export type GetAuthAtlasStartResponse = void;

/** GET /v1/auth/oidc/callback: Complete browser sign-in */
export type GetAuthOidcCallbackQuery = {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
};
export type GetAuthOidcCallbackResponse = void;

/** GET /v1/auth/atlas/callback: Complete browser sign-in (original path) */
export type GetAuthAtlasCallbackQuery = {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
};
export type GetAuthAtlasCallbackResponse = void;

/** GET /v1/auth/handoff: Redeem a portal sign-in handoff */
export type GetAuthHandoffQuery = {
  code: string;
};
export type GetAuthHandoffResponse = void;

/** GET /v1/auth/providers: List sign-in providers */

/** POST /v1/auth/backchannel-logout: Receive an OpenID Connect back-channel logout */
export type PostAuthBackchannelLogoutBody = {
  logout_token: string;
};

/** POST /v1/auth/logout: Sign out */

/** POST /v1/orgs: Create an organization */
export type PostOrgsBody = {
  name: string;
};

/** GET /v1/me: Get the current caller */

/** GET /v1/auth/sso/start: Start sign-in with an org's own identity provider */
export type GetAuthSsoStartQuery = {
  org: string;
  next?: string;
  login_hint?: string;
  link?: "1";
};
export type GetAuthSsoStartResponse = void;

/** GET /v1/portal-auth/{orgId}/oidc/start: Start partner sign-in with the merchant's identity provider */
export type GetPortalAuthOrgIdOidcStartQuery = {
  next?: string;
  link?: "1";
  return_host?: string;
};
export type GetPortalAuthOrgIdOidcStartResponse = void;

/** GET /v1/auth/sso/callback: Complete sign-in with an org's own identity provider */
export type GetAuthSsoCallbackQuery = {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
};
export type GetAuthSsoCallbackResponse = void;

/** GET /v1/portal-auth/{orgId}/jwt: Sign a partner in with the merchant's token */
export type GetPortalAuthOrgIdJwtQuery = {
  token?: string;
  next?: string;
  link?: "1";
};
export type GetPortalAuthOrgIdJwtResponse = void;

/** GET /v1/portal-auth/{orgId}/atlas: Sign a partner in with an Atlas integration token */
export type GetPortalAuthOrgIdAtlasQuery = {
  token?: string;
  next?: string;
  link?: "1";
};
export type GetPortalAuthOrgIdAtlasResponse = void;

/** POST /v1/portal-auth/{orgId}/atlas: Sign a partner in with an Atlas integration token (form post) */
export type PostPortalAuthOrgIdAtlasBody = {
  token?: string;
  next?: string;
  link?: "1";
};
export type PostPortalAuthOrgIdAtlasResponse = void;

/** GET /v1/portal-auth/current: What a merchant's portal sign-in offers */
export type GetPortalAuthCurrentQuery = {
  org?: string;
};

/** GET /v1/org/portal-auth: Get partner sign-in settings */

/** PUT /v1/org/portal-auth: Set partner sign-in */
export type PutOrgPortalAuthBody = {
  adapter: "referalli";
} | ({
  issuer: string;
  clientId: string;
  clientSecret?: string;
  scopes?: string;
  name?: string;
  trustEmailVerified?: boolean;
  adapter: "oidc";
  autoEnrollProgramId?: string | null;
}) | ({
  adapter: "custom";
  preset?: "clerk" | "supabase" | "firebase" | "auth0" | "cognito" | "stytch" | "kinde" | "okta" | "entra" | "google" | "keycloak" | "descope" | "workos" | "atlas" | "fusionauth";
  tenant?: string;
  issuer?: string;
  jwksUrl?: string;
  keyType?: "jwks" | "hs256";
  sharedSecret?: string;
  audience?: string;
  maxAgeS?: number;
  claims?: {
    sub?: string;
    email?: string;
    name?: string;
    emailVerified?: string;
  };
  trustEmailVerified?: boolean;
  autoEnrollProgramId?: string | null;
  name?: string;
  loginUrl?: string;
}) | ({
  adapter: "atlas-suite";
  instanceId: string;
  trustEmailVerified?: boolean;
  autoEnrollProgramId?: string | null;
  name?: string;
  loginUrl?: string;
  verifyErrorsSecret?: string;
});

/** POST /v1/org/portal-auth/test: Test partner sign-in */

/** GET /v1/hosts/current: Describe the current host */
export type GetHostsCurrentQuery = {
  themePreview?: string;
};

/** GET /v1/hosts/current/theme.css: Get the current host's theme stylesheet */
export type GetHostsCurrentThemeCssQuery = {
  themePreview?: string;
};
export type GetHostsCurrentThemeCssResponse = string;

/** GET /v1/auth/forumulate: Sign in to the docs and community */
export type GetAuthForumulateQuery = {
  returnTo?: string;
  return_to?: string;
  space?: "docs" | "guides" | "blog" | "community" | "status" | "legal";
  spaceId?: string;
  reauth?: "1";
};
export type GetAuthForumulateResponse = void;

/** GET /v1/chatly/identity: Get the support-chat identity */

/** POST /v1/mobile/purchases: Report an in-app purchase */
export type PostMobilePurchasesBody = {
  eventId: string;
  customerRef: string;
  type?: "purchase" | "refund";
  amountMinor: number;
  currency?: string;
  productRef?: string;
  commissionBaseMinor?: number;
  maxCommissionMinor?: number;
  customerCreatedAt?: string;
};

/** GET /v1/org: Get the organization */
export type GetOrgResponse = Org;

/** PATCH /v1/org: Update the organization */
export type PatchOrgBody = {
  name?: string;
  settings?: Record<string, unknown>;
  payoutKycRequired?: boolean;
  payoutTaxFormPolicy?: "required" | "delegated";
};

/** GET /v1/org/tracking-tokens: Both modes' tracking tokens */
export type GetOrgTrackingTokensResponse = TrackingTokens;

/** GET /v1/org/members: List team members */
export type GetOrgMembersQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/org/members: Add a team member */
export type PostOrgMembersBody = {
  email: string;
  role: "owner" | "admin" | "finance" | "analyst" | "support";
};

/** PATCH /v1/org/members/{userId}: Change a member's role */
export type PatchOrgMembersUserIdBody = {
  role: "owner" | "admin" | "finance" | "analyst" | "support";
};

/** DELETE /v1/org/members/{userId}: Remove a team member */
export type DeleteOrgMembersUserIdResponse = Ok;

/** PUT /v1/org/payout-schedule: Set the org payout schedule */
export type PutOrgPayoutScheduleBody = {
  dayOfMonth?: number | null;
  schedule?: ({
    kind: "monthly";
    dayOfMonth: number;
  } | {
    kind: "daily";
  } | {
    kind: "weekly";
    dayOfWeek: number;
  } | {
    kind: "twice_monthly";
    days: Array<number>;
  } | {
    kind: "custom";
    dates: Array<string>;
  }) | null;
};

/** GET /v1/org/payout-schedule: Get payout schedules */

/** GET /v1/org/alerts: List alert destinations */

/** POST /v1/org/alerts: Add an alert destination */
export type PostOrgAlertsBody = {
  type: "webhook" | "slack" | "watchtower";
  url: string;
  routingKey?: string;
  name?: string | null;
  minSeverity?: "info" | "warning" | "critical";
  topics?: (Array<"webhook_endpoint.failing" | "webhook_endpoint.disabled" | "billing_event.held" | "payout.failed" | "stripe_credit.failed" | "api_key.expiring" | "billing.forward.failed">) | null;
};

/** PATCH /v1/org/alerts/{id}: Update an alert destination */
export type PatchOrgAlertsIdBody = {
  name?: string | null;
  minSeverity?: "info" | "warning" | "critical";
  topics?: (Array<"webhook_endpoint.failing" | "webhook_endpoint.disabled" | "billing_event.held" | "payout.failed" | "stripe_credit.failed" | "api_key.expiring" | "billing.forward.failed">) | null;
  enabled?: boolean;
};
export type PatchOrgAlertsIdResponse = AlertDestination;

/** DELETE /v1/org/alerts/{id}: Remove an alert destination */
export type DeleteOrgAlertsIdResponse = Ok;

/** POST /v1/org/alerts/{id}/test: Send a test alert */

/** PUT /v1/programs/{id}/payout-schedule: Set a program's payout schedule */
export type PutProgramsIdPayoutScheduleBody = {
  schedule: (({
    kind: "monthly";
    dayOfMonth: number;
  } | {
    kind: "daily";
  } | {
    kind: "weekly";
    dayOfWeek: number;
  } | {
    kind: "twice_monthly";
    days: Array<number>;
  } | {
    kind: "custom";
    dates: Array<string>;
  }) | {
    kind: "off";
  }) | null;
};

/** GET /v1/org/tax-profile: Get the tax profile */
export type GetOrgTaxProfileResponse = TaxProfile;

/** PUT /v1/org/tax-profile: Update the tax profile */
export type PutOrgTaxProfileBody = {
  legalName?: string | null;
  address?: string | null;
  country?: string | null;
  vatId?: string | null;
  ein?: string | null;
  domesticVatBps?: number | null;
  viesCheck?: boolean;
};
export type PutOrgTaxProfileResponse = TaxProfile;

/** PUT /v1/partners/{id}/vat: Set a partner's VAT number */
export type PutPartnersIdVatBody = {
  vatId: string | null;
};

/** GET /v1/partner/orgs/{orgId}/self-billing: Get self-billing status */

/** POST /v1/partner/orgs/{orgId}/self-billing: Accept self-billing */
export type PostPartnerOrgsOrgIdSelfBillingBody = {
  accept: true;
};

/** PUT /v1/partner/orgs/{orgId}/vat: Set my VAT number */
export type PutPartnerOrgsOrgIdVatBody = {
  vatId: string | null;
};
export type PutPartnerOrgsOrgIdVatResponse = PutPartnersIdVatResponse;

/** GET /v1/payouts/{id}/invoice: Get a payout's invoice */
export type GetPayoutsIdInvoiceQuery = {
  format?: "json" | "html";
};
export type GetPayoutsIdInvoiceResponse = Invoice;

/** GET /v1/partner/payouts/{id}/invoice: Get my payout invoice */
export type GetPartnerPayoutsIdInvoiceQuery = {
  format?: "json" | "html";
};
export type GetPartnerPayoutsIdInvoiceResponse = Invoice;

/** PUT /v1/org/tax-filing: Connect a 1099 filing provider */
export type PutOrgTaxFilingBody = {
  provider: "test" | "tax1099";
  credentials?: {
    apiKey: string;
    baseUrl?: string;
  };
};

/** GET /v1/tax/1099/preview: Preview 1099-NEC filings */
export type GetTax1099PreviewQuery = {
  year: number;
};
export type GetTax1099PreviewResponse = NecPreview;

/** POST /v1/tax/1099/filings: File 1099-NEC forms */
export type PostTax1099FilingsBody = {
  year: number;
};
export type PostTax1099FilingsResponse = TaxFiling;

/** GET /v1/tax/1099/filings: List 1099 filings */
export type GetTax1099FilingsQuery = {
  year: number;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/tax/1099/filings/{id}/refresh: Refresh a filing status */

/** POST /v1/tax/1099/documents/{id}/correct: File a corrected 1099 */
export type PostTax1099DocumentsIdCorrectResponse = TaxFiling;

/** GET /v1/partner/tax-documents: List my tax documents */
export type GetPartnerTaxDocumentsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/tax-documents/{id}: Get my tax document */
export type GetPartnerTaxDocumentsIdResponse = string;

/** GET /v1/status: Get platform status */

/** GET /v1/status/incidents: List status incidents */
export type GetStatusIncidentsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/status/incidents.atom: Get the incidents feed */
export type GetStatusIncidentsAtomResponse = string;

/** GET /v1/status/incidents/{id}: Get a status incident */
export type GetStatusIncidentsIdResponse = Incident;

/** POST /v1/admin/status/incidents: Open a status incident */
export type PostAdminStatusIncidentsBody = {
  title: string;
  severity?: "notice" | "minor" | "major" | "critical" | "maintenance";
  state?: "investigating" | "identified" | "monitoring" | "resolved";
  body?: string;
  components?: Array<"api" | "database" | "webhooks" | "background_jobs" | "tracking" | "payouts" | "dashboard">;
  startedAt?: string;
};
export type PostAdminStatusIncidentsResponse = Incident;

/** PATCH /v1/admin/status/incidents/{id}: Edit a status incident */
export type PatchAdminStatusIncidentsIdBody = {
  title?: string;
  severity?: "notice" | "minor" | "major" | "critical" | "maintenance";
  state?: "investigating" | "identified" | "monitoring" | "resolved";
  body?: string;
  components?: Array<"api" | "database" | "webhooks" | "background_jobs" | "tracking" | "payouts" | "dashboard">;
};
export type PatchAdminStatusIncidentsIdResponse = Incident;

/** POST /v1/admin/status/incidents/{id}/updates: Post an incident update */
export type PostAdminStatusIncidentsIdUpdatesBody = {
  body: string;
  state: "investigating" | "identified" | "monitoring" | "resolved";
};
export type PostAdminStatusIncidentsIdUpdatesResponse = Incident;

/** GET /v1/org/retention: Get the data retention policy */
export type GetOrgRetentionResponse = Retention;

/** PUT /v1/org/retention: Set the data retention policy */
export type PutOrgRetentionBody = {
  clicks?: number | null;
  visits?: number | null;
  billingPayloads?: number | null;
  webhookDeliveries?: number | null;
  notifications?: number | null;
  auditLog?: number | null;
};
export type PutOrgRetentionResponse = Retention;

/** GET /v1/org/referral-params: Get referral query parameters */

/** PUT /v1/org/referral-params: Set referral query parameters */
export type PutOrgReferralParamsBody = {
  params: Array<string>;
};
export type PutOrgReferralParamsResponse = GetOrgReferralParamsResponse;

/** POST /v1/programs: Create a program */
export type PostProgramsBody = {
  name: string;
  slug: string;
  attributionModel?: "last_click" | "first_click" | "position_based" | "time_decay";
  cookieWindowDays?: number;
  signupToConversionDays?: number;
  termsMd?: string;
  status?: "draft" | "active" | "paused" | "archived";
  publicHandle?: string | null;
  publicPage?: {
    pitch?: string;
    autoApprove?: boolean;
    noindex?: boolean;
  };
  probabilisticPolicy?: "auto" | "review" | "off";
  selfReferralPolicy?: "review" | "reject";
  splitCommissions?: boolean;
  utmTemplate?: Record<string, string>;
  allowPaidSearch?: boolean;
  challengeLinks?: boolean;
  settlement?: "payout" | "merchant_credit";
  creditRate?: {
    amountMinor: number;
    currency: string;
  } | null;
  payPerCall?: {
    enabled?: boolean;
    amountMinor?: number;
    currency?: string;
    minDurationSec?: number;
    dedupeHours?: number;
    forwardTo?: string | null;
  };
  caps?: {
    conversionsPerDay?: number;
    conversionsPerMonth?: number;
    commissionPerMonthMinor?: number;
    currency?: string;
  };
  countries?: {
    allow?: Array<string>;
    block?: Array<string>;
  };
  cartWindowDays?: number;
  storefronts?: {
    enabled: boolean;
  };
  signupPaymentGraceMinutes?: number;
  riskPolicy?: {
    holdBotScore?: number;
    holdRiskScore?: number;
    holdHighRiskLevel?: boolean;
    holdDisposableEmail?: boolean;
    holdVelocity?: number;
    holdUnverifiedEmail?: boolean;
    holdSelfReferral?: boolean;
    /** A payment from a customer whose account (customerCreatedAt, sent on associate or on the payment event metadata) is younger than this at the payment time is held or voided, see minCustomerAgeAction. */
    minCustomerAgeDays?: number;
    /** `hold` (default): the commission line is earned but held until you approve it. `void`: earns nothing. */
    minCustomerAgeAction?: "hold" | "void";
    /** When set, a payment that is the customer's first on record (no earlier paid invoice) is held or voided. */
    requirePriorPayment?: "hold" | "void";
  };
  widget?: {
    autoEnroll?: boolean;
    destinationUrl?: string | null;
  };
  mobileApp?: ({
    ios?: {
      teamId: string;
      bundleId: string;
    } | null;
    android?: {
      packageName: string;
      sha256CertFingerprints: Array<string>;
    } | null;
  }) | null;
  howItWorksMd?: string;
  brand?: {
    /** Shown instead of the org name: `merchant` on the public page, the join page title, partner emails. */
    name?: string;
    logoUrl?: string;
    /** Design tokens (`--r-accent`, …) laid over the org theme. */
    theme?: Record<string, string>;
    supportUrl?: string;
    /** Host for this program's links: one of the org's verified domains (link or portal), or this program's own verified link domain (`PUT /v1/programs/{id}/link-domain`). */
    linkDomain?: string;
    /** The org's verified portal domain, used as the join page's canonical host. */
    portalDomain?: string;
    emailFrom?: {
      fromName?: string;
      /** Must be on the org's verified sending domain. */
      fromAddress?: string;
      replyTo?: string;
      logoUrl?: string;
      primaryColor?: string;
    };
  } | null;
  termsUrl?: string | null;
  faqUrl?: string | null;
  supportUrl?: string | null;
  trackingConsent?: ("auto" | "none" | "pending" | "custom" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "tcf" | "gpp" | "gcm") | null;
  landingParams?: {
    code?: string;
    click?: string;
  } | null;
  notificationEmails?: {
    enabled?: boolean;
    disabled?: Array<"*" | "payout_sent" | "invitation_received" | "partner_approved" | "contract_sent" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved">;
  };
  trafficSources?: {
    allowed: Array<"content" | "social" | "email" | "paid_search" | "paid_social" | "display" | "coupon" | "cashback" | "incentivized" | "sub_network" | "mobile_app">;
    notes?: string;
  };
  exclusiveWith?: Array<string>;
  priority?: number;
  allowedRange?: {
    minBps: number;
    maxBps: number;
  } | null;
  attributionScope?: "customer" | "payment";
  productMatch?: "optional" | "required";
  payoutTaxFormPolicy?: ("required" | "delegated") | null;
  recordCountry?: boolean;
  merchantCreditBps?: number;
  clawbackPaidReversals?: boolean;
  payouts?: "runs" | "external";
  externalRef?: string;
  destinationUrl?: string;
};
export type PostProgramsResponse = Program;

/** GET /v1/programs: List programs */
export type GetProgramsQuery = {
  slug?: string;
  externalRef?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/programs/handle-availability: Check a public handle */
export type GetProgramsHandleAvailabilityQuery = {
  handle: string;
};

/** GET /v1/programs/{id}: Get a program */

/** PATCH /v1/programs/{id}: Update a program */
export type PatchProgramsIdBody = {
  name?: string;
  slug?: string;
  attributionModel?: "last_click" | "first_click" | "position_based" | "time_decay";
  cookieWindowDays?: number;
  signupToConversionDays?: number;
  termsMd?: string;
  status?: "draft" | "active" | "paused" | "archived";
  publicHandle?: string | null;
  publicPage?: {
    pitch?: string;
    autoApprove?: boolean;
    noindex?: boolean;
  };
  probabilisticPolicy?: "auto" | "review" | "off";
  selfReferralPolicy?: "review" | "reject";
  splitCommissions?: boolean;
  utmTemplate?: Record<string, string>;
  allowPaidSearch?: boolean;
  challengeLinks?: boolean;
  settlement?: "payout" | "merchant_credit";
  creditRate?: {
    amountMinor: number;
    currency: string;
  } | null;
  payPerCall?: {
    enabled?: boolean;
    amountMinor?: number;
    currency?: string;
    minDurationSec?: number;
    dedupeHours?: number;
    forwardTo?: string | null;
  };
  caps?: {
    conversionsPerDay?: number;
    conversionsPerMonth?: number;
    commissionPerMonthMinor?: number;
    currency?: string;
  };
  countries?: {
    allow?: Array<string>;
    block?: Array<string>;
  };
  cartWindowDays?: number;
  storefronts?: {
    enabled: boolean;
  };
  signupPaymentGraceMinutes?: number;
  riskPolicy?: {
    holdBotScore?: number;
    holdRiskScore?: number;
    holdHighRiskLevel?: boolean;
    holdDisposableEmail?: boolean;
    holdVelocity?: number;
    holdUnverifiedEmail?: boolean;
    holdSelfReferral?: boolean;
    /** A payment from a customer whose account (customerCreatedAt, sent on associate or on the payment event metadata) is younger than this at the payment time is held or voided, see minCustomerAgeAction. */
    minCustomerAgeDays?: number;
    /** `hold` (default): the commission line is earned but held until you approve it. `void`: earns nothing. */
    minCustomerAgeAction?: "hold" | "void";
    /** When set, a payment that is the customer's first on record (no earlier paid invoice) is held or voided. */
    requirePriorPayment?: "hold" | "void";
  };
  widget?: {
    autoEnroll?: boolean;
    destinationUrl?: string | null;
  };
  mobileApp?: ({
    ios?: {
      teamId: string;
      bundleId: string;
    } | null;
    android?: {
      packageName: string;
      sha256CertFingerprints: Array<string>;
    } | null;
  }) | null;
  howItWorksMd?: string;
  brand?: {
    /** Shown instead of the org name: `merchant` on the public page, the join page title, partner emails. */
    name?: string;
    logoUrl?: string;
    /** Design tokens (`--r-accent`, …) laid over the org theme. */
    theme?: Record<string, string>;
    supportUrl?: string;
    /** Host for this program's links: one of the org's verified domains (link or portal), or this program's own verified link domain (`PUT /v1/programs/{id}/link-domain`). */
    linkDomain?: string;
    /** The org's verified portal domain, used as the join page's canonical host. */
    portalDomain?: string;
    emailFrom?: {
      fromName?: string;
      /** Must be on the org's verified sending domain. */
      fromAddress?: string;
      replyTo?: string;
      logoUrl?: string;
      primaryColor?: string;
    };
  } | null;
  termsUrl?: string | null;
  faqUrl?: string | null;
  supportUrl?: string | null;
  trackingConsent?: ("auto" | "none" | "pending" | "custom" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "tcf" | "gpp" | "gcm") | null;
  landingParams?: {
    code?: string;
    click?: string;
  } | null;
  notificationEmails?: {
    enabled?: boolean;
    disabled?: Array<"*" | "payout_sent" | "invitation_received" | "partner_approved" | "contract_sent" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved">;
  };
  trafficSources?: {
    allowed: Array<"content" | "social" | "email" | "paid_search" | "paid_social" | "display" | "coupon" | "cashback" | "incentivized" | "sub_network" | "mobile_app">;
    notes?: string;
  };
  exclusiveWith?: Array<string>;
  priority?: number;
  allowedRange?: {
    minBps: number;
    maxBps: number;
  } | null;
  attributionScope?: "customer" | "payment";
  productMatch?: "optional" | "required";
  payoutTaxFormPolicy?: ("required" | "delegated") | null;
  recordCountry?: boolean;
  merchantCreditBps?: number;
  clawbackPaidReversals?: boolean;
  payouts?: "runs" | "external";
  settings?: {
    publicHandle?: string | null;
    publicPage?: {
      pitch?: string;
      autoApprove?: boolean;
      noindex?: boolean;
    };
    probabilisticPolicy?: "auto" | "review" | "off";
    selfReferralPolicy?: "review" | "reject";
    splitCommissions?: boolean;
    utmTemplate?: Record<string, string>;
    allowPaidSearch?: boolean;
    challengeLinks?: boolean;
    settlement?: "payout" | "merchant_credit";
    creditRate?: {
      amountMinor: number;
      currency: string;
    } | null;
    payPerCall?: {
      enabled?: boolean;
      amountMinor?: number;
      currency?: string;
      minDurationSec?: number;
      dedupeHours?: number;
      forwardTo?: string | null;
    };
    caps?: {
      conversionsPerDay?: number;
      conversionsPerMonth?: number;
      commissionPerMonthMinor?: number;
      currency?: string;
    };
    countries?: {
      allow?: Array<string>;
      block?: Array<string>;
    };
    cartWindowDays?: number;
    storefronts?: {
      enabled: boolean;
    };
    signupPaymentGraceMinutes?: number;
    riskPolicy?: {
      holdBotScore?: number;
      holdRiskScore?: number;
      holdHighRiskLevel?: boolean;
      holdDisposableEmail?: boolean;
      holdVelocity?: number;
      holdUnverifiedEmail?: boolean;
      holdSelfReferral?: boolean;
      /** A payment from a customer whose account (customerCreatedAt, sent on associate or on the payment event metadata) is younger than this at the payment time is held or voided, see minCustomerAgeAction. */
      minCustomerAgeDays?: number;
      /** `hold` (default): the commission line is earned but held until you approve it. `void`: earns nothing. */
      minCustomerAgeAction?: "hold" | "void";
      /** When set, a payment that is the customer's first on record (no earlier paid invoice) is held or voided. */
      requirePriorPayment?: "hold" | "void";
    };
    widget?: {
      autoEnroll?: boolean;
      destinationUrl?: string | null;
    };
    mobileApp?: ({
      ios?: {
        teamId: string;
        bundleId: string;
      } | null;
      android?: {
        packageName: string;
        sha256CertFingerprints: Array<string>;
      } | null;
    }) | null;
    howItWorksMd?: string;
    brand?: {
      /** Shown instead of the org name: `merchant` on the public page, the join page title, partner emails. */
      name?: string;
      logoUrl?: string;
      /** Design tokens (`--r-accent`, …) laid over the org theme. */
      theme?: Record<string, string>;
      supportUrl?: string;
      /** Host for this program's links: one of the org's verified domains (link or portal), or this program's own verified link domain (`PUT /v1/programs/{id}/link-domain`). */
      linkDomain?: string;
      /** The org's verified portal domain, used as the join page's canonical host. */
      portalDomain?: string;
      emailFrom?: {
        fromName?: string;
        /** Must be on the org's verified sending domain. */
        fromAddress?: string;
        replyTo?: string;
        logoUrl?: string;
        primaryColor?: string;
      };
    } | null;
    termsUrl?: string | null;
    faqUrl?: string | null;
    supportUrl?: string | null;
    trackingConsent?: ("auto" | "none" | "pending" | "custom" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "tcf" | "gpp" | "gcm") | null;
    landingParams?: {
      code?: string;
      click?: string;
    } | null;
    notificationEmails?: {
      enabled?: boolean;
      disabled?: Array<"*" | "payout_sent" | "invitation_received" | "partner_approved" | "contract_sent" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved">;
    };
    trafficSources?: {
      allowed: Array<"content" | "social" | "email" | "paid_search" | "paid_social" | "display" | "coupon" | "cashback" | "incentivized" | "sub_network" | "mobile_app">;
      notes?: string;
    };
    exclusiveWith?: Array<string>;
    priority?: number;
    allowedRange?: {
      minBps: number;
      maxBps: number;
    } | null;
    attributionScope?: "customer" | "payment";
    productMatch?: "optional" | "required";
    payoutTaxFormPolicy?: ("required" | "delegated") | null;
    recordCountry?: boolean;
    merchantCreditBps?: number;
    clawbackPaidReversals?: boolean;
    payouts?: "runs" | "external";
  };
  destinationUrl?: string;
  externalRef?: string | null;
};

/** DELETE /v1/programs/{id}: Erase a program's people and archive it */
export type DeleteProgramsIdQuery = {
  erase: string;
};

/** GET /v1/programs/{id}/doctor-context: Read the org settings a program uses (doctor) */

/** PUT /v1/programs/by-external-ref/{ref}: Upsert a program by external ref */
export type PutProgramsByExternalRefRefBody = {
  name?: string;
  slug?: string;
  attributionModel?: "last_click" | "first_click" | "position_based" | "time_decay";
  cookieWindowDays?: number;
  signupToConversionDays?: number;
  termsMd?: string;
  status?: "draft" | "active" | "paused" | "archived";
  publicHandle?: string | null;
  publicPage?: {
    pitch?: string;
    autoApprove?: boolean;
    noindex?: boolean;
  };
  probabilisticPolicy?: "auto" | "review" | "off";
  selfReferralPolicy?: "review" | "reject";
  splitCommissions?: boolean;
  utmTemplate?: Record<string, string>;
  allowPaidSearch?: boolean;
  challengeLinks?: boolean;
  settlement?: "payout" | "merchant_credit";
  creditRate?: {
    amountMinor: number;
    currency: string;
  } | null;
  payPerCall?: {
    enabled?: boolean;
    amountMinor?: number;
    currency?: string;
    minDurationSec?: number;
    dedupeHours?: number;
    forwardTo?: string | null;
  };
  caps?: {
    conversionsPerDay?: number;
    conversionsPerMonth?: number;
    commissionPerMonthMinor?: number;
    currency?: string;
  };
  countries?: {
    allow?: Array<string>;
    block?: Array<string>;
  };
  cartWindowDays?: number;
  storefronts?: {
    enabled: boolean;
  };
  signupPaymentGraceMinutes?: number;
  riskPolicy?: {
    holdBotScore?: number;
    holdRiskScore?: number;
    holdHighRiskLevel?: boolean;
    holdDisposableEmail?: boolean;
    holdVelocity?: number;
    holdUnverifiedEmail?: boolean;
    holdSelfReferral?: boolean;
    /** A payment from a customer whose account (customerCreatedAt, sent on associate or on the payment event metadata) is younger than this at the payment time is held or voided, see minCustomerAgeAction. */
    minCustomerAgeDays?: number;
    /** `hold` (default): the commission line is earned but held until you approve it. `void`: earns nothing. */
    minCustomerAgeAction?: "hold" | "void";
    /** When set, a payment that is the customer's first on record (no earlier paid invoice) is held or voided. */
    requirePriorPayment?: "hold" | "void";
  };
  widget?: {
    autoEnroll?: boolean;
    destinationUrl?: string | null;
  };
  mobileApp?: ({
    ios?: {
      teamId: string;
      bundleId: string;
    } | null;
    android?: {
      packageName: string;
      sha256CertFingerprints: Array<string>;
    } | null;
  }) | null;
  howItWorksMd?: string;
  brand?: {
    /** Shown instead of the org name: `merchant` on the public page, the join page title, partner emails. */
    name?: string;
    logoUrl?: string;
    /** Design tokens (`--r-accent`, …) laid over the org theme. */
    theme?: Record<string, string>;
    supportUrl?: string;
    /** Host for this program's links: one of the org's verified domains (link or portal), or this program's own verified link domain (`PUT /v1/programs/{id}/link-domain`). */
    linkDomain?: string;
    /** The org's verified portal domain, used as the join page's canonical host. */
    portalDomain?: string;
    emailFrom?: {
      fromName?: string;
      /** Must be on the org's verified sending domain. */
      fromAddress?: string;
      replyTo?: string;
      logoUrl?: string;
      primaryColor?: string;
    };
  } | null;
  termsUrl?: string | null;
  faqUrl?: string | null;
  supportUrl?: string | null;
  trackingConsent?: ("auto" | "none" | "pending" | "custom" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "tcf" | "gpp" | "gcm") | null;
  landingParams?: {
    code?: string;
    click?: string;
  } | null;
  notificationEmails?: {
    enabled?: boolean;
    disabled?: Array<"*" | "payout_sent" | "invitation_received" | "partner_approved" | "contract_sent" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved">;
  };
  trafficSources?: {
    allowed: Array<"content" | "social" | "email" | "paid_search" | "paid_social" | "display" | "coupon" | "cashback" | "incentivized" | "sub_network" | "mobile_app">;
    notes?: string;
  };
  exclusiveWith?: Array<string>;
  priority?: number;
  allowedRange?: {
    minBps: number;
    maxBps: number;
  } | null;
  attributionScope?: "customer" | "payment";
  productMatch?: "optional" | "required";
  payoutTaxFormPolicy?: ("required" | "delegated") | null;
  recordCountry?: boolean;
  merchantCreditBps?: number;
  clawbackPaidReversals?: boolean;
  payouts?: "runs" | "external";
  settings?: {
    publicHandle?: string | null;
    publicPage?: {
      pitch?: string;
      autoApprove?: boolean;
      noindex?: boolean;
    };
    probabilisticPolicy?: "auto" | "review" | "off";
    selfReferralPolicy?: "review" | "reject";
    splitCommissions?: boolean;
    utmTemplate?: Record<string, string>;
    allowPaidSearch?: boolean;
    challengeLinks?: boolean;
    settlement?: "payout" | "merchant_credit";
    creditRate?: {
      amountMinor: number;
      currency: string;
    } | null;
    payPerCall?: {
      enabled?: boolean;
      amountMinor?: number;
      currency?: string;
      minDurationSec?: number;
      dedupeHours?: number;
      forwardTo?: string | null;
    };
    caps?: {
      conversionsPerDay?: number;
      conversionsPerMonth?: number;
      commissionPerMonthMinor?: number;
      currency?: string;
    };
    countries?: {
      allow?: Array<string>;
      block?: Array<string>;
    };
    cartWindowDays?: number;
    storefronts?: {
      enabled: boolean;
    };
    signupPaymentGraceMinutes?: number;
    riskPolicy?: {
      holdBotScore?: number;
      holdRiskScore?: number;
      holdHighRiskLevel?: boolean;
      holdDisposableEmail?: boolean;
      holdVelocity?: number;
      holdUnverifiedEmail?: boolean;
      holdSelfReferral?: boolean;
      /** A payment from a customer whose account (customerCreatedAt, sent on associate or on the payment event metadata) is younger than this at the payment time is held or voided, see minCustomerAgeAction. */
      minCustomerAgeDays?: number;
      /** `hold` (default): the commission line is earned but held until you approve it. `void`: earns nothing. */
      minCustomerAgeAction?: "hold" | "void";
      /** When set, a payment that is the customer's first on record (no earlier paid invoice) is held or voided. */
      requirePriorPayment?: "hold" | "void";
    };
    widget?: {
      autoEnroll?: boolean;
      destinationUrl?: string | null;
    };
    mobileApp?: ({
      ios?: {
        teamId: string;
        bundleId: string;
      } | null;
      android?: {
        packageName: string;
        sha256CertFingerprints: Array<string>;
      } | null;
    }) | null;
    howItWorksMd?: string;
    brand?: {
      /** Shown instead of the org name: `merchant` on the public page, the join page title, partner emails. */
      name?: string;
      logoUrl?: string;
      /** Design tokens (`--r-accent`, …) laid over the org theme. */
      theme?: Record<string, string>;
      supportUrl?: string;
      /** Host for this program's links: one of the org's verified domains (link or portal), or this program's own verified link domain (`PUT /v1/programs/{id}/link-domain`). */
      linkDomain?: string;
      /** The org's verified portal domain, used as the join page's canonical host. */
      portalDomain?: string;
      emailFrom?: {
        fromName?: string;
        /** Must be on the org's verified sending domain. */
        fromAddress?: string;
        replyTo?: string;
        logoUrl?: string;
        primaryColor?: string;
      };
    } | null;
    termsUrl?: string | null;
    faqUrl?: string | null;
    supportUrl?: string | null;
    trackingConsent?: ("auto" | "none" | "pending" | "custom" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "tcf" | "gpp" | "gcm") | null;
    landingParams?: {
      code?: string;
      click?: string;
    } | null;
    notificationEmails?: {
      enabled?: boolean;
      disabled?: Array<"*" | "payout_sent" | "invitation_received" | "partner_approved" | "contract_sent" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved">;
    };
    trafficSources?: {
      allowed: Array<"content" | "social" | "email" | "paid_search" | "paid_social" | "display" | "coupon" | "cashback" | "incentivized" | "sub_network" | "mobile_app">;
      notes?: string;
    };
    exclusiveWith?: Array<string>;
    priority?: number;
    allowedRange?: {
      minBps: number;
      maxBps: number;
    } | null;
    attributionScope?: "customer" | "payment";
    productMatch?: "optional" | "required";
    payoutTaxFormPolicy?: ("required" | "delegated") | null;
    recordCountry?: boolean;
    merchantCreditBps?: number;
    clawbackPaidReversals?: boolean;
    payouts?: "runs" | "external";
  };
  destinationUrl?: string;
  commissionRule?: {
    config: {
      base: {
        kind: "percent";
        bps: number;
      } | {
        kind: "fixed";
        amountMinor: number;
        currency: string;
      };
      appliesTo?: "gross" | "net_of_tax" | "net_of_fees";
      recurring?: {
        type: "one_time";
      } | {
        type: "lifetime";
      } | {
        type: "first_earning_payment_after_referral";
      } | {
        type: "months";
        months: number;
      };
      holdDays?: number;
      capPerReferral?: {
        amountMinor: number;
        currency: string;
      };
      capPerPayment?: {
        amountMinor: number;
        currency: string;
      };
      draft?: boolean;
      rounding?: "half_even" | "floor";
      conditions?: {
        countries?: Array<string>;
        excludeCountries?: Array<string>;
        metadata?: Array<{
          key: string;
          equals?: string | number | boolean;
          in?: Array<string | number | boolean>;
        }>;
      };
      overrides?: Array<{
        match: {
          partnerId?: string;
          linkId?: string;
          productRef?: string;
          countries?: Array<string>;
          metadata?: Array<{
            key: string;
            equals?: string | number | boolean;
            in?: Array<string | number | boolean>;
          }>;
        };
        base: {
          kind: "percent";
          bps: number;
        } | {
          kind: "fixed";
          amountMinor: number;
          currency: string;
        };
      }>;
      tiers?: Array<{
        minCustomers: number;
        bps: number;
      }>;
      bounties?: Array<{
        event: string;
        amountMinor: number;
        currency: string;
      }>;
      subAffiliate?: {
        levels: number;
        ratesBps: Array<number>;
      };
      rateCard?: {
        rates: Record<string, number>;
        defaultBps?: number;
        exclude?: Array<string>;
        productCategories?: Record<string, string>;
        indirectBps?: number;
      };
      bonuses?: Array<{
        thresholdMinor: number;
        amountMinor: number;
        currency: string;
        period: "month";
      }>;
      newVsExpansion?: {
        newBps: number;
        expansionBps: number;
      };
    };
    /** When this version takes effect (ISO 8601). Payments are rated by the version in force at their occurredAt; until then /terms shows it as `upcoming`. Omit for in force once published. */
    effectiveAt?: string;
  };
  billing?: {
    provider: "generic";
  };
};

/** POST /v1/programs/{id}/referrers: Make a user a referrer */
export type PostProgramsIdReferrersBody = {
  externalRef: string;
  email?: string;
  name?: string;
  code?: string;
};

/** POST /v1/programs/{id}/enrollments: Enroll a partner */
export type PostProgramsIdEnrollmentsBody = {
  partnerId: string;
  externalRef?: string;
  mint?: {
    coupon?: boolean;
    link?: {
      destinationUrl?: string;
    };
  };
};

/** GET /v1/programs/{id}/enrollments: List program enrollments */
export type GetProgramsIdEnrollmentsQuery = {
  status?: "applied" | "approved" | "rejected" | "removed" | "suspended";
  partnerId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/programs/{id}/enrollments/{enrollmentId}/approve: Approve an application */

/** POST /v1/programs/{id}/enrollments/{enrollmentId}/reject: Reject an application */

/** POST /v1/programs/{id}/enrollments/{enrollmentId}/suspend: Suspend a partner in one program */

/** POST /v1/programs/{id}/enrollments/{enrollmentId}/reinstate: Reinstate a suspended partner */

/** GET /v1/programs/{id}/partners: List a program's partners */
export type GetProgramsIdPartnersQuery = {
  include?: string;
  status?: "applied" | "approved" | "rejected" | "removed" | "suspended";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/programs/{id}/applications: Apply on behalf of a person */
export type PostProgramsIdApplicationsBody = {
  email: string;
  name?: string;
  note?: string;
};

/** POST /v1/programs/{id}/store-setup: Set up a store in one call */
export type PostProgramsIdStoreSetupBody = {
  provider: "shopify" | "woocommerce" | "bigcommerce";
  shop?: string;
  storeUrl?: string;
  credentials: Record<string, string>;
  rateCardPreset?: "general_retail" | "none";
};

/** GET /v1/programs/{id}/store-setup: Get the store setup checklist */

/** POST /v1/partners: Create a partner */
export type PostPartnersBody = {
  email: string;
  displayName?: string;
  tags?: Array<string>;
  notes?: string;
  externalRef?: string;
  upsert?: boolean;
};

/** GET /v1/partners: List partners */
export type GetPartnersQuery = {
  email?: string;
  externalRef?: string;
  programId?: string;
  status?: "active" | "suspended" | "banned" | "archived";
  includeArchived?: "true" | "false";
  include?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partners/{id}: Get a partner */
export type GetPartnersIdQuery = {
  programId?: string;
};

/** PATCH /v1/partners/{id}: Update a partner */
export type PatchPartnersIdBody = {
  displayName?: string;
  status?: "active" | "suspended" | "banned" | "archived";
  tags?: Array<string>;
  notes?: string;
  externalRef?: string | null;
};
export type PatchPartnersIdResponse = Partner;

/** DELETE /v1/partners/{id}: Delete a partner */

/** GET /v1/partners/{id}/enrollments: List a partner's enrollments */
export type GetPartnersIdEnrollmentsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/programs/{id}/graph: Get the referral tree */
export type GetProgramsIdGraphQuery = {
  root: string;
  depth?: number;
};

/** POST /v1/api-keys: Create an API key */
export type PostApiKeysBody = {
  name: string;
  scopes?: Array<"admin" | "api_keys:mint" | "programs:create" | "full" | "read" | "connections:read" | "connections:write" | "programs:read" | "programs:write" | "partners:read" | "partners:write" | "links:read" | "links:write" | "events:read" | "events:write" | "referrals:read" | "referrals:write" | "commissions:read" | "commissions:write" | "payouts:read" | "payouts:write" | "billing:read" | "billing:write" | "webhooks:read" | "webhooks:write" | "analytics:read" | "analytics:write" | "fraud:read" | "fraud:write" | "privacy:read" | "privacy:write" | "team:read" | "team:write" | "org:read" | "org:write" | "integrations:read" | "integrations:write" | "growth:read" | "growth:write" | "audit:read" | "audit:write">;
  publishable?: boolean;
  allowedOrigins?: Array<string>;
  apiVersion?: string;
  mode?: "live" | "test" | "both";
  owner?: string;
  expiresInDays?: number;
  expiresAt?: string;
  programIds?: Array<string>;
};
export type PostApiKeysQuery = {
  dryRun?: "0" | "1" | "true" | "false";
};

/** GET /v1/api-keys: List API keys */
export type GetApiKeysQuery = {
  mode?: "live" | "test" | "both";
  owner?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/api-keys/{id}: Get an API key */
export type GetApiKeysIdResponse = ApiKey;

/** PATCH /v1/api-keys/{id}: Update an API key */
export type PatchApiKeysIdBody = {
  name?: string;
  scopes?: Array<"admin" | "api_keys:mint" | "programs:create" | "full" | "read" | "connections:read" | "connections:write" | "programs:read" | "programs:write" | "partners:read" | "partners:write" | "links:read" | "links:write" | "events:read" | "events:write" | "referrals:read" | "referrals:write" | "commissions:read" | "commissions:write" | "payouts:read" | "payouts:write" | "billing:read" | "billing:write" | "webhooks:read" | "webhooks:write" | "analytics:read" | "analytics:write" | "fraud:read" | "fraud:write" | "privacy:read" | "privacy:write" | "team:read" | "team:write" | "org:read" | "org:write" | "integrations:read" | "integrations:write" | "growth:read" | "growth:write" | "audit:read" | "audit:write">;
  apiVersion?: string;
  owner?: string | null;
  expiresInDays?: number | null;
  expiresAt?: string | null;
  programIds?: Array<string> | null;
};

/** DELETE /v1/api-keys/{id}: Revoke an API key */
export type DeleteApiKeysIdQuery = {
  cascade?: "true" | "false";
  pair?: "true" | "false";
};

/** POST /v1/api-keys/{id}/rotate: Rotate an API key */
export type PostApiKeysIdRotateBody = {
  graceHours?: number;
};

/** GET /v1/audit-logs: List audit log entries */
export type GetAuditLogsQuery = {
  actor?: string;
  actorType?: string;
  action?: string;
  subjectType?: string;
  subjectId?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
};

/** GET /v1/test_clock: Get the test clock */

/** POST /v1/test_clock/advance: Advance the test clock */
export type PostTestClockAdvanceBody = {
  seconds: number;
};

/** POST /v1/test-mode/purge: Purge test data */
export type PostTestModePurgeBody = {
  /** Only this program's referrals, links, enrollments and partners only it has; omit for the whole test org. */
  programId?: string;
};

/** GET /v1/test/emails: List captured test emails */
export type GetTestEmailsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/cli/device-codes: Start a CLI sign-in */
export type PostCliDeviceCodesBody = {
  clientName?: string;
};

/** POST /v1/cli/device-codes/token: Poll a CLI sign-in */
export type PostCliDeviceCodesTokenBody = {
  deviceCode: string;
};

/** GET /v1/cli/device-codes/{userCode}: Get a pending CLI sign-in */

/** POST /v1/cli/device-codes/{userCode}/approve: Approve a CLI sign-in */
export type PostCliDeviceCodesUserCodeApproveBody = {
  access?: "full" | "read" | "cli";
  name?: string;
  programIds?: Array<string>;
};

/** POST /v1/cli/device-codes/{userCode}/deny: Deny a CLI sign-in */
export type PostCliDeviceCodesUserCodeDenyResponse = Ok;

/** POST /v1/cli/listeners: Open a CLI event listener */
export type PostCliListenersBody = {
  topics?: Array<string>;
  forwardTo?: string;
};

/** GET /v1/cli/listeners/{id}/events: Receive listener events */
export type GetCliListenersIdEventsQuery = {
  wait?: number;
};

/** DELETE /v1/cli/listeners/{id}: Close a CLI listener */
export type DeleteCliListenersIdResponse = Ok;

/** POST /v1/cli/trigger: Send a test event */
export type PostCliTriggerBody = {
  topic: string;
  data?: Record<string, unknown>;
};

/** GET /v1/cli/topics: List triggerable topics */

/** GET /v1/cli/logs: Tail the request log */
export type GetCliLogsQuery = {
  after?: number;
  wait?: number;
  limit?: number;
};

/** POST /v1/links: Create a tracked link */
export type PostLinksBody = {
  programId: string;
  partnerId: string;
  code?: string;
  destinationUrl: string;
  /** The product (id or sku) the link points to; on a rate card rule it is the direct product, anything else bought is indirect. */
  productRef?: string | null;
  /** A name for the link, shown in the dashboard. */
  label?: string | null;
  /** A disabled link answers 404 on /go and is ignored by ?via= and associate; its history stays. */
  status?: "active" | "disabled";
  /** Attribution window for clicks on this link, in days; overrides the program's. null = the program's. */
  cookieWindowDays?: number | null;
  commission?: {
    base: {
      kind: "percent";
      bps: number;
    };
  } | null;
  conditions?: ({
    countries?: Array<string>;
    excludeCountries?: Array<string>;
    metadata?: Array<{
      key: string;
      equals?: string | number | boolean;
      in?: Array<string | number | boolean>;
    }>;
  }) | null;
};
export type PostLinksResponse = CreatedLink;

/** GET /v1/links: List links */
export type GetLinksQuery = {
  programId?: string;
  partnerId?: string;
  code?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PATCH /v1/links/{id}: Update a link */
export type PatchLinksIdBody = {
  destinationUrl?: string;
  code?: string;
  productRef?: string | null;
  label?: string | null;
  status?: "active" | "disabled";
  cookieWindowDays?: number | null;
  commission?: {
    base: {
      kind: "percent";
      bps: number;
    };
  } | null;
  conditions?: ({
    countries?: Array<string>;
    excludeCountries?: Array<string>;
    metadata?: Array<{
      key: string;
      equals?: string | number | boolean;
      in?: Array<string | number | boolean>;
    }>;
  }) | null;
};
export type PatchLinksIdResponse = Link;

/** POST /v1/programs/{id}/links/repoint: Repoint a program's links */
export type PostProgramsIdLinksRepointBody = {
  /** The destination to move links off (exact match). */
  from: string;
  to: string;
};

/** POST /v1/links/repoint: Repoint links across programs */
export type PostLinksRepointBody = {
  /** The destination, or the start of destinations (a host, a path), to move links off. */
  from: string;
  /** What replaces `from`; the rest of each URL is kept. */
  to: string;
  /** `key`: every program the calling API key created. `{programIds}`: those programs. */
  scope: "key" | {
    programIds: Array<string>;
  };
  /** Count what would move; write nothing. */
  dryRun?: boolean;
};

/** GET /v1/links/{id}/timeseries: A link's daily activity */
export type GetLinksIdTimeseriesQuery = {
  days?: number;
};
export type GetLinksIdTimeseriesResponse = LinkTimeseries;

/** GET /v1/links/{id}/qr: Get a link's QR code */
export type GetLinksIdQrResponse = string;

/** POST /v1/coupons: Create a coupon code */
export type PostCouponsBody = {
  programId: string;
  partnerId: string;
  code: string;
  label?: string | null;
  /** A disabled coupon is ignored at checkout attribution; its history stays. */
  status?: "active" | "disabled";
};

/** GET /v1/coupons: List coupon codes */
export type GetCouponsQuery = {
  programId?: string;
  partnerId?: string;
  code?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PATCH /v1/coupons/{id}: Update a coupon code */
export type PatchCouponsIdBody = {
  label?: string | null;
  status?: "active" | "disabled";
};
export type PatchCouponsIdResponse = Coupon;

/** POST /v1/widget/tokens: Mint a referral widget token */
export type PostWidgetTokensBody = {
  programId: string;
  customerRef?: string;
  partnerExternalRef?: string;
  email?: string;
  displayName?: string;
  ttlSeconds?: number;
};

/** POST /v1/widget/session: Exchange a user session for a widget token */
export type PostWidgetSessionBody = {
  programId: string;
};
export type PostWidgetSessionResponse = WidgetSession;

/** POST /v1/referrals/associate: Attribute a new customer */
export type PostReferralsAssociateBody = {
  programId: string;
  customerRef: string;
  anonId?: string;
  referralToken?: string;
  couponCode?: string;
  handoffToken?: string;
  emailHash?: string;
  ip?: string;
  ua?: string;
  idempotencyKey?: string;
  customerCreatedAt?: string;
  occurredAt?: string;
  emailDomain?: string;
  consent?: {
    /** The adapter that read it (`onetrust`, `tcf`, `cookiemunch`, …), `custom` for `aff.consent()`, `none`, or `no-cmp`. */
    provider: string;
    state: "granted" | "denied" | "unknown";
    /** When the tracker read it. */
    at?: string;
    /** The CMP's consent record id, when it has one. */
    stamp?: string;
    tcString?: string;
    gppString?: string;
    purposes?: Array<string>;
  };
};
export type PostReferralsAssociateResponse = AssociateResponse;

/** POST /v1/referrals/handoff-tokens: Mint a hand-off token */
export type PostReferralsHandoffTokensBody = {
  anonId?: string;
  clickId?: string;
  /** The referral (link or coupon) code from the landing URL. */
  code?: string;
};
export type PostReferralsHandoffTokensResponse = HandoffToken;

/** GET /v1/referrals: List referrals */
export type GetReferralsQuery = {
  programId?: string;
  partnerId?: string;
  status?: "active" | "pending_review" | "paused" | "void";
  customerRef?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/referrals/{id}: Get a referral */
export type GetReferralsIdResponse = Referral;

/** PATCH /v1/referrals/{id}: Pause or resume a referral */
export type PatchReferralsIdBody = {
  status: "paused" | "active";
};
export type PatchReferralsIdResponse = Referral;

/** GET /v1/referrals/{id}/journey: Get the attribution journey */

/** POST /v1/referrals/{id}/void: Void a referral */
export type PostReferralsIdVoidResponse = Referral;

/** POST /v1/referrals/{id}/reassign: Reassign a referral */
export type PostReferralsIdReassignBody = {
  partnerId: string;
};
export type PostReferralsIdReassignResponse = Referral;

/** POST /v1/referrals/{id}/approve: Approve a held referral */
export type PostReferralsIdApproveResponse = Referral;

/** POST /v1/attribution/replay: Replay attribution */
export type PostAttributionReplayBody = {
  programId: string;
};

/** POST /v1/track/events: Track an event */
export type PostTrackEventsBody = {
  programId: string;
  partnerId: string;
  linkId?: string;
  url?: string;
  anonId?: string;
  ip?: string;
  ua?: string;
  type: "click";
  customerRef?: string;
  productRef?: string;
  /** Alias of `productRef`: the product id used in billing `lines[].productId`, so product reports count this click without a synced catalog. */
  productId?: string;
  /** The partner's sub-ID, same rules as `?sub=`; kept with the click and its referral, and grouped by in sub-ID reports. */
  subId?: string;
  kind?: string;
  metadata?: Record<string, unknown>;
  occurredAt?: string;
  /** An opaque third-party visit token (printable ASCII, at most 512 characters) stored beside the click. */
  visitToken?: string;
} | {
  programId: string;
  partnerId: string;
  linkId?: string;
  url?: string;
  anonId?: string;
  ip?: string;
  ua?: string;
  type: "custom";
} | {
  type: "event";
  programId: string;
  customerRef: string;
  event: string;
  occurredAt?: string;
  idempotencyKey?: string;
};

/** POST /v1/commission-rules: Publish a commission rule */
export type PostCommissionRulesBody = {
  programId: string;
  config: {
    base: {
      kind: "percent";
      bps: number;
    } | {
      kind: "fixed";
      amountMinor: number;
      currency: string;
    };
    appliesTo?: "gross" | "net_of_tax" | "net_of_fees";
    recurring?: {
      type: "one_time";
    } | {
      type: "lifetime";
    } | {
      type: "first_earning_payment_after_referral";
    } | {
      type: "months";
      months: number;
    };
    holdDays?: number;
    capPerReferral?: {
      amountMinor: number;
      currency: string;
    };
    capPerPayment?: {
      amountMinor: number;
      currency: string;
    };
    draft?: boolean;
    rounding?: "half_even" | "floor";
    conditions?: {
      countries?: Array<string>;
      excludeCountries?: Array<string>;
      metadata?: Array<{
        key: string;
        equals?: string | number | boolean;
        in?: Array<string | number | boolean>;
      }>;
    };
    overrides?: Array<{
      match: {
        partnerId?: string;
        linkId?: string;
        productRef?: string;
        countries?: Array<string>;
        metadata?: Array<{
          key: string;
          equals?: string | number | boolean;
          in?: Array<string | number | boolean>;
        }>;
      };
      base: {
        kind: "percent";
        bps: number;
      } | {
        kind: "fixed";
        amountMinor: number;
        currency: string;
      };
    }>;
    tiers?: Array<{
      minCustomers: number;
      bps: number;
    }>;
    bounties?: Array<{
      event: string;
      amountMinor: number;
      currency: string;
    }>;
    subAffiliate?: {
      levels: number;
      ratesBps: Array<number>;
    };
    rateCard?: {
      rates: Record<string, number>;
      defaultBps?: number;
      exclude?: Array<string>;
      productCategories?: Record<string, string>;
      indirectBps?: number;
    };
    bonuses?: Array<{
      thresholdMinor: number;
      amountMinor: number;
      currency: string;
      period: "month";
    }>;
    newVsExpansion?: {
      newBps: number;
      expansionBps: number;
    };
  };
  /** When this version takes effect (ISO 8601). Payments are rated by the version in force at their occurredAt; until then /terms shows it as `upcoming`. Omit for in force once published. */
  effectiveAt?: string;
};

/** GET /v1/commission-rules: List commission rules */
export type GetCommissionRulesQuery = {
  programId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PUT /v1/programs/{id}/commission-rule: Set a program's commission rule */
export type PutProgramsIdCommissionRuleBody = {
  config: {
    base: {
      kind: "percent";
      bps: number;
    } | {
      kind: "fixed";
      amountMinor: number;
      currency: string;
    };
    appliesTo?: "gross" | "net_of_tax" | "net_of_fees";
    recurring?: {
      type: "one_time";
    } | {
      type: "lifetime";
    } | {
      type: "first_earning_payment_after_referral";
    } | {
      type: "months";
      months: number;
    };
    holdDays?: number;
    capPerReferral?: {
      amountMinor: number;
      currency: string;
    };
    capPerPayment?: {
      amountMinor: number;
      currency: string;
    };
    draft?: boolean;
    rounding?: "half_even" | "floor";
    conditions?: {
      countries?: Array<string>;
      excludeCountries?: Array<string>;
      metadata?: Array<{
        key: string;
        equals?: string | number | boolean;
        in?: Array<string | number | boolean>;
      }>;
    };
    overrides?: Array<{
      match: {
        partnerId?: string;
        linkId?: string;
        productRef?: string;
        countries?: Array<string>;
        metadata?: Array<{
          key: string;
          equals?: string | number | boolean;
          in?: Array<string | number | boolean>;
        }>;
      };
      base: {
        kind: "percent";
        bps: number;
      } | {
        kind: "fixed";
        amountMinor: number;
        currency: string;
      };
    }>;
    tiers?: Array<{
      minCustomers: number;
      bps: number;
    }>;
    bounties?: Array<{
      event: string;
      amountMinor: number;
      currency: string;
    }>;
    subAffiliate?: {
      levels: number;
      ratesBps: Array<number>;
    };
    rateCard?: {
      rates: Record<string, number>;
      defaultBps?: number;
      exclude?: Array<string>;
      productCategories?: Record<string, string>;
      indirectBps?: number;
    };
    bonuses?: Array<{
      thresholdMinor: number;
      amountMinor: number;
      currency: string;
      period: "month";
    }>;
    newVsExpansion?: {
      newBps: number;
      expansionBps: number;
    };
  };
  /** When this version takes effect (ISO 8601). Payments are rated by the version in force at their occurredAt; until then /terms shows it as `upcoming`. Omit for in force once published. */
  effectiveAt?: string;
};

/** GET /v1/programs/{id}/terms: Get a program's terms */
export type GetProgramsIdTermsQuery = {
  locale?: string;
};

/** GET /v1/commissions: List commission ledger events */
export type GetCommissionsQuery = {
  partnerId?: string;
  programId?: string;
  type?: "earned" | "adjusted" | "reversed" | "approved" | "paid";
  referralId?: string;
  customerRef?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/commissions/{id}: Get a commission */
export type GetCommissionsIdResponse = CommissionLine;

/** GET /v1/partners/{id}/balances: Get a partner's balances */
export type GetPartnersIdBalancesQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partners/{id}/stats: Get a partner's stats */
export type GetPartnersIdStatsQuery = {
  programId?: string;
};

/** GET /v1/partners/{id}/summary: Get a partner's referrer summary */
export type GetPartnersIdSummaryQuery = {
  programId: string;
};

/** POST /v1/commissions/approve-due: Approve due commissions */

/** POST /v1/commissions/{id}/hold: Hold a commission until a date */
export type PostCommissionsIdHoldBody = {
  until: string;
};

/** POST /v1/commissions/{id}/approve: Approve a commission now */

/** POST /v1/commissions/{id}/adjust: Adjust a commission */
export type PostCommissionsIdAdjustBody = {
  amountMinor: number;
  memo: string;
  allowNegative?: boolean;
};

/** POST /v1/commissions/{id}/settle: Settle a commission yourself */
export type PostCommissionsIdSettleBody = {
  /** `store_credit`: paid as credit in your product. `external`: paid outside Referalli (you paid the partner directly); `reference` names that payment. */
  method?: "store_credit" | "external";
  reference: string;
  memo?: string;
};
export type PostCommissionsIdSettleResponse = Settlement;

/** POST /v1/commissions/settle: Settle a partner's commissions in bulk */
export type PostCommissionsSettleBody = {
  programId: string;
  partnerId: string;
  /** Only lines earned at or before this time (ISO 8601). */
  upTo?: string;
  /** `store_credit`: paid as credit in your product. `external`: paid outside Referalli (you paid the partner directly); `reference` names that payment. */
  method: "store_credit" | "external";
  /** Your reference for this settlement; a repeat with the same reference records nothing and answers the first result. */
  reference: string;
  memo?: string;
};
export type PostCommissionsSettleResponse = BulkSettlement;

/** POST /v1/billing/connections: Create a billing connection */
export type PostBillingConnectionsBody = {
  provider: "stripe" | "paddle" | "lemonsqueezy" | "polar" | "chargebee" | "shopify" | "generic" | "recurly" | "braintree" | "woocommerce" | "bigcommerce";
  name?: string;
  webhookSecret?: string;
  filter?: {
    metadata?: Record<string, string>;
    metadataKeys?: Array<string>;
    productIds?: Array<string>;
    priceIds?: Array<string>;
    skus?: Array<string>;
  };
  customerRefMetadataKey?: string | null;
  customerRefMetadataKeys?: Array<string>;
  programIds?: Array<string> | null;
  mode?: "direct" | "connect";
  stripeKey?: string;
  creditRail?: {
    enabled?: boolean;
    referrerMatch?: "billing_link" | "metadata" | "email" | "billing_account";
    metadataKey?: string;
    refereeRewards?: boolean;
    balanceCurrency?: string | null;
    createCustomerIfMissing?: {
      metadata?: Record<string, string>;
    } | null;
    waitForCustomer?: boolean;
    programId: string;
  };
  autoRegister?: boolean;
  credentials?: Record<string, string | number | boolean>;
};
export type PostBillingConnectionsResponse = CreatedBillingConnection;

/** GET /v1/billing/connections: List billing connections */
export type GetBillingConnectionsQuery = {
  programId?: string;
  provider?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PUT /v1/billing/connections/{id}/secret: Set the webhook signing secret */
export type PutBillingConnectionsIdSecretBody = {
  webhookSecret: string;
};

/** PUT /v1/billing/connections/{id}/credentials: Set provider API credentials */
export type PutBillingConnectionsIdCredentialsBody = {
  apiKey?: string;
  apiToken?: string;
  storeHash?: string;
  region?: "us" | "eu";
  site?: string;
};

/** GET /v1/billing/connections/{id}: Get a billing connection */
export type GetBillingConnectionsIdResponse = BillingConnection;

/** PATCH /v1/billing/connections/{id}: Update a billing connection */
export type PatchBillingConnectionsIdBody = {
  status?: "active" | "paused";
  name?: string;
  filter?: {
    metadata?: Record<string, string>;
    metadataKeys?: Array<string>;
    productIds?: Array<string>;
    priceIds?: Array<string>;
    skus?: Array<string>;
  } | null;
  customerRefMetadataKey?: string | null;
  customerRefMetadataKeys?: Array<string>;
  programIds?: Array<string> | null;
  maxAmountMinor?: number | null;
  mode?: "direct" | "connect";
};
export type PatchBillingConnectionsIdResponse = BillingConnection;

/** DELETE /v1/billing/connections/{id}: Delete a billing connection */

/** PUT /v1/programs/{id}/stripe-connect-account: Map a Stripe connected account to a program */
export type PutProgramsIdStripeConnectAccountBody = {
  accountId: string;
};

/** DELETE /v1/programs/{id}/stripe-connect-account: Remove a program's Stripe connected account */

/** POST /v1/billing/connections/{id}/events: Send events to a generic connection */
export type PostBillingConnectionsIdEventsBody = {
  events: Array<GenericBillingEvent>;
};
export type PostBillingConnectionsIdEventsQuery = {
  dryRun?: "0" | "1" | "true" | "false";
};

/** POST /v1/billing/connections/{id}/stripe-forward: Forward a Stripe event to a generic connection */
export type PostBillingConnectionsIdStripeForwardBody = {
  id: string;
  type: string;
  created: number;
  data: {
    object: Record<string, unknown>;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};
export type PostBillingConnectionsIdStripeForwardQuery = {
  dryRun?: "0" | "1" | "true" | "false";
};
export type PostBillingConnectionsIdStripeForwardResponse = PostBillingConnectionsIdEventsResponse;

/** PUT /v1/billing/accounts/{accountRef}/owner: Set a billing account's owner */
export type PutBillingAccountsAccountRefOwnerBody = {
  ownerCustomerRef?: string;
  previousAccountRef?: string;
};

/** DELETE /v1/billing/accounts/{accountRef}: Delete a billing account */
export type DeleteBillingAccountsAccountRefResponse = PutBillingAccountsAccountRefOwnerResponse;

/** GET /v1/billing/accounts/{accountRef}: Get a billing account's owner */

/** PUT /v1/billing/connections/{id}/value-mapping: Set the value mapping */
export type PutBillingConnectionsIdValueMappingBody = {
  cash?: string;
  creditApplied?: string;
  discount?: string;
  cost?: string;
  productRef?: string;
  unit: "minor" | "major";
};

/** POST /v1/billing/connections/{id}/value-mapping/preview: Preview the value mapping */
export type PostBillingConnectionsIdValueMappingPreviewBody = {
  payload: unknown;
  currency?: string;
  mapping?: {
    cash?: string;
    creditApplied?: string;
    discount?: string;
    cost?: string;
    productRef?: string;
    unit: "minor" | "major";
  };
};
export type PostBillingConnectionsIdValueMappingPreviewResponse = ValueMappingPreview;

/** POST /v1/billing/connections/{id}/rotate-secret: Rotate the webhook signing secret */
export type PostBillingConnectionsIdRotateSecretBody = {
  graceHours?: number;
};

/** GET /v1/billing/events: List billing events */
export type GetBillingEventsQuery = {
  customerRef?: string;
  status?: "processed" | "ignored_by_filter" | "parked" | "held";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/billing/events/{id}/release: Release a held payment */

/** GET /v1/billing/internal-customers: List internal customers */
export type GetBillingInternalCustomersResponse = Array<InternalCustomer>;

/** POST /v1/billing/internal-customers: Add an internal customer */
export type PostBillingInternalCustomersBody = {
  customerRef: string;
  note?: string;
};

/** DELETE /v1/billing/internal-customers/{customerRef}: Remove an internal customer */
export type DeleteBillingInternalCustomersCustomerRefResponse = Ok;

/** PUT /v1/partners/{id}/payout-profile: Set a partner's payout profile */
export type PutPartnersIdPayoutProfileBody = {
  method: "paypal" | "wise" | "stripe_connect" | "ach" | "crypto" | "payoneer" | "tremendous" | "csv";
  details?: Record<string, unknown>;
  payoutCurrency?: string;
  minThresholdMinor?: number;
};

/** GET /v1/partners/{id}/payout-profile: Get a partner's payout profile */
export type GetPartnersIdPayoutProfileResponse = PayoutProfile;

/** PATCH /v1/partners/{id}/payout-profile: Change a partner's payout threshold */
export type PatchPartnersIdPayoutProfileBody = {
  minThresholdMinor: number;
};

/** POST /v1/partners/{id}/tax-form: Record a partner's tax form */
export type PostPartnersIdTaxFormBody = {
  type: "w9" | "w8ben" | "w8bene";
  data: unknown;
};
export type PostPartnersIdTaxFormResponse = Ok;

/** POST /v1/payout-runs: Create a payout run */
export type PostPayoutRunsBody = {
  /** Only pay lines from these programs. */
  programIds?: Array<string>;
  /** Build the run and roll it back: the planned payouts, nothing stored, no events. */
  dryRun?: boolean;
};
export type PostPayoutRunsResponse = PayoutRunCreated;

/** GET /v1/payout-runs: List payout runs */
export type GetPayoutRunsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/payout-runs/{id}/execute: Execute a payout run */

/** POST /v1/payout-runs/{id}/cancel: Cancel a payout run */

/** GET /v1/payouts: List payouts */
export type GetPayoutsQuery = {
  partnerId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partners/{id}/clawbacks: List a partner's clawbacks */

/** POST /v1/payouts/{id}/status: Record a failure or reversal of an imported payout */
export type PostPayoutsIdStatusBody = {
  status: "failed" | "reversed";
  reason?: string;
};

/** GET /v1/tax/1099: Export 1099-NEC data */
export type GetTax1099Query = {
  year: number;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/fx-rates: Record an FX rate */
export type PostFxRatesBody = {
  base: string;
  quote: string;
  rate: string | number;
  effectiveAt?: string;
};
export type PostFxRatesResponse = FxRate;

/** GET /v1/fx-rates: List FX rates */
export type GetFxRatesQuery = {
  base?: string;
  quote?: string;
  "effectiveAt[gte]"?: string;
  "effectiveAt[lte]"?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/org/fx-feed: Get the FX feed setting */

/** PUT /v1/org/fx-feed: Turn the FX feed on or off */
export type PutOrgFxFeedBody = {
  enabled: boolean;
};

/** POST /v1/fx-rates/sync: Sync the FX feed now */

/** POST /v1/fx-rates/clear-override: Clear a manual FX rate */
export type PostFxRatesClearOverrideBody = {
  base: string;
  quote: string;
};

/** GET /v1/payout-connections: List payout provider connections */
export type GetPayoutConnectionsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PUT /v1/payout-connections/{provider}: Connect a payout provider */
export type PutPayoutConnectionsProviderBody = ({
  fromBillingConnectionId: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
}) | ({
  clientId: string;
  secret: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
}) | ({
  secretKey: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
}) | ({
  apiKey: string;
  walletId: string;
  defaultChain?: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
}) | ({
  apiToken: string;
  profileId: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
}) | ({
  clientId: string;
  secret: string;
  programId: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
}) | ({
  apiKey: string;
  fundingSourceId: string;
  campaignId?: string;
  env?: "sandbox" | "live";
  /** Fund only these programs' payouts from this account (a program-bound connection). Omitted: the org-wide connection for this provider. */
  programIds?: Array<string>;
});
export type PutPayoutConnectionsProviderQuery = {
  programIds?: string;
};

/** DELETE /v1/payout-connections/{provider}: Disconnect a payout provider */
export type DeletePayoutConnectionsProviderQuery = {
  id?: string;
};

/** POST /v1/fraud/invalid-traffic/scan: Scan for invalid traffic */
export type PostFraudInvalidTrafficScanBody = {
  windowHours?: number;
};

/** GET /v1/fraud/cases: List fraud cases */
export type GetFraudCasesQuery = {
  status?: "open" | "dismissed" | "actioned";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/fraud/cases/{id}/resolve: Resolve a fraud case */
export type PostFraudCasesIdResolveBody = {
  action: "dismiss" | "void_referral" | "suspend_partner" | "ban_partner";
};
export type PostFraudCasesIdResolveResponse = Ok;

/** GET /v1/partners/{id}/quality: Get a partner's quality score */

/** POST /v1/quality/recompute: Recompute quality scores */

/** POST /v1/fraud/detect-rings: Detect referral rings */

/** GET /v1/reports/filtered-clicks: Report filtered clicks */
export type GetReportsFilteredClicksQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/analytics/overview: Get the funnel overview */
export type GetAnalyticsOverviewQuery = {
  programId?: string;
  days?: number;
};

/** GET /v1/analytics/timeseries: Get a daily time series */
export type GetAnalyticsTimeseriesQuery = {
  metric: "clicks" | "signups" | "revenue";
  days?: number;
  programId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/analytics/cohort-ltv: Get cohort LTV */
export type GetAnalyticsCohortLtvQuery = {
  months?: number;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/analytics/by-geo: Get revenue by country */
export type GetAnalyticsByGeoQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/analytics/by-channel: Get revenue by channel */
export type GetAnalyticsByChannelQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/analytics/coupon-performance: Get coupon performance */
export type GetAnalyticsCouponPerformanceQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/reports/partner-performance: Get partner performance */
export type GetReportsPartnerPerformanceQuery = {
  format?: "json" | "csv";
};

/** GET /v1/reports/products: Get product report */
export type GetReportsProductsQuery = {
  programId?: string;
  partnerId?: string;
  from?: string;
  to?: string;
  currency?: string;
  subId?: string;
  groupBy?: "subId";
  limit?: number;
};

/** GET /v1/catalog/items: List catalog items */
export type GetCatalogItemsQuery = {
  programId?: string;
  q?: string;
  category?: string;
  limit?: number;
  cursor?: string;
};

/** PUT /v1/catalog/items: Upsert catalog items */
export type PutCatalogItemsBody = {
  /** Limit the items to one program; omit for every program in the org. */
  programId?: string | null;
  items: Array<{
    /** The provider product id: equals an order line productId and a link productRef. */
    externalId: string;
    sku?: string | null;
    title: string;
    url: string;
    imageUrl?: string | null;
    priceMinor?: number | null;
    currency?: string | null;
    category?: string | null;
    inStock?: boolean;
  }>;
};

/** DELETE /v1/catalog/items/{id}: Delete a catalog item */
export type DeleteCatalogItemsIdResponse = Ok;

/** GET /v1/catalog/feeds: List catalog feeds */

/** POST /v1/catalog/feeds: Add a catalog feed */
export type PostCatalogFeedsBody = {
  programId?: string | null;
  url: string;
  format: "google_xml" | "csv" | "json";
};

/** DELETE /v1/catalog/feeds/{id}: Delete a catalog feed */
export type DeleteCatalogFeedsIdResponse = Ok;

/** POST /v1/catalog/feeds/{id}/sync: Sync a catalog feed now */

/** POST /v1/catalog/sync: Sync the catalog from a store */
export type PostCatalogSyncBody = {
  provider: "shopify" | "woocommerce" | "bigcommerce";
  connectionId: string;
  programId?: string | null;
  /** The provider API credentials, when the connection doesn't hold them (Shopify: shopDomain, accessToken; WooCommerce: siteUrl, consumerKey, consumerSecret; BigCommerce: storeHash, apiToken). Used once, not stored. */
  credentials?: Record<string, string>;
};
export type PostCatalogSyncResponse = PutCatalogItemsResponse;

/** GET /v1/partner/storefronts: Get my storefront */
export type GetPartnerStorefrontsQuery = {
  orgId: string;
  programId: string;
};

/** PUT /v1/partner/storefronts: Save my storefront */
export type PutPartnerStorefrontsBody = {
  /** The public page's path segment, unique in the merchant's org. */
  slug: string;
  title?: string | null;
  bio?: string | null;
  published?: boolean;
};
export type PutPartnerStorefrontsQuery = {
  orgId: string;
  programId: string;
};

/** PUT /v1/partner/storefronts/{id}/items: Set my storefront products */
export type PutPartnerStorefrontsIdItemsBody = {
  items: Array<{
    catalogItemId: string;
    note?: string | null;
  }>;
};
export type PutPartnerStorefrontsIdItemsResponse = PutPartnerStorefrontsResponse;

/** GET /v1/public/storefronts/{orgSlugOrDomain}/{slug}: Get a partner's public storefront */

/** POST /v1/partner/storefront-bar/token: Turn on the get-link bar for a shop */
export type PostPartnerStorefrontBarTokenBody = {
  orgId: string;
  programId: string;
  /** A page of the shop; the partner is sent back to it with the bar token in the URL fragment. */
  storeUrl: string;
};

/** GET /v1/partner/smartlinks: List my smartlinks */

/** POST /v1/partner/smartlinks: Create a smartlink */
export type PostPartnerSmartlinksBody = {
  name: string;
  programIds: Array<string>;
  strategy: "epc" | "rotate";
};

/** DELETE /v1/partner/smartlinks/{id}: Delete a smartlink */

/** PUT /v1/call-connections/{provider}: Connect a call provider */
export type PutCallConnectionsProviderBody = {
  accountSid?: string;
  authToken?: string;
};

/** GET /v1/call-connections/{provider}: Get a call provider connection */
export type GetCallConnectionsProviderResponse = PutCallConnectionsProviderResponse;

/** DELETE /v1/call-connections/{provider}: Disconnect a call provider */

/** POST /v1/programs/{id}/call-numbers: Assign a call number to a partner */
export type PostProgramsIdCallNumbersBody = {
  partnerId: string;
  areaCode?: string;
  number?: string;
};

/** GET /v1/programs/{id}/call-numbers: List a program's call numbers */
export type GetProgramsIdCallNumbersQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** DELETE /v1/programs/{id}/call-numbers/{numberId}: Release a call number */
export type DeleteProgramsIdCallNumbersNumberIdResponse = PostProgramsIdCallNumbersResponse;

/** GET /v1/calls: List calls */
export type GetCallsQuery = {
  programId?: string;
  partnerId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/call-numbers: My call numbers */
export type GetPartnerCallNumbersQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/profitability/settings: Get profitability settings */
export type GetProfitabilitySettingsQuery = {
  programId?: string;
};

/** PUT /v1/profitability/settings: Update profitability settings */
export type PutProfitabilitySettingsBody = {
  reportingCurrency?: string;
  defaultMarginBps?: number | null;
  creditCostModel?: "face" | "margin" | "fixed_ratio";
  creditCostRatioBps?: number;
  inference?: "fifo_next_payments" | "report_only" | "on_grant";
  creditDraw?: "grants_first" | "pro_rata";
  windowDays?: 30 | 90 | 180 | 365 | 0;
  churnWindowDays?: number;
  countReferrerSpend?: boolean;
  costToServeMinorPerMonth?: number;
  taxFeesReduceProfit?: boolean;
  valuePatternWeight?: number;
  targetRoiBps?: number | null;
  programId?: string;
};
export type PutProfitabilitySettingsResponse = GetProfitabilitySettingsResponse;

/** GET /v1/profitability/products: List product margins */

/** GET /v1/profitability/products/{productRef}: Get a product margin */

/** PUT /v1/profitability/products/{productRef}: Set a product margin */
export type PutProfitabilityProductsProductRefBody = {
  marginBps?: number;
  unitCostMinor?: number;
  currency?: string;
};
export type PutProfitabilityProductsProductRefResponse = GetProfitabilityProductsProductRefResponse;

/** DELETE /v1/profitability/products/{productRef}: Delete a product margin */
export type DeleteProfitabilityProductsProductRefResponse = OkStatus;

/** POST /v1/profitability/rebuild: Rebuild ROI figures */

/** GET /v1/profitability/rebuild/{jobId}: Get a rebuild job */

/** GET /v1/roi/summary: Get the ROI summary */
export type GetRoiSummaryQuery = {
  from?: string | string;
  to?: string | string;
  programId?: string;
  partnerId?: string;
  windowDays?: number;
  currency?: string;
  format?: "json" | "csv";
  model?: "naive" | "incremental";
  includeProjection?: "true" | "false";
};
export type GetRoiSummaryResponse = RoiSummary;

/** GET /v1/roi/breakdown: Get the ROI breakdown */
export type GetRoiBreakdownQuery = {
  from?: string | string;
  to?: string | string;
  programId?: string;
  partnerId?: string;
  windowDays?: number;
  currency?: string;
  format?: "json" | "csv";
  by: "program" | "partner" | "cohort" | "source" | "role";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/roi/grants: List credit grants */
export type GetRoiGrantsQuery = {
  from?: string | string;
  to?: string | string;
  programId?: string;
  partnerId?: string;
  windowDays?: number;
  currency?: string;
  format?: "json" | "csv";
  status?: "open" | "used" | "expired" | "revoked";
  role?: "referee" | "referrer";
  paidBack?: "true" | "false";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/roi/trace/{customerRef}: Trace a customer's value */
export type GetRoiTraceCustomerRefQuery = {
  windowDays?: number;
  format?: "json" | "csv";
};
export type GetRoiTraceCustomerRefResponse = RoiTrace;

/** GET /v1/roi/partners/{id}/trace: Trace a partner's value */
export type GetRoiPartnersIdTraceQuery = {
  windowDays?: number;
  format?: "json" | "csv";
};
export type GetRoiPartnersIdTraceResponse = RoiTrace;

/** GET /v1/roi/patterns: List value patterns */

/** GET /v1/roi/patterns/{pattern}: Get a value pattern */
export type GetRoiPatternsPatternQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/roi/patterns/{pattern}/review: Open a review for a pattern match */
export type PostRoiPatternsPatternReviewBody = {
  customerRef?: string;
  partnerId?: string;
  programId?: string;
};
export type PostRoiPatternsPatternReviewResponse = FraudCase;

/** GET /v1/roi/data-quality: Get ROI data quality */
export type GetRoiDataQualityQuery = {
  from?: string | string;
  to?: string | string;
  format?: "json" | "csv";
};

/** POST /v1/value/events: Record value events */
export type PostValueEventsBody = {
  events: Array<{
    kind: "payment" | "refund" | "credit_granted" | "credit_redeemed" | "credit_expired" | "credit_revoked" | "cost" | "adjustment";
    /** Your id for the customer. One of customerRef, partnerId or partnerExternalRef is required. */
    customerRef?: string;
    /** A Referalli partner id. */
    partnerId?: string;
    /** Your id for the partner (the partner's externalRef). */
    partnerExternalRef?: string;
    /** The credit grant this event draws on. */
    creditGrantId?: string;
    /** The referral it belongs to. */
    referralId?: string;
    /** The program it belongs to. */
    programId?: string;
    /** Your product or plan id. */
    productRef?: string;
    /** ISO 4217 code. */
    currency: string;
    /** Cash paid (a refund is stored negative). Integer minor units. */
    cashMinor?: number;
    /** Credit applied to this payment. Integer minor units. */
    creditAppliedMinor?: number;
    /** Discount given. Integer minor units. */
    discountMinor?: number;
    /** Tax included. Integer minor units. */
    taxMinor?: number;
    /** Payment fees. Integer minor units. */
    feesMinor?: number;
    /** Cost to you (cost events). Integer minor units. */
    costMinor?: number;
    /** Face value of the credit (required for credit_granted). Integer minor units. */
    faceMinor?: number;
    /** Your idempotency id for this fact: the same externalId is recorded once. */
    externalId: string;
    /** Your invoice id. */
    invoiceRef?: string;
    /** Where the fact came from (stripe, your billing system…). */
    provider?: string;
    /** ISO 8601 date or date-time. */
    occurredAt: string;
    /** credit_granted only: who received the credit. */
    role?: "referee" | "referrer";
    metadata?: Record<string, unknown>;
  }>;
};

/** POST /v1/value/import: Import value events from CSV */
export type PostValueImportBody = {
  csv: string;
  mapping: Record<string, "kind" | "customerRef" | "partnerId" | "partnerExternalRef" | "creditGrantId" | "referralId" | "programId" | "productRef" | "currency" | "externalId" | "invoiceRef" | "provider" | "occurredAt" | "role" | "cashMinor" | "creditAppliedMinor" | "discountMinor" | "taxMinor" | "feesMinor" | "costMinor" | "faceMinor" | "cashMajor" | "creditAppliedMajor" | "discountMajor" | "taxMajor" | "feesMajor" | "costMajor" | "faceMajor">;
  kind?: "payment" | "refund" | "credit_granted" | "credit_redeemed" | "credit_expired" | "credit_revoked" | "cost" | "adjustment";
  dryRun?: boolean;
  defaultCurrency?: string;
};

/** GET /v1/value/import/{jobId}: Get a value import job */

/** POST /v1/import/native: Import partners, links, referrals, commissions and payouts (native) */
export type PostImportNativeQuery = {
  dryRun?: "true" | "false";
  programId?: string;
};

/** GET /v1/partner/kyc/status: Get my identity verification status */

/** POST /v1/partner/kyc/submit: Submit identity verification */
export type PostPartnerKycSubmitBody = {
  legalName: string;
  country: string;
  dateOfBirth?: string;
  documentRef?: string;
};

/** GET /v1/partner/me: Get my account and memberships */

/** GET /v1/partner/stats: Get my stats */
export type GetPartnerStatsQuery = {
  subId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/reports/products: Get my product report */
export type GetPartnerReportsProductsQuery = {
  orgId?: string;
  programId?: string;
  from?: string;
  to?: string;
  currency?: string;
  limit?: number;
  subId?: string;
  groupBy?: "subId";
};

/** GET /v1/partner/links: List my links */
export type GetPartnerLinksQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/partner/links: Create a link */
export type PostPartnerLinksBody = {
  orgId: string;
  programId: string;
  destinationUrl: string;
  productRef?: string | null;
  assetId?: string;
  label?: string | null;
  commission?: {
    base: {
      kind: "percent";
      bps: number;
    };
  } | null;
  code?: string;
};
export type PostPartnerLinksResponse = CreatedLink;

/** GET /v1/partner/links/{id}/timeseries: My link's daily activity */
export type GetPartnerLinksIdTimeseriesQuery = {
  days?: number;
};
export type GetPartnerLinksIdTimeseriesResponse = LinkTimeseries;

/** GET /v1/partner/assets: List marketing assets */
export type GetPartnerAssetsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/disputes: List my disputes */
export type GetPartnerDisputesQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/partner/disputes: File a dispute */
export type PostPartnerDisputesBody = {
  orgId: string;
  referralId?: string;
  kind: "missing_attribution" | "unpaid_commission";
  detail: string;
};

/** GET /v1/partner/catalog: Search products to promote */
export type GetPartnerCatalogQuery = {
  orgId?: string;
  programId?: string;
  q?: string;
  category?: string;
  limit?: number;
  cursor?: string;
};

/** GET /v1/partner/links/match: Find the programs for a page */
export type GetPartnerLinksMatchQuery = {
  url: string;
};

/** POST /v1/partner/links/product: Get my link for a product */
export type PostPartnerLinksProductBody = {
  programId: string;
  catalogItemId?: string;
  url?: string;
};

/** POST /v1/partner/links/deep: Build a deep link */
export type PostPartnerLinksDeepBody = {
  linkId: string;
  url: string;
};

/** GET /v1/partner/links/{id}/qr: Get my link's QR code */
export type GetPartnerLinksIdQrResponse = string;

/** GET /v1/partner/referrals: List my referrals */
export type GetPartnerReferralsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/referrals/{id}/transparency: Explain a referral */

/** GET /v1/partner/payouts: List my payouts */
export type GetPartnerPayoutsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/clawbacks: List what I owe back */

/** PUT /v1/partner/orgs/{orgId}/payout-profile: Set my payout details */
export type PutPartnerOrgsOrgIdPayoutProfileBody = {
  method: "paypal" | "wise" | "stripe_connect" | "ach" | "crypto" | "payoneer" | "tremendous" | "csv";
  details?: Record<string, unknown>;
  payoutCurrency?: string;
};

/** POST /v1/partner/orgs/{orgId}/tax-form: Submit my tax form */
export type PostPartnerOrgsOrgIdTaxFormBody = {
  type: "w9" | "w8ben" | "w8bene";
  data: unknown;
};
export type PostPartnerOrgsOrgIdTaxFormResponse = Ok;

/** GET /v1/partner/programs/{programId}/leaderboard: Get a program leaderboard */

/** POST /v1/partner/programs/{programId}/apply: Apply to a program */
export type PostPartnerProgramsProgramIdApplyBody = {
  trafficSources?: Array<"content" | "social" | "email" | "paid_search" | "paid_social" | "display" | "coupon" | "cashback" | "incentivized" | "sub_network" | "mobile_app">;
  promotionUrl?: string;
};

/** GET /v1/partner/feeds/products: Download a product feed */
export type GetPartnerFeedsProductsQuery = {
  programId: string;
  format?: "csv" | "json";
};

/** GET /v1/partner/feeds/coupons: Download a coupon feed */
export type GetPartnerFeedsCouponsQuery = {
  programId: string;
  format?: "csv" | "json";
};

/** GET /v1/partner/api-tokens: List your partner API tokens */

/** POST /v1/partner/api-tokens: Create a partner API token */
export type PostPartnerApiTokensBody = {
  name: string;
  scopes?: Array<"read" | "write">;
  expiresInDays?: number;
};

/** DELETE /v1/partner/api-tokens/{id}: Revoke a partner API token */

/** POST /v1/partners/{id}/portal-link: Create a portal sign-in link */
export type PostPartnersIdPortalLinkBody = {
  programId: string;
  returnUrl?: string;
};

/** GET /v1/portal-links/{token}: Open a portal sign-in link */
export type GetPortalLinksTokenResponse = void;

/** POST /v1/webhook-endpoints: Create a webhook endpoint */
export type PostWebhookEndpointsBody = {
  url: string;
  topics?: Array<string>;
  legacySignature?: boolean;
  programIds?: Array<string> | null;
  alertContacts?: Array<string>;
  status?: "active" | "paused";
  managedBy?: string | null;
};

/** GET /v1/webhook-endpoints: List webhook endpoints */
export type GetWebhookEndpointsQuery = {
  programId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PATCH /v1/webhook-endpoints/{id}: Update a webhook endpoint */
export type PatchWebhookEndpointsIdBody = {
  status?: "active" | "paused";
  url?: string;
  topics?: Array<string>;
  legacySignature?: boolean;
  programIds?: Array<string> | null;
  alertContacts?: Array<string>;
  managedBy?: string | null;
};

/** DELETE /v1/webhook-endpoints/{id}: Delete a webhook endpoint */
export type DeleteWebhookEndpointsIdResponse = Ok;

/** GET /v1/webhook-endpoints/{id}: Get a webhook endpoint */
export type GetWebhookEndpointsIdResponse = WebhookEndpoint;

/** POST /v1/webhook-endpoints/{id}/rotate-secret: Rotate an endpoint secret */
export type PostWebhookEndpointsIdRotateSecretBody = {
  graceHours?: number;
};

/** GET /v1/webhook-deliveries: List webhook deliveries */
export type GetWebhookDeliveriesQuery = {
  endpointId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/webhook-endpoints/{id}/deliveries: List an endpoint's deliveries */
export type GetWebhookEndpointsIdDeliveriesQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/webhook-deliveries/{id}: Get a webhook delivery */

/** POST /v1/webhook-endpoints/{id}/replay: Replay failed deliveries */
export type PostWebhookEndpointsIdReplayQuery = {
  since: string;
};

/** POST /v1/webhook-deliveries/{id}/replay: Replay a webhook delivery */
export type PostWebhookDeliveriesIdReplayResponse = Ok;

/** POST /v1/sandbox/simulate: Simulate billing history */
export type PostSandboxSimulateBody = {
  programId: string;
  partnerId?: string;
  scenario?: "subscription" | "refund" | "churn" | "signup_and_pay" | "referee_reward";
  priceMinor?: number;
  months?: number;
  code?: string;
  authConnectionId?: string;
  billingConnectionId?: string;
  customerRef?: string;
  amountMinor?: number;
  currency?: string;
  refundMinor?: number;
};

/** GET /v1/sandbox/billing-fixtures: List billing event fixtures */
export type GetSandboxBillingFixturesQuery = {
  provider?: "stripe" | "paddle" | "lemonsqueezy" | "polar" | "chargebee" | "shopify" | "generic" | "recurly" | "braintree" | "woocommerce" | "bigcommerce";
};

/** POST /v1/sandbox/billing-fixtures: Send a billing event fixture */
export type PostSandboxBillingFixturesBody = {
  connectionId: string;
  eventId?: string;
  overrides?: {
    customerRef?: string;
    amountMinor?: number;
    currency?: string;
    metadata?: Record<string, string>;
    invoiceId?: string;
    orderId?: string;
    chargeId?: string;
    subscriptionId?: string;
  };
  event: string;
};

/** GET /v1/sandbox/stripe-fixtures: List Stripe event fixtures */

/** POST /v1/sandbox/stripe-fixtures: Send a Stripe event fixture */
export type PostSandboxStripeFixturesBody = {
  connectionId: string;
  eventId?: string;
  overrides?: {
    customerRef?: string;
    amountMinor?: number;
    currency?: string;
    metadata?: Record<string, string>;
    invoiceId?: string;
    orderId?: string;
    chargeId?: string;
    subscriptionId?: string;
  };
  event: "invoice.paid" | "charge.refunded" | "charge.dispute.created" | "customer.created" | "customer.updated" | "customer.subscription.created" | "customer.subscription.updated" | "customer.subscription.deleted";
};
export type PostSandboxStripeFixturesResponse = PostSandboxBillingFixturesResponse;

/** POST /v1/import/{provider}: Import partners from another tool */
export type PostImportProviderBody = {
  /** The tool's partner export, as CSV text. */
  csv: string;
};
export type PostImportProviderQuery = {
  programId: string;
  dryRun?: boolean;
  destinationUrl?: string;
};

/** GET /v1/openapi.json: Get the OpenAPI document */

/** GET /v1/openapi.yaml: Get the OpenAPI document as YAML */
export type GetOpenapiYamlResponse = string;

/** GET /v1/branding: Get branding */

/** PUT /v1/branding: Update branding */
export type PutBrandingBody = {
  logoUrl?: string;
  theme?: Record<string, string>;
  emailFrom?: string;
};

/** POST /v1/branding/link-domain: Set a custom link domain */
export type PostBrandingLinkDomainBody = {
  domain: string;
};

/** DELETE /v1/branding/link-domain: Remove the link domain */
export type DeleteBrandingLinkDomainResponse = Ok;

/** POST /v1/branding/link-domain/verify: Verify the link domain */

/** POST /v1/branding/domain: Set a custom portal domain */
export type PostBrandingDomainBody = {
  domain: string;
};

/** DELETE /v1/branding/domain: Remove the portal domain */
export type DeleteBrandingDomainResponse = Ok;

/** POST /v1/branding/domain/verify: Verify the portal domain */
export type PostBrandingDomainVerifyResponse = PostBrandingLinkDomainVerifyResponse;

/** GET /v1/programs/{id}/link-domain: Get a program's link domain */

/** PUT /v1/programs/{id}/link-domain: Set a program's link domain */
export type PutProgramsIdLinkDomainBody = {
  domain: string;
};
export type PutProgramsIdLinkDomainResponse = GetProgramsIdLinkDomainResponse;

/** DELETE /v1/programs/{id}/link-domain: Remove a program's link domain */
export type DeleteProgramsIdLinkDomainResponse = Ok;

/** POST /v1/programs/{id}/link-domain/verify: Verify a program's link domain */
export type PostProgramsIdLinkDomainVerifyResponse = PostBrandingLinkDomainVerifyResponse;

/** POST /v1/embed/tokens: Mint a partner embed token */
export type PostEmbedTokensBody = {
  partnerEmail: string;
};

/** GET /v1/embed/summary: Read embedded partner stats */

/** POST /v1/discovery/search: Search for prospective partners */
export type PostDiscoverySearchBody = {
  keywords: Array<string>;
  category?: string;
};

/** POST /v1/discovery/corpus: Ingest prospects */
export type PostDiscoveryCorpusBody = {
  keywords?: Array<string>;
  entries: Array<{
    name: string;
    url: string;
    channel?: "youtube" | "blog" | "newsletter" | "podcast" | "x";
    audienceSize?: number;
    language?: string;
    categories?: Array<string>;
    keywords?: Array<string>;
    contactEmail?: string;
    html?: string;
    evidenceSnippet?: string;
    evidenceSource?: string;
  }>;
};

/** GET /v1/prospects: List prospects */
export type GetProspectsQuery = {
  status?: "identified" | "queued" | "contacted" | "replied" | "interested" | "declined" | "converted";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/outreach/draft: Draft an outreach sequence */
export type PostOutreachDraftBody = {
  prospectId: string;
  programName?: string;
};

/** GET /v1/outreach: List outreach messages */
export type GetOutreachQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/outreach/{id}/approve: Approve an outreach message */
export type PostOutreachIdApproveResponse = Ok;

/** POST /v1/outreach/send-due: Send due outreach */

/** POST /v1/unsubscribe/{token}: Unsubscribe from outreach */

/** GET /v1/assistant/suggestions: Get program suggestions */
export type GetAssistantSuggestionsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PUT /v1/marketplace/listing: List a program in the marketplace */
export type PutMarketplaceListingBody = {
  programId: string;
  visibility?: "public" | "unlisted";
  category?: string;
  headline?: string;
  description?: string;
  sponsored?: boolean;
};
export type PutMarketplaceListingResponse = Ok;

/** GET /v1/marketplace/listing: List the org's marketplace listings */
export type GetMarketplaceListingQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/marketplace: Browse the marketplace */
export type GetPartnerMarketplaceQuery = {
  category?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/profile/verified: Get my verified performance */

/** GET /v1/disputes: List partner disputes */
export type GetDisputesQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/disputes/{id}/resolve: Resolve a dispute */
export type PostDisputesIdResolveBody = {
  resolution: string;
};
export type PostDisputesIdResolveResponse = Ok;

/** GET /v1/partner/profile: Get my creator profile */
export type GetPartnerProfileResponse = CreatorProfile;

/** PUT /v1/partner/profile: Update my creator profile */
export type PutPartnerProfileBody = {
  published?: boolean;
  headline?: string;
  bio?: string;
  categories?: Array<string>;
  languages?: Array<string>;
  country?: string;
  channels?: Array<{
    type: "youtube" | "blog" | "newsletter" | "podcast" | "x" | "tiktok" | "instagram" | "other";
    handle?: string;
    url?: string;
    audience?: number;
  }>;
  website?: string;
  acceptsInvites?: boolean;
  audience?: {
    countries?: Array<{
      code: string;
      pct: number;
    }>;
    age?: Record<string, number>;
    gender?: Record<string, number>;
  };
  engagementBps?: number;
};
export type PutPartnerProfileResponse = Ok;

/** GET /v1/creators: Search creators */
export type GetCreatorsQuery = {
  q?: string;
  category?: string;
  channel?: string;
  minAudience?: number;
  minEngagementBps?: number;
  audienceCountry?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/creators/{accountId}: Get a creator */
export type GetCreatorsAccountIdResponse = CreatorProfile;

/** POST /v1/creators/{accountId}/invite: Invite a creator */
export type PostCreatorsAccountIdInviteBody = {
  programId: string;
  message?: string;
};

/** POST /v1/invitations/{id}/withdraw: Withdraw an invitation */
export type PostInvitationsIdWithdrawResponse = OkStatus;

/** GET /v1/invitations: List creator invitations */
export type GetInvitationsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/invitations: List my invitations */
export type GetPartnerInvitationsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/partner/invitations/{id}/accept: Accept an invitation */
export type PostPartnerInvitationsIdAcceptResponse = OkStatus;

/** POST /v1/partner/invitations/{id}/decline: Decline an invitation */
export type PostPartnerInvitationsIdDeclineResponse = OkStatus;

/** GET /v1/billing/plan: Get the plan */

/** POST /v1/billing/checkout: Start a plan checkout */
export type PostBillingCheckoutBody = {
  plan: "growth" | "pro" | "scale";
};

/** POST /v1/billing/portal: Open the subscription portal */

/** POST /v1/billing/activate: Activate a plan directly */
export type PostBillingActivateBody = {
  plan: "free" | "growth" | "pro" | "scale" | "starter";
};

/** GET /v1/programs/{id}/referee-reward: Get the referee reward */

/** PUT /v1/programs/{id}/referee-reward: Set the referee reward */
export type PutProgramsIdRefereeRewardBody = {
  enabled?: boolean;
  kind?: "store_credit" | "coupon" | "gift_card" | "stripe_promotion";
  amountMinor?: number;
  amount?: {
    mirror: "referrer_line";
  };
  bps?: number;
  capMinor?: number;
  on?: "first_commission" | "first_payment";
  rounding?: "half_even" | "floor";
  issueOn?: "earned" | "approved";
  currency?: string;
  percentOff?: number;
  amountOff?: number;
  duration?: "once" | "forever" | "repeating";
  durationInMonths?: number;
};

/** GET /v1/rewards: List issued referee rewards */
export type GetRewardsQuery = {
  status?: "issued" | "redeemed" | "void";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/rewards: Reward a partner */
export type PostRewardsBody = {
  partnerId?: string;
  partnerExternalRef?: string;
  reason: string;
  amountMinor?: number;
  currency?: string;
  ruleKey?: string;
  event?: string;
  programId?: string;
  idempotencyKey: string;
};

/** GET /v1/rewards/lookup/{code}: Look up a reward code */

/** POST /v1/rewards/redeem-by-code: Redeem a reward by code */
export type PostRewardsRedeemByCodeBody = {
  amountMinor?: number;
  billingEventId?: string;
  invoiceRef?: string;
  externalId?: string;
  occurredAt?: unknown;
  code: string;
};

/** POST /v1/rewards/{id}/redeem: Redeem a reward */
export type PostRewardsIdRedeemBody = {
  amountMinor?: number;
  billingEventId?: string;
  invoiceRef?: string;
  externalId?: string;
  occurredAt?: unknown;
};
export type PostRewardsIdRedeemResponse = PostRewardsRedeemByCodeResponse;

/** GET /v1/rewards/granted: List partner rewards */

/** GET /v1/rewards/rules: List reward rules */
export type GetRewardsRulesResponse = Array<PutRewardsRulesKeyResponse>;

/** PUT /v1/rewards/rules/{key}: Save a reward rule */
export type PutRewardsRulesKeyBody = {
  /** An inbound event this rule rewards, e.g. community.answer_accepted. Unique per org. */
  event?: string | null;
  programId?: string | null;
  amountMinor: number;
  currency?: string;
  reason: string;
  enabled?: boolean;
};

/** DELETE /v1/rewards/rules/{key}: Delete a reward rule */

/** GET /v1/programs/{id}/linked: List linked programs */
export type GetProgramsIdLinkedResponse = Array<LinkedProgram>;

/** POST /v1/programs/{id}/linked: Link a source program */
export type PostProgramsIdLinkedBody = {
  sourceProgramId: string;
  windowDays: number;
  backfill?: boolean;
};
export type PostProgramsIdLinkedResponse = LinkedProgram;

/** DELETE /v1/programs/{id}/linked/{sourceProgramId}: Unlink a source program */
export type DeleteProgramsIdLinkedSourceProgramIdResponse = Ok;

/** GET /v1/programs/{id}/groups: List partner groups */
export type GetProgramsIdGroupsQuery = {
  includeArchived?: "true" | "false";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/programs/{id}/groups: Create a partner group */
export type PostProgramsIdGroupsBody = {
  name: string;
  base?: ({
    kind: "percent";
    bps: number;
  } | {
    kind: "fixed";
    amountMinor: number;
    currency: string;
  }) | null;
  holdDays?: number | null;
  minThresholdMinor?: number | null;
  payoutCurrency?: string | null;
  onboardingMessage?: string | null;
  onboardingChecklist?: Array<string>;
};
export type PostProgramsIdGroupsResponse = PartnerGroup;

/** PATCH /v1/partner-groups/{id}: Update a partner group */
export type PatchPartnerGroupsIdBody = {
  name?: string;
  base?: ({
    kind: "percent";
    bps: number;
  } | {
    kind: "fixed";
    amountMinor: number;
    currency: string;
  }) | null;
  holdDays?: number | null;
  minThresholdMinor?: number | null;
  payoutCurrency?: string | null;
  onboardingMessage?: string | null;
  onboardingChecklist?: Array<string>;
  archived?: boolean;
};
export type PatchPartnerGroupsIdResponse = PartnerGroup;

/** PUT /v1/programs/{id}/partners/{partnerId}/group: Set a partner's group */
export type PutProgramsIdPartnersPartnerIdGroupBody = {
  groupId: string | null;
};

/** GET /v1/programs/{id}/promotions: List promotions */
export type GetProgramsIdPromotionsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/programs/{id}/promotions: Create a promotion */
export type PostProgramsIdPromotionsBody = {
  name: string;
  scope?: {
    categories?: Array<string>;
    productIds?: Array<string>;
  } | null;
  groupId?: string | null;
  effect: ({
    kind: "replace";
    base: {
      kind: "percent";
      bps: number;
    } | {
      kind: "fixed";
      amountMinor: number;
      currency: string;
    };
  }) | {
    kind: "boost";
    bps: number;
  };
  startsAt: string;
  endsAt: string;
};
export type PostProgramsIdPromotionsResponse = Promotion;

/** POST /v1/promotions/{id}/end: End a promotion */
export type PostPromotionsIdEndResponse = Promotion;

/** GET /v1/partner/groups: List my groups */
export type GetPartnerGroupsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/contracts: Create a partner contract */
export type PostContractsBody = {
  programId: string;
  partnerId: string;
  title?: string;
  termsMd?: string;
  compensation: {
    kind: "percent";
    bps: number;
  } | {
    kind: "fixed";
    amountMinor: number;
    currency: string;
  };
  send?: boolean;
};

/** GET /v1/contracts: List partner contracts */
export type GetContractsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/contracts/{id}/send: Send a contract */
export type PostContractsIdSendResponse = OkStatus;

/** GET /v1/partner/contracts: List my contracts */
export type GetPartnerContractsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/partner/contracts/{id}/accept: Accept a contract */
export type PostPartnerContractsIdAcceptResponse = OkStatus;

/** POST /v1/partner/contracts/{id}/decline: Decline a contract */
export type PostPartnerContractsIdDeclineResponse = OkStatus;

/** PUT /v1/programs/{id}/incrementality: Set the incrementality holdout */
export type PutProgramsIdIncrementalityBody = {
  holdoutBps: number;
};

/** GET /v1/incrementality: Get incrementality results */
export type GetIncrementalityQuery = {
  programId: string;
};

/** PUT /v1/programs/{id}/autopricing: Configure autopricing */
export type PutProgramsIdAutopricingBody = {
  enabled?: boolean;
  targetRoas?: number;
  minBps?: number;
  maxBps?: number;
  objective?: "roas" | "roi";
  targetRoi?: number;
};

/** GET /v1/programs/{id}/autopricing: Get autopricing settings */

/** POST /v1/programs/{id}/autoprice/run: Run autopricing */
export type PostProgramsIdAutopriceRunBody = {
  objective?: "roas" | "roi";
};

/** GET /v1/passport/public-key: Get the passport signing key */

/** POST /v1/passport/verify: Verify a partner passport */
export type PostPassportVerifyBody = {
  passport: unknown;
};

/** GET /v1/partner/passport: Get my reputation passport */
export type GetPartnerPassportResponse = Passport;

/** GET /v1/partner/advance/offer: Get my advance offer */

/** POST /v1/partner/advance/accept: Take a commission advance */
export type PostPartnerAdvanceAcceptBody = {
  amountMinor: number;
};

/** GET /v1/partner/advance: List my advances */
export type GetPartnerAdvanceQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PUT /v1/network/settings: Join or leave the attribution network */
export type PutNetworkSettingsBody = {
  enabled: boolean;
};

/** GET /v1/network/settings: Get network membership */

/** GET /v1/network/journey: Get a customer's network journey */
export type GetNetworkJourneyQuery = {
  emailHash: string;
  model?: "linear" | "first" | "last" | "time_decay";
};

/** PUT /v1/programs/{id}/negotiation-policy: Set the agent negotiation policy */
export type PutProgramsIdNegotiationPolicyBody = {
  enabled?: boolean;
  minBps: number;
  maxBps: number;
  autoAcceptMaxBps: number;
};

/** GET /v1/programs/{id}/negotiation-policy: Get the agent negotiation policy */

/** GET /v1/negotiations: List negotiation rounds */
export type GetNegotiationsQuery = {
  programId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/cleanroom/consent: Get a customer's consent */
export type GetCleanroomConsentQuery = {
  customerRef: string;
};

/** GET /v1/cleanroom/query: Query the clean room */
export type GetCleanroomQueryQuery = {
  dimension: string;
};

/** GET /v1/agents: List partnered AI agents */
export type GetAgentsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/agents/recommendations: List agent recommendations */
export type GetAgentsRecommendationsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/admin/metrics: Get platform metrics */

/** GET /v1/admin/orgs: List organizations */
export type GetAdminOrgsQuery = {
  q?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/admin/orgs/{id}/suspend: Suspend an organization */
export type PostAdminOrgsIdSuspendBody = {
  reason?: string;
};

/** POST /v1/admin/orgs/{id}/plan: Set an organization's plan */
export type PostAdminOrgsIdPlanBody = {
  plan: "free" | "growth" | "pro" | "scale" | "starter";
};

/** POST /v1/admin/orgs/{id}/unsuspend: Unsuspend an organization */

/** GET /v1/admin/partner-accounts: List partner accounts */
export type GetAdminPartnerAccountsQuery = {
  flagged?: boolean;
  q?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/admin/partner-accounts/{id}/ban: Ban a partner account */

/** POST /v1/admin/partner-accounts/{id}/unban: Unban a partner account */

/** GET /v1/notifications: List notifications */
export type GetNotificationsQuery = {
  unread?: "true" | "false";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/notifications/{id}/read: Mark a notification read */
export type PostNotificationsIdReadResponse = Ok;

/** GET /v1/partner/notifications: List my notifications */
export type GetPartnerNotificationsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/partner/notifications/{id}/read: Mark my notification read */
export type PostPartnerNotificationsIdReadResponse = Ok;

/** POST /v1/assets: Create a marketing asset */
export type PostAssetsBody = {
  programId: string;
  kind: "banner" | "copy" | "video" | "logo";
  title: string;
  content?: string;
  dimensions?: string;
  groupId?: string | null;
};

/** GET /v1/assets: List marketing assets */
export type GetAssetsQuery = {
  programId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** DELETE /v1/assets/{id}: Delete a marketing asset */
export type DeleteAssetsIdResponse = Ok;

/** POST /v1/partner/deals: Register a deal */
export type PostPartnerDealsBody = {
  orgId: string;
  programId: string;
  company: string;
  contactEmail: string;
  valueMinor?: number;
  currency?: string;
  notes?: string;
};

/** GET /v1/partner/deals: List my deals */
export type GetPartnerDealsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/deals: List registered deals */
export type GetDealsQuery = {
  status?: "submitted" | "approved" | "rejected" | "won" | "lost";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/deals/{id}/approve: Approve a deal */
export type PostDealsIdApproveBody = {
  protectionDays?: number;
};

/** POST /v1/deals/{id}/reject: Reject a deal */

/** POST /v1/deals/{id}/won: Mark a deal won */
export type PostDealsIdWonBody = {
  customerRef: string;
};

/** POST /v1/programs/{id}/apply-leveling: Apply partner levels */

/** POST /v1/payout-runs/run-scheduled: Run due payout schedules */

/** PUT /v1/partner/orgs/{orgId}/postback: Set my conversion postback */
export type PutPartnerOrgsOrgIdPostbackBody = {
  url: string;
};

/** GET /v1/partner/postback-logs: List my postback calls */
export type GetPartnerPostbackLogsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/recruit: Get my recruiting link */

/** GET /v1/partner/achievements: List my achievements */
export type GetPartnerAchievementsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/partner/terms: List program terms */
export type GetPartnerTermsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/partner/terms/{versionId}/accept: Accept program terms */
export type PostPartnerTermsVersionIdAcceptResponse = Ok;

/** GET /v1/programs/{id}/terms-acceptances: List terms acceptances */
export type GetProgramsIdTermsAcceptancesQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/setup/status: Get setup progress */

/** GET /v1/export/accounting: Export payouts for accounting */
export type GetExportAccountingQuery = {
  format?: "quickbooks" | "xero";
  year: number;
};
export type GetExportAccountingResponse = string;

/** GET /v1/export/full: Export all org data */
export type GetExportFullResponse = string;

/** POST /v1/anomalies/scan: Scan for anomalies */

/** GET /v1/privacy/export: Export a customer's data */
export type GetPrivacyExportQuery = {
  customerRef: string;
  programIds?: string;
};
export type GetPrivacyExportResponse = CustomerExport;

/** POST /v1/privacy/forget: Erase a data subject */
export type PostPrivacyForgetBody = {
  email?: string;
  customerRef?: string;
  partnerId?: string;
  /** Act only on data in these programs: a partner also in other programs keeps their row and those programs' data. Left out: the key's own programs, or the whole org for an org-wide key. `null` asks for the whole org, which a program-limited key is refused (403 `program_scoped_key`). */
  programIds?: Array<string> | null;
};

/** POST /v1/privacy/lookup: Find a data subject by email */
export type PostPrivacyLookupBody = {
  email: string;
  /** Act only on data in these programs: a partner also in other programs keeps their row and those programs' data. Left out: the key's own programs, or the whole org for an org-wide key. `null` asks for the whole org, which a program-limited key is refused (403 `program_scoped_key`). */
  programIds?: Array<string> | null;
};

/** POST /v1/privacy/requests: Open a data-subject request */
export type PostPrivacyRequestsBody = {
  subject: {
    email?: string;
    customerRef?: string;
    partnerId?: string;
  };
  type: "access" | "erasure";
  /** Act only on data in these programs: a partner also in other programs keeps their row and those programs' data. Left out: the key's own programs, or the whole org for an org-wide key. `null` asks for the whole org, which a program-limited key is refused (403 `program_scoped_key`). */
  programIds?: Array<string> | null;
};

/** GET /v1/privacy/requests: List data-subject requests */
export type GetPrivacyRequestsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/privacy/requests/{id}: Get a data-subject request */
export type GetPrivacyRequestsIdResponse = PrivacyRequest;

/** GET /v1/privacy/requests/{id}/result: Get a data-subject request result */

/** GET /v1/email/settings: Get email settings */
export type GetEmailSettingsResponse = EmailSettings;

/** PUT /v1/email/settings: Update email settings */
export type PutEmailSettingsBody = {
  provider?: ("resend" | "brevo" | "postmark" | "hermetica" | "webhook") | null;
  apiKey?: string | null;
  endpointUrl?: string | null;
  fromAddress?: string | null;
  fromName?: string | null;
  replyTo?: string | null;
  defaultLocale?: "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "sv" | "ja" | "zh";
  logoUrl?: string | null;
  primaryColor?: string | null;
};
export type PutEmailSettingsResponse = EmailSettings;

/** POST /v1/email/settings/verify-domain: Check the sending domain */

/** GET /v1/programs/{id}/email-settings: Get a program's email settings */
export type GetProgramsIdEmailSettingsResponse = ProgramEmailSettings;

/** PUT /v1/programs/{id}/email-settings: Set a program's email provider */
export type PutProgramsIdEmailSettingsBody = {
  provider: "resend" | "brevo" | "postmark" | "hermetica" | "webhook";
  apiKey?: string;
  endpointUrl?: string | null;
  fromAddress?: string | null;
  fromName?: string | null;
  replyTo?: string | null;
};
export type PutProgramsIdEmailSettingsResponse = ProgramEmailSettings;

/** DELETE /v1/programs/{id}/email-settings: Remove a program's email provider */
export type DeleteProgramsIdEmailSettingsResponse = ProgramEmailSettings;

/** POST /v1/programs/{id}/email-settings/verify-domain: Check a program's sending domain */

/** POST /v1/programs/{id}/email-settings/test: Send a test email through a program's provider */
export type PostProgramsIdEmailSettingsTestBody = {
  event: "payout_sent" | "payout_failed" | "invitation_received" | "partner_approved" | "contract_sent" | "webhook_endpoint_disabled" | "webhook_endpoint_failing" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved" | "referral_held";
  locale: "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "sv" | "ja" | "zh";
  to: string;
};

/** GET /v1/email/templates: List email templates */
export type GetEmailTemplatesQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** PUT /v1/email/templates/{event}/{locale}: Override an email template */
export type PutEmailTemplatesEventLocaleBody = {
  subject: string;
  text: string;
  html?: string | null;
};

/** DELETE /v1/email/templates/{event}/{locale}: Reset an email template */

/** POST /v1/email/preview: Preview an email */
export type PostEmailPreviewBody = {
  event: "payout_sent" | "payout_failed" | "invitation_received" | "partner_approved" | "contract_sent" | "webhook_endpoint_disabled" | "webhook_endpoint_failing" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved" | "referral_held";
  locale: "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "sv" | "ja" | "zh";
  draft?: {
    subject: string;
    text: string;
    html?: string | null;
  };
};
export type PostEmailPreviewResponse = EmailRendered;

/** POST /v1/email/test: Send a test email */
export type PostEmailTestBody = {
  event: "payout_sent" | "payout_failed" | "invitation_received" | "partner_approved" | "contract_sent" | "webhook_endpoint_disabled" | "webhook_endpoint_failing" | "tax_document_ready" | "referral_signed_up" | "referral_converted" | "commission_earned" | "commission_approved" | "referral_held";
  locale: "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "sv" | "ja" | "zh";
  to: string;
};

/** PUT /v1/me/locale: Set my email language */
export type PutMeLocaleBody = {
  locale: "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "sv" | "ja" | "zh";
};

/** PUT /v1/me/roi-digest: Turn my ROI digest on or off */
export type PutMeRoiDigestBody = {
  enabled: boolean;
};

/** GET /v1/email/unsubscribe: Unsubscribe page for notification emails */
export type GetEmailUnsubscribeQuery = {
  t: string;
};
export type GetEmailUnsubscribeResponse = string;

/** POST /v1/email/unsubscribe: Unsubscribe from notification emails */
export type PostEmailUnsubscribeQuery = {
  t: string;
};
export type PostEmailUnsubscribeResponse = string;

/** PUT /v1/partner/locale: Set my email language (partner) */
export type PutPartnerLocaleBody = {
  locale: "en" | "es" | "de" | "fr" | "pt" | "it" | "nl" | "sv" | "ja" | "zh";
};

/** GET /v1/integrations: List integrations */

/** PUT /v1/integrations/hubspot: Connect HubSpot */
export type PutIntegrationsHubspotBody = {
  token?: string;
  pipeline?: string | null;
  newDealStage?: string | null;
  paidDealStage?: string | null;
  status?: "active" | "paused";
};
export type PutIntegrationsHubspotResponse = IntegrationConnection;

/** PUT /v1/integrations/segment: Connect Segment */
export type PutIntegrationsSegmentBody = {
  writeKey?: string;
  events?: (Array<"referral.created" | "commission.earned" | "commission.reversed" | "commission.settled" | "payout.sent" | "payout.failed" | "partner.applied" | "partner.enrolled" | "partner.approved">) | null;
  status?: "active" | "paused";
};
export type PutIntegrationsSegmentResponse = IntegrationConnection;

/** PUT /v1/integrations/lucida: Connect Lucida */
export type PutIntegrationsLucidaBody = {
  apiKey?: string;
  host?: string;
  status?: "active" | "paused";
};
export type PutIntegrationsLucidaResponse = IntegrationConnection;

/** DELETE /v1/integrations/{kind}: Disconnect an integration */
export type DeleteIntegrationsKindResponse = Ok;

/** POST /v1/integrations/hubspot/test: Test the HubSpot connection */
export type PostIntegrationsHubspotTestBody = {
  setupProperties?: boolean;
};

/** POST /v1/integrations/segment/test: Test the Segment connection */

/** POST /v1/integrations/lucida/test: Test the Lucida connection */

/** GET /v1/integrations/deliveries: List integration deliveries */
export type GetIntegrationsDeliveriesQuery = {
  kind?: "zapier" | "hubspot" | "segment" | "lucida";
  status?: "pending" | "sent" | "failed" | "skipped";
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /v1/integrations/deliveries/{id}/retry: Retry an integration delivery */
export type PostIntegrationsDeliveriesIdRetryResponse = IntegrationDelivery;

/** GET /v1/zapier/events: List Zapier trigger events */

/** POST /v1/zapier/hooks: Subscribe a Zapier hook */
export type PostZapierHooksBody = {
  target_url: string;
  event: "referral.created" | "commission.earned" | "commission.reversed" | "commission.settled" | "payout.sent" | "payout.failed" | "partner.applied" | "partner.enrolled" | "partner.approved" | "deal.submitted" | "fraud.case_opened";
};
export type PostZapierHooksResponse = ZapierHook;

/** GET /v1/zapier/hooks: List Zapier hooks */
export type GetZapierHooksQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** DELETE /v1/zapier/hooks/{id}: Unsubscribe a Zapier hook */
export type DeleteZapierHooksIdResponse = Ok;

/** GET /v1/zapier/triggers/{event}: Poll a Zapier trigger */
export type GetZapierTriggersEventQuery = {
  limit?: number;
};

/** POST /v1/zapier/conversions: Record a conversion from Zapier */
export type PostZapierConversionsBody = {
  providerEventId: string;
  type?: "invoice_paid" | "refund";
  customerRef: string;
  amountMinor: number;
  currency?: string;
  invoiceRef?: string;
  occurredAt?: string;
  connectionId?: string;
};

/** POST /v1/partner/security/totp/setup: Start two-factor setup */

/** POST /v1/partner/security/totp/enable: Turn on two-factor */
export type PostPartnerSecurityTotpEnableBody = {
  code: string;
};

/** POST /v1/partner/security/totp/disable: Turn off two-factor */
export type PostPartnerSecurityTotpDisableBody = {
  code: string;
};

/** GET /v1/partner/security: Get my security settings */

/** POST /v1/auth/connections: Connect an auth platform */
export type PostAuthConnectionsBody = {
  provider: "atlas" | "clerk" | "auth0" | "supabase" | "firebase" | "cognito" | "stytch" | "kinde" | "workos" | "generic" | "custom";
  programId: string;
  instanceId?: string;
  appId?: string;
  autoEnrollUsers?: boolean;
  destinationUrl?: string;
  enableWidget?: boolean;
  name?: string;
  secret?: string;
  keys?: {
    referralToken?: string;
    anonId?: string;
    couponCode?: string;
    programId?: string;
    autoEnroll?: string;
  };
  tokenVerification?: {
    preset?: "clerk" | "supabase" | "firebase" | "auth0" | "cognito" | "stytch" | "kinde" | "okta" | "entra" | "google" | "keycloak" | "descope" | "workos" | "atlas" | "fusionauth";
    tenant?: string;
    issuer?: string;
    jwksUrl?: string;
    keyType?: "jwks" | "hs256";
    sharedSecret?: string;
    audience?: string;
    maxAgeS?: number;
    claims?: {
      customerRef?: string;
      email?: string;
      emailVerified?: string;
      name?: string;
    };
  };
  allowedOrigins?: Array<string>;
};
export type PostAuthConnectionsResponse = CreatedAuthConnection;

/** GET /v1/auth/connections: List auth connections */
export type GetAuthConnectionsQuery = {
  programId?: string;
  provider?: string;
  instanceId?: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/auth/connections/providers: List identity connectors */

/** GET /v1/auth/connections/{id}: Get an auth connection */
export type GetAuthConnectionsIdResponse = AuthConnection;

/** PATCH /v1/auth/connections/{id}: Update an auth connection */
export type PatchAuthConnectionsIdBody = {
  status?: "active" | "paused";
  name?: string;
  autoEnrollUsers?: boolean;
  destinationUrl?: string | null;
  resolveBillingCustomers?: boolean;
  signatureVersion?: "v1+v2" | "v2";
  tokenVerification?: ({
    preset?: "clerk" | "supabase" | "firebase" | "auth0" | "cognito" | "stytch" | "kinde" | "okta" | "entra" | "google" | "keycloak" | "descope" | "workos" | "atlas" | "fusionauth";
    tenant?: string;
    issuer?: string;
    jwksUrl?: string;
    keyType?: "jwks" | "hs256";
    sharedSecret?: string;
    audience?: string;
    maxAgeS?: number;
    claims?: {
      customerRef?: string;
      email?: string;
      emailVerified?: string;
      name?: string;
    };
  }) | null;
  allowedOrigins?: Array<string>;
};

/** DELETE /v1/auth/connections/{id}: Delete an auth connection */
export type DeleteAuthConnectionsIdResponse = Ok;

/** PUT /v1/auth/connections/{id}/secret: Set a vendor-issued secret */
export type PutAuthConnectionsIdSecretBody = {
  secret: string;
};

/** POST /v1/auth/connections/{id}/rotate-secret: Rotate an auth connection secret */

/** POST /v1/auth/connections/{id}/revoke-previous-secret: Revoke the previous auth secret */

/** POST /v1/auth/connections/{id}/signups: Attribute a new user (signed protocol) */
export type PostAuthConnectionsIdSignupsBody = {
  customerRef: string;
  email?: string;
  emailHash?: string;
  name?: string;
  ip?: string;
  ua?: string;
  signedUpAt: string;
  referral?: {
    code?: string;
    clickId?: string;
    anonId?: string;
    capturedAt?: string;
    consent?: "granted" | "not_required";
  };
  risk?: {
    /** 0 (human) to 1 (certainly a bot). A value above 1 and up to 100 is read as a percentage (85 → 0.85); above 100 is refused. */
    botScore?: number;
    disposableEmail?: boolean;
    emailVerified?: boolean;
    selfReferral?: boolean;
    velocity?: number;
    reasons?: Array<string>;
    /** Overall risk, 0 (safe) to 1 (certainly fraudulent), compared with riskPolicy.holdRiskScore (default 0.8). A value above 1 and up to 100 (Atlas’s 0–100 scale) is read as a percentage (85 → 0.85); above 100 is refused. */
    score?: number;
    level?: "low" | "medium" | "high";
    dropped?: boolean;
  };
  emailDomain?: string;
  referralCode?: string;
  autoEnroll?: boolean;
  test?: boolean;
};

/** POST /v1/auth/connections/{id}/partners: Enrol a user as a partner (signed protocol) */
export type PostAuthConnectionsIdPartnersBody = {
  customerRef: string;
  email?: string;
  emailHash?: string;
  name?: string;
  code?: string;
};

/** POST /v1/auth/connections/{id}/erase: Erase a user (signed protocol) */
export type PostAuthConnectionsIdEraseBody = {
  customerRef: string;
};

/** GET /v1/auth/connections/{id}/export: Export a user (signed protocol) */
export type GetAuthConnectionsIdExportQuery = {
  customerRef: string;
};

/** POST /v1/auth/connections/{id}/ping: Test an auth connection (signed protocol) */
export type PostAuthConnectionsIdPingBody = Record<string, unknown>;

/** PUT /v1/auth/connections/{id}/origins: Set a connection's allowed origins (signed protocol) */
export type PutAuthConnectionsIdOriginsBody = {
  allowedOrigins: Array<string>;
};

/** PATCH /v1/auth/connections/{id}/origins: Set a connection's allowed origins (signed protocol, PATCH) */
export type PatchAuthConnectionsIdOriginsBody = {
  allowedOrigins: Array<string>;
};

/** POST /v1/auth/connections/{id}/aliases: Change a user's id (signed protocol) */
export type PostAuthConnectionsIdAliasesBody = {
  fromCustomerRef: string;
  toCustomerRef: string;
};

/** POST /v1/auth/connections/{id}/users: Update a user (signed protocol) */
export type PostAuthConnectionsIdUsersBody = {
  customerRef: string;
  email?: string;
  emailVerified?: boolean;
  name?: string;
  status?: "active" | "suspended" | "deleted";
};

/** POST /v1/auth/connections/{id}/widget-tokens: Mint a widget token for a user (signed protocol) */
export type PostAuthConnectionsIdWidgetTokensBody = {
  customerRef: string;
  email?: string;
  emailVerified?: boolean;
  displayName?: string;
  ttlSeconds?: number;
};
export type PostAuthConnectionsIdWidgetTokensResponse = WidgetSession;

/** GET /v1/auth/connections/{id}/users/{customerRef}/referral: Get a user's referral link (signed protocol) */

/** POST /v1/auth/connections/{id}/accounts: Set an organization's owner (signed protocol) */
export type PostAuthConnectionsIdAccountsBody = {
  accountRef: string;
  ownerCustomerRef?: string;
  previousAccountRef?: string;
  deleted?: true;
};

/** POST /v1/auth/connections/{id}/signals: Report a user signal (signed protocol) */
export type PostAuthConnectionsIdSignalsBody = {
  customerRef: string;
  signal: "email_verified" | "banned" | "unbanned" | "fraud_confirmed" | "self_referral";
  at?: string;
  details?: Record<string, unknown>;
};

/** POST /v1/auth/connections/install: Approve a one-click install */
export type PostAuthConnectionsInstallBody = {
  clientId: string;
  scope: string;
  redirectUri: string;
  state?: string;
  codeChallenge: string;
  instanceId: string;
  programId?: string;
  decision: "allow" | "deny";
};

/** GET /v1/oauth/authorize: Start a one-click install */
export type GetOauthAuthorizeQuery = {
  client_id: string;
  scope: string;
  redirect_uri: string;
  state?: string;
  response_type?: "code";
  code_challenge: string;
  code_challenge_method: "S256";
  instance_id: string;
};
export type GetOauthAuthorizeResponse = void;

/** POST /v1/oauth/token: Token endpoint: install codes, partner links, Atlas operator token exchange */
export type PostOauthTokenBody = {
  grant_type: "authorization_code";
  code: string;
  code_verifier: string;
  client_id: string;
  redirect_uri: string;
} | {
  grant_type: "client_credentials";
  client_id?: string;
  client_secret?: string;
  scope?: string;
} | {
  grant_type: "urn:ietf:params:oauth:grant-type:token-exchange";
  subject_token: string;
  subject_token_type: "urn:ietf:params:oauth:token-type:access_token";
  requested_token_type?: "urn:ietf:params:oauth:token-type:access_token";
  audience?: "referalli";
  /** The Referalli org id the token is for. */
  resource: string;
  scope?: string;
};

/** GET /v1/product-links: List partner links */

/** POST /v1/product-links: Create a partner link */
export type PostProductLinksBody = {
  partner: string;
  name?: string;
  scopes: Array<string>;
  /** Unix ms or ISO 8601, at most a year away. Default one year. */
  expires_at?: number | string;
};

/** DELETE /v1/product-links/{id}: Revoke a partner link */

/** GET /v1/org/sso: Get SSO settings */

/** PATCH /v1/org/sso: Update SSO settings */
export type PatchOrgSsoBody = {
  requireSso?: boolean;
  roleMapping?: Record<string, "owner" | "admin" | "finance" | "analyst" | "support">;
};

/** POST /v1/org/sso/link: Link the org to SSO */

/** POST /v1/org/sso/tickets: Create an SSO setup link */
export type PostOrgSsoTicketsBody = {
  expiresInDays?: number;
};

/** POST /v1/org/sso/tickets/{id}/revoke: Revoke an SSO setup link */

/** GET /v1/org/sso/connections/{id}/saml-metadata: Get SAML metadata */

/** PUT /v1/org/sso/direct: Connect your own identity provider */
export type PutOrgSsoDirectBody = ({
  adapter: "oidc";
  issuer: string;
  clientId: string;
  clientSecret?: string;
  scopes?: string;
  roleClaim?: string;
  name?: string;
  domains?: Array<string>;
  roleMapping?: Record<string, "admin" | "finance" | "analyst" | "support">;
  defaultRole?: ("admin" | "finance" | "analyst" | "support") | null;
  trustEmailVerified?: boolean;
}) | ({
  adapter: "workos";
  clientId: string;
  apiKey?: string;
  organizationId: string;
  domains?: Array<string>;
  roleMapping?: Record<string, "admin" | "finance" | "analyst" | "support">;
  defaultRole?: ("admin" | "finance" | "analyst" | "support") | null;
  trustEmailVerified?: boolean;
});

/** DELETE /v1/org/sso/direct: Remove your identity provider */

/** POST /v1/org/sso/direct/test: Test your identity provider */
export type PostOrgSsoDirectTestResponse = PostOrgPortalAuthTestResponse;

/** POST /v1/partner/auth/wallet/nonce: Get a wallet sign-in nonce */
export type PostPartnerAuthWalletNonceBody = {
  address: string;
};

/** POST /v1/partner/auth/wallet/verify: Sign in with a wallet */
export type PostPartnerAuthWalletVerifyBody = {
  address: string;
  nonce: string;
  signature: string;
  name?: string;
};

/** POST /v1/onchain/connections: Create an on-chain connection */
export type PostOnchainConnectionsBody = {
  programId: string;
  name?: string;
  secret?: string;
  decimals?: Record<string, number>;
};

/** GET /v1/onchain/connections: List on-chain connections */
export type GetOnchainConnectionsQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/public/programs/{handle}: Get a program's public page */
export type GetPublicProgramsHandleQuery = {
  locale?: string;
};

/** POST /v1/public/programs/{handle}/join: Join a program */
export type PostPublicProgramsHandleJoinBody = {
  destinationUrl?: string | "";
};

/** GET /v1/integration-health: Check integration health */

/** GET /v1/plans: List public plans */

/** GET /v1/events: List past events */
export type GetEventsQuery = {
  since?: string;
  topics?: string;
  after?: string;
  limit?: number;
};

/** GET /v1/support/context: Get referral context for a support contact */
export type GetSupportContextQuery = {
  email?: string;
  customerRef?: string;
  partnerExternalRef?: string;
  ext?: string;
};

/** GET /v1/support/apps: List support tool connections */

/** PUT /v1/support/apps/{adapter}: Connect a support tool */
export type PutSupportAppsAdapterBody = {
  enabled?: boolean;
  /** The vendor-issued signing secret (Chatly, Intercom, HubSpot, Front, Help Scout). Write-only. */
  secret?: string;
  /** custom: mint a new secret (shown once). */
  rotate?: boolean;
  config?: {
    publicKeyPem?: string;
    subdomain?: string;
    cardKey?: string;
  };
};

/** DELETE /v1/support/apps/{adapter}: Disconnect a support tool */

/** POST /v1/support/apps/{adapter}/test: Preview a support card */
export type PostSupportAppsAdapterTestBody = {
  /** Used only when no stronger key is given. */
  email?: string;
  customerRef?: string;
  partnerExternalRef?: string;
  /** A support tool's verified external id: matched as a partner externalRef, then as a customer ref. */
  ext?: string;
};

/** GET /v1/support/platform/chatly-answers: Answer a partner's question for Referalli's own support desk */
export type GetSupportPlatformChatlyAnswersQuery = {
  subject?: string;
  principal?: string;
  question?: string;
};

/** POST /v1/support/platform/chatly-card: Render the card for Referalli's own support desk */
export type PostSupportPlatformChatlyCardBody = Record<string, unknown>;
export type PostSupportPlatformChatlyCardResponse = GetSupportPlatformChatlyAnswersResponse;

/** POST /v1/support/cards/{orgId}/{adapter}: Render a support card for a tool */
export type PostSupportCardsOrgIdAdapterBody = Record<string, unknown>;
export type PostSupportCardsOrgIdAdapterResponse = GetSupportPlatformChatlyAnswersResponse;

/** GET /v1/support/cards/{orgId}/{adapter}: Render a support card for a tool (GET) */
export type GetSupportCardsOrgIdAdapterQuery = {
  email?: string;
  externalId?: string;
};
export type GetSupportCardsOrgIdAdapterResponse = GetSupportPlatformChatlyAnswersResponse;

/** GET /v1/privacy/executors: List connected DSAR tools */

/** POST /v1/privacy/executor-keys: Mint a DSAR executor key */
export type PostPrivacyExecutorKeysBody = {
  adapter: "cm-standard-v1" | "onetrust" | "transcend" | "datagrail" | "ketch" | "osano" | "custom";
  /** A credential from the vendor (Transcend API key, Osano webhook secret). Write-only. */
  vendorSecret?: string;
  config?: {
    publicKeyPem?: string;
    algorithm?: "ES384" | "ES256" | "RS256";
    sombraUrl?: string;
  };
  /** Mint a new executor key (the old one stops working). false keeps the current key and only updates the settings. */
  rotate?: boolean;
  enabled?: boolean;
  /** Limit the tool to these programs of the org: its lookups, exports and erasures then reach only people in them. `null` reaches the whole org again; left out, the current limit stays. */
  programIds?: Array<string> | null;
  /** Also limit the tool to every program this API key (a `programs:create` key) created, including ones it creates later; with `programIds`, both sets. `null` drops it; left out, the current setting stays. */
  programsCreatedByKeyId?: string | null;
};

/** DELETE /v1/privacy/executors/{adapter}: Disconnect a DSAR tool */

/** POST /v1/privacy/executors/{adapter}/check: Check a DSAR tool connection */

/** GET /v1/privacy/executor-requests: List DSAR tool requests */

/** POST /v1/account/close: Close your own account */
export type PostAccountCloseBody = {
  /** The account's email address, typed out, to confirm. */
  confirm: string;
};

/** GET /v1/clicks/consent-coverage: Get consent coverage */
export type GetClicksConsentCoverageQuery = {
  days?: number;
};

/** GET /v1/clicks/{id}: Get a click */

/** GET /v1/org/tracking-consent: Get the tracker's consent default */

/** PUT /v1/org/tracking-consent: Set the tracker's consent default */
export type PutOrgTrackingConsentBody = {
  /** `auto` detects the CMP, `none` always stores, `pending` waits for `aff.consent()`, or an adapter id. */
  mode: "auto" | "none" | "pending" | "custom" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "tcf" | "gpp" | "gcm";
  /** The CMP category, group, purpose or service to require (each adapter has a default). */
  category?: string;
  tcfVendorId?: number;
  gcmSignal?: "ad_storage" | "analytics_storage";
  /** `auto` with no CMP on the page: `persist` stores, `memory` never does. */
  noCmp?: "persist" | "memory";
};

/** GET /v1/org/consent-partners/cookiemunch: Get the Cookie Munch consent-event link */

/** PUT /v1/org/consent-partners/cookiemunch: Set the Cookie Munch sites to accept consent events for */
export type PutOrgConsentPartnersCookiemunchBody = {
  /** Every Cookie Munch site (cbid) whose consent events this org accepts. Replaces the list. */
  sites: Array<string>;
};

/** POST /v1/org/consent-partners/cookiemunch/link: Link a Cookie Munch site in one call */
export type PostOrgConsentPartnersCookiemunchLinkBody = {
  /** A Cookie Munch site id (cbid). */
  cbid: string;
  /** The programs this site serves; its consent events and its executor key stay inside them. Narrows a site already registered for the whole org. Default: the calling key's programs, else the site's current programs, else the whole org. */
  programIds?: Array<string>;
};

/** POST /v1/org/consent-partners/cookiemunch/lookup-test: See the answer Cookie Munch's key gets */
export type PostOrgConsentPartnersCookiemunchLookupTestBody = {
  /** A Cookie Munch site id (cbid). */
  cbid: string;
  emails: Array<string>;
  /** As Cookie Munch sends it: the sign-in identity (issuer and subject). When given it decides the answer, not the emails. */
  identity?: {
    iss: string;
    sub: string;
    ext?: string;
    principal?: string;
  };
  /** As Cookie Munch sends it: {"programId": "prg_..."} on a connection scoped to one program. */
  scope?: unknown;
};

/** PATCH /v1/org/consent-partners/cookiemunch/sites/{cbid}: Change a Cookie Munch site's programs */
export type PatchOrgConsentPartnersCookiemunchSitesCbidBody = {
  /** The programs this site serves; null: the whole org. */
  programIds: Array<string> | null;
};

/** GET /v1/org/consent-partners/cookiemunch/events: List received Cookie Munch consent events */
export type GetOrgConsentPartnersCookiemunchEventsQuery = {
  stamp?: string;
  limit?: number;
};

/** POST /v1/org/consent-partners/cookiemunch/stamps/check: Check a visitor's consent stamp with Cookie Munch */
export type PostOrgConsentPartnersCookiemunchStampsCheckBody = {
  /** The visitor's Cookie Munch consent stamp (from the CookieMunch cookie, or `aff.consentEvidence().stamp`). */
  stamp: string;
  /** The site it was recorded on; default: every registered site in turn. */
  cbid?: string;
};

/** POST /v1/orgs/{orgId}/privacy/executor-key: Mint an executor key under a Cookie Munch partner link */
export type PostOrgsOrgIdPrivacyExecutorKeyBody = {
  /** The Cookie Munch site the partner link is on. Without it, any live link to a site this org registered will do. */
  cbid?: string;
  /** The partner link it is minted under; checked with Cookie Munch. */
  linkId?: string;
  /** Always `referalli`. */
  partner?: string;
  /** The Referalli org id the link names; must equal the path. */
  externalId?: string;
  /** The Cookie Munch organisation that owns the site. */
  orgId?: string;
  /** Never reused; a seen nonce is refused. */
  nonce?: string;
  iat?: number;
  /** Limit the key to these programs of the org: it then answers only for people in them. Without it, the key reaches the whole org. Each set of programs has its own key, so minting one leaves the others working. */
  programIds?: Array<string>;
  /** Limit the key to every program this API key (a `programs:create` key) created, including ones it creates later (RF-B2). Not with `programIds`, and not for a site registered for some programs. Has its own key slot. */
  programsCreatedByKeyId?: string;
};

/** GET /v1/org/hosted-pages: Get the hosted-page consent and chat */

/** PUT /v1/org/hosted-pages: Set the hosted-page consent and chat */
export type PutOrgHostedPagesBody = {
  consent: {
    adapter: "none" | "builtin" | "cookiemunch" | "onetrust" | "cookiebot" | "usercentrics" | "didomi" | "osano" | "termly" | "iubenda" | "cookieyes" | "trustarc" | "ketch" | "transcend" | "cookiefirst" | "consentmanager" | "cookieinformation" | "cookiescript" | "cookiehub" | "googlefc" | "axeptio" | "sourcepoint" | "inmobi" | "securiti" | "enzuzo" | "cookiepro" | "trustcommander" | "klaro" | "cookiecontrol" | "custom";
    config?: Record<string, unknown>;
  };
  chat?: ({
    adapter: "chatly" | "intercom" | "crisp" | "zendesk" | "hubspot" | "drift" | "livechat" | "tawk" | "freshchat" | "tidio" | "helpscout" | "front" | "chatwoot" | "olark" | "smartsupp" | "jivochat" | "gorgias" | "pylon" | "plain" | "userlike" | "zoho-salesiq" | "reamaze" | "chatra" | "kustomer" | "gladly" | "brevo" | "trengo" | "dixa" | "gist" | "freshdesk" | "liveagent" | "chatbase" | "voiceflow" | "botpress" | "salesforce" | "microsoft-omnichannel" | "custom";
    config?: Record<string, unknown>;
    identitySecret?: string | null;
  }) | null;
  customOrigins?: Record<string, Array<string>>;
};
export type PutOrgHostedPagesResponse = GetOrgHostedPagesResponse;

/** POST /v1/org/hosted-pages/check: Check the hosted-page adapters */

/** GET /v1/hosts/current/chat-identity: Identify the signed-in partner to the chat */

/** GET /v1/portal/theme: Get the portal design */

/** GET /v1/portal/theme/schema: Get the portal design schema */

/** GET /v1/portal/theme/compiled: Preview the compiled portal design */
export type GetPortalThemeCompiledQuery = {
  which?: "draft" | "published";
};

/** PUT /v1/portal/theme/draft: Replace the portal design draft */
export type PutPortalThemeDraftBody = Record<string, unknown>;
export type PutPortalThemeDraftResponse = GetPortalThemeResponse;

/** PATCH /v1/portal/theme/draft: Change part of the portal design draft */
export type PatchPortalThemeDraftBody = Record<string, unknown>;
export type PatchPortalThemeDraftResponse = GetPortalThemeResponse;

/** DELETE /v1/portal/theme/draft: Discard the portal design draft */
export type DeletePortalThemeDraftResponse = GetPortalThemeResponse;

/** POST /v1/portal/theme/publish: Publish the portal design */
export type PostPortalThemePublishBody = {
  note?: string;
};
export type PostPortalThemePublishResponse = GetPortalThemeResponse;

/** GET /v1/portal/theme/versions: List published portal designs */

/** POST /v1/portal/theme/versions/{id}/restore: Restore a portal design version */
export type PostPortalThemeVersionsIdRestoreResponse = GetPortalThemeResponse;

/** POST /v1/portal/theme/preview: Get a preview link for the portal design draft */

/** POST /v1/portal/theme/import-brand: Import a brand file into the portal design */
export type PostPortalThemeImportBrandBody = {
  document?: Record<string, unknown>;
  url?: string;
};

/** GET /v1/stripe-credits/connection: Get the Stripe balance credit key status */

/** PUT /v1/stripe-credits/connection: Connect a Stripe key for balance credits */
export type PutStripeCreditsConnectionBody = {
  secretKey: string;
};
export type PutStripeCreditsConnectionResponse = GetStripeCreditsConnectionResponse;

/** DELETE /v1/stripe-credits/connection: Remove the Stripe balance credit key */
export type DeleteStripeCreditsConnectionResponse = GetStripeCreditsConnectionResponse;

/** GET /v1/programs/{id}/stripe-credits: Get a program's Stripe balance credit settings */

/** PUT /v1/programs/{id}/stripe-credits: Set a program's Stripe balance credit settings */
export type PutProgramsIdStripeCreditsBody = {
  enabled: boolean;
  referrerMatch?: "billing_link" | "metadata" | "email" | "billing_account";
  metadataKey?: string;
  refereeRewards?: boolean;
  balanceCurrency?: string | null;
  createCustomerIfMissing?: {
    metadata?: Record<string, string>;
  } | null;
  waitForCustomer?: boolean;
  secretKey?: string | null;
};
export type PutProgramsIdStripeCreditsResponse = GetProgramsIdStripeCreditsResponse;

/** POST /v1/programs/{id}/stripe-credits/requeue: Requeue stuck Stripe balance credits */
export type PostProgramsIdStripeCreditsRequeueBody = {
  creditIds?: Array<string>;
};

/** GET /v1/programs/{id}/stripe-credits/log: List a program's Stripe balance credits */
export type GetProgramsIdStripeCreditsLogQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** GET /v1/programs/{id}/credit-rail: Get a program's account-credit rail settings */

/** PUT /v1/programs/{id}/credit-rail: Set a program's account-credit rail settings */
export type PutProgramsIdCreditRailBody = {
  enabled: boolean;
  referrerMatch?: "billing_link" | "metadata" | "email" | "billing_account";
  metadataKey?: string;
  refereeRewards?: boolean;
  balanceCurrency?: string | null;
  createCustomerIfMissing?: {
    metadata?: Record<string, string>;
  } | null;
  waitForCustomer?: boolean;
  connectionId?: string | null;
};
export type PutProgramsIdCreditRailResponse = GetProgramsIdCreditRailResponse;

/** POST /v1/programs/{id}/credit-rail/requeue: Requeue stuck account credits */
export type PostProgramsIdCreditRailRequeueBody = {
  creditIds?: Array<string>;
};

/** GET /v1/programs/{id}/credit-rail/log: List a program's account credits */
export type GetProgramsIdCreditRailLogQuery = {
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  "created[gte]"?: string;
  "created[lte]"?: string;
};

/** POST /webhooks/billing/{connectionId}: Receive a billing provider webhook */
export type PostWebhooksBillingConnectionIdBody = {
  /** Generic connections only. */
  events?: Array<{
    providerEventId: string;
    type: string;
    customerRef: string;
    invoiceRef?: string;
    /** Integer minor units. */
    amountGross: number;
    /** The part of amountGross commission is computed on, instead of the rule's appliesTo (at most amountGross). Reports still show amountGross; a refund scales the clawback by refunded over amountGross. */
    commissionBaseMinor?: number;
    /** The most this payment may earn across every partner line (memo "capped by event"). */
    maxCommissionMinor?: number;
    currency: string;
    occurredAt: string;
    metadata?: Record<string, unknown>;
  }>;
};
export type PostWebhooksBillingConnectionIdResponse = PostBillingConnectionsIdEventsResponse;

/** POST /webhooks/auth/{connectionId}: Receive an auth platform webhook */

/** POST /webhooks/sso/{provider}: Receive SSO provider events */

/** POST /webhooks/atlas: Receive Atlas SSO events */
export type PostWebhooksAtlasResponse = PostWebhooksSsoProviderResponse;

/** POST /webhooks/onchain/{connectionId}: Receive on-chain conversions */

/** POST /webhooks/payouts/{provider}: Receive payout settlement webhooks */

/** POST /webhooks/stripe-billing: Receive Referalli's own subscription events */

/** POST /webhooks/cookiemunch/consent: Receive Cookie Munch consent events */

/** POST /webhooks/calls/twilio/{orgToken}: Receive a Twilio voice call */
export type PostWebhooksCallsTwilioOrgTokenResponse = string;

/** POST /webhooks/calls/twilio/{orgToken}/status: Receive a Twilio call result */
export type PostWebhooksCallsTwilioOrgTokenStatusResponse = string;

/** POST /webhooks/calls/webhook/{orgToken}: Receive a finished call */
export type PostWebhooksCallsWebhookOrgTokenBody = {
  callId: string;
  to: string;
  from?: string | null;
  durationSec: number;
  status: string;
  startedAt?: string;
};

/** GET /t/{orgToken}/theme.css: Get the white-label theme stylesheet */
export type GetTOrgTokenThemeCssResponse = string;

/** GET /embed.js: Get the partner stats embed script */
export type GetEmbedJsResponse = string;

/** GET /embed-signup.js: Get the embedded partner sign-up script */
export type GetEmbedSignupJsResponse = string;

/** POST /api/privacy/lookup: Find a Referalli account for a data-rights request */
export type PostApiPrivacyLookupBody = {
  email: string;
} | {
  emails: Array<string>;
  identity?: {
    iss: string;
    sub: string;
    ext?: string;
    principal?: string;
  };
  atlas?: {
    iss: string;
    sub: string;
    ext?: string;
    principal?: string;
  };
};

/** POST /api/privacy/requests: Open a data-rights request */
export type PostApiPrivacyRequestsBody = ({
  subjectId: string;
  type: "access" | "deletion";
}) | {
  subjectId: string;
  type: string;
  executeAfter?: string;
  caseId: string;
  reason?: string;
};

/** GET /api/privacy/requests/{id}: Poll a data-rights request */

/** POST /api/privacy/requests/{id}/cancel: Cancel a data-rights request (cm-standard-v2) */

/** POST /api/privacy/orgs/{orgId}/lookup: Find a data subject in a merchant's program */
export type PostApiPrivacyOrgsOrgIdLookupBody = {
  email: string;
};

/** POST /api/privacy/orgs/{orgId}/requests: Open a data-subject request in a merchant's program */
export type PostApiPrivacyOrgsOrgIdRequestsBody = {
  subjectId: string;
  type: "access" | "deletion";
};

/** GET /api/privacy/orgs/{orgId}/requests/{id}: Poll a data-subject request in a merchant's program */

/** POST /api/privacy/orgs/{orgId}/dsar/{adapter}: Run a vendor DSAR request in a merchant's program */
export type PostApiPrivacyOrgsOrgIdDsarAdapterBody = Record<string, unknown>;
export type PostApiPrivacyOrgsOrgIdDsarAdapterResponse = GetSupportPlatformChatlyAnswersResponse;

/** GET /lead/{orgToken}/{code}: Show a hosted lead form */
export type GetLeadOrgTokenCodeResponse = string;

/** POST /lead/{orgToken}/{code}: Submit a hosted lead form */
export type PostLeadOrgTokenCodeBody = {
  email: string;
};
export type PostLeadOrgTokenCodeQuery = {
  program?: string;
};
export type PostLeadOrgTokenCodeResponse = string;

/** GET /v1/graphql: Query the GraphQL read layer */

/** POST /v1/graphql: Query the GraphQL read layer (POST) */
export type PostGraphqlBody = {
  query: string;
  variables?: Record<string, unknown>;
  operationName?: string;
};

/** Every webhook topic and its payload. */
export type WebhookPayloads = {
  /** A tracked click was recorded */
  "click.recorded": ClickRecordedEvent;
  /** A customer was attributed to a partner */
  "referral.created": ReferralCreatedEvent;
  /** A referral was held for review */
  "referral.held": ReferralHeldEvent;
  /** A held referral was approved */
  "referral.approved": ReferralApprovedEvent;
  /** A referral was voided */
  "referral.voided": ReferralVoidedEvent;
  /** A referral was paused */
  "referral.paused": ReferralPausedEvent;
  /** A paused referral was resumed */
  "referral.resumed": ReferralResumedEvent;
  /** A referral moved to another partner */
  "referral.reassigned": ReferralReassignedEvent;
  /** A self-referral was refused */
  "referral.rejected": ReferralRejectedEvent;
  /** A customer's id changed */
  "customer.aliased": CustomerAliasedEvent;
  /** A billing account's owner changed */
  "billing_account.owner_changed": BillingAccountOwnerChangedEvent;
  /** A commission line was earned */
  "commission.earned": CommissionEarnedEvent;
  /** A commission line was reversed */
  "commission.reversed": CommissionReversedEvent;
  /** A reversed commission line was restored */
  "commission.restored": CommissionRestoredEvent;
  /** A commission line was approved */
  "commission.approved": CommissionApprovedEvent;
  /** A commission line was settled by the merchant */
  "commission.settled": CommissionSettledEvent;
  /** A partner applied to a program */
  "partner.applied": PartnerAppliedEvent;
  /** A partner was enrolled */
  "partner.enrolled": PartnerEnrolledEvent;
  /** A partner was approved */
  "partner.approved": PartnerApprovedEvent;
  /** A partner was suspended in one program */
  "enrollment.suspended": EnrollmentSuspendedEvent;
  /** A suspended partner was reinstated in one program */
  "enrollment.reinstated": EnrollmentReinstatedEvent;
  /** A partner reached a new level */
  "partner.level_up": PartnerLevelUpEvent;
  /** A payout was created in a run */
  "payout.scheduled": PayoutScheduledEvent;
  /** A payout was submitted to the provider */
  "payout.submitted": PayoutSubmittedEvent;
  /** A payout was paid */
  "payout.sent": PayoutSentEvent;
  /** A payout failed */
  "payout.failed": PayoutFailedEvent;
  /** A payout was cancelled */
  "payout.cancelled": PayoutCancelledEvent;
  /** A paid commission is owed back */
  "payout.clawback_recorded": PayoutClawbackRecordedEvent;
  /** A tax form was delivered to a partner */
  "tax.form_delivered": TaxFormDeliveredEvent;
  /** A referred customer earned their reward */
  "referee_reward.earned": RefereeRewardEarnedEvent;
  /** A referred customer's reward was reversed */
  "referee_reward.reversed": RefereeRewardReversedEvent;
  /** A partner code became a Stripe promotion code */
  "coupon.created": CouponCreatedEvent;
  /** A referee reward was redeemed */
  "credit.redeemed": CreditRedeemedEvent;
  /** A billing event was recorded */
  "billing_event.recorded": BillingEventRecordedEvent;
  /** A paid order was attributed to a partner */
  "order.attributed": OrderAttributedEvent;
  /** An attributed order was refunded */
  "order.refunded": OrderRefundedEvent;
  /** A payment was held for review */
  "billing_event.held": BillingEventHeldEvent;
  /** A parked refund or dispute expired */
  "billing_event.expired": BillingEventExpiredEvent;
  /** A credit grant paid back */
  "roi.payback_reached": RoiPaybackReachedEvent;
  /** A value pattern changed */
  "roi.pattern_detected": RoiPatternDetectedEvent;
  /** A fraud case was opened */
  "fraud.case_opened": FraudCaseOpenedEvent;
  /** A partner registered a deal */
  "deal.submitted": DealSubmittedEvent;
  /** A partner dispute was resolved */
  "dispute.resolved": DisputeResolvedEvent;
  /** A data-subject request finished */
  "privacy.request_completed": PrivacyRequestCompletedEvent;
  /** An API key expires soon */
  "api_key.expiring": ApiKeyExpiringEvent;
  /** The org's FX rates changed */
  "fx.rates_updated": FxRatesUpdatedEvent;
  /** A failing webhook endpoint was disabled */
  "webhook_endpoint.disabled": WebhookEndpointDisabledEvent;
  /** A webhook endpoint keeps failing */
  "webhook_endpoint.failing": WebhookEndpointFailingEvent;
  /** A Stripe balance credit or debit was applied */
  "stripe_credit.applied": StripeCreditAppliedEvent;
  /** A Stripe balance credit or debit gave up */
  "stripe_credit.failed": StripeCreditFailedEvent;
  /** An account credit was applied in your billing system */
  "account_credit.applied": AccountCreditAppliedEvent;
  /** An account credit was debited back after a reversal */
  "account_credit.reversed": AccountCreditReversedEvent;
  /** An account credit or debit gave up */
  "account_credit.failed": AccountCreditFailedEvent;
  /** A failing webhook endpoint recovered */
  "webhook_endpoint.recovered": WebhookEndpointRecoveredEvent;
};

/** Every operation, by operationId. */
export const operations = {
  getTOrgTokenAffJs: { method: 'GET', path: '/t/{orgToken}/aff.js' },
  getTOrgTokenBarJs: { method: 'GET', path: '/t/{orgToken}/bar.js' },
  getTOrgTokenCallsJs: { method: 'GET', path: '/t/{orgToken}/calls.js' },
  getTOrgTokenCallNumber: { method: 'GET', path: '/t/{orgToken}/call-number' },
  getTOrgTokenConfigJson: { method: 'GET', path: '/t/{orgToken}/config.json' },
  getGoOrgTokenCode: { method: 'GET', path: '/go/{orgToken}/{code}' },
  postTOrgTokenVisit: { method: 'POST', path: '/t/{orgToken}/visit' },
  getTOrgTokenCodesCode: { method: 'GET', path: '/t/{orgToken}/codes/{code}' },
  postTOrgTokenHandoff: { method: 'POST', path: '/t/{orgToken}/handoff' },
  postTOrgTokenCart: { method: 'POST', path: '/t/{orgToken}/cart' },
  postTOrgTokenIdentify: { method: 'POST', path: '/t/{orgToken}/identify' },
  postTOrgTokenBar: { method: 'POST', path: '/t/{orgToken}/bar' },
  getSlCode: { method: 'GET', path: '/sl/{code}' },
  getTCardsJs: { method: 'GET', path: '/t/cards.js' },
  getTOrgTokenCardFile: { method: 'GET', path: '/t/{orgToken}/card/{file}' },
  getTOrgTokenWidgetJs: { method: 'GET', path: '/t/{orgToken}/widget.js' },
  getTOrgTokenWidgetMe: { method: 'GET', path: '/t/{orgToken}/widget/me' },
  postTOrgTokenWidgetPortalLink: { method: 'POST', path: '/t/{orgToken}/widget/portal-link' },
  getTOrgTokenMobileResolve: { method: 'GET', path: '/t/{orgToken}/mobile/resolve' },
  postTOrgTokenMobileInstall: { method: 'POST', path: '/t/{orgToken}/mobile/install' },
  postTOrgTokenMobileEvent: { method: 'POST', path: '/t/{orgToken}/mobile/event' },
  getWellKnownReferalliEmbedJson: { method: 'GET', path: '/.well-known/referalli-embed.json' },
  getWellKnownAppleAppSiteAssociation: { method: 'GET', path: '/.well-known/apple-app-site-association' },
  getWellKnownAssetlinksJson: { method: 'GET', path: '/.well-known/assetlinks.json' },
  postV1AgentsRegister: { method: 'POST', path: '/v1/agents/register' },
  postTOrgTokenAgentAttribute: { method: 'POST', path: '/t/{orgToken}/agent/attribute' },
  postTOrgTokenAgentNegotiate: { method: 'POST', path: '/t/{orgToken}/agent/negotiate' },
  postTOrgTokenConsent: { method: 'POST', path: '/t/{orgToken}/consent' },
  getV1Health: { method: 'GET', path: '/v1/health' },
  getV1Versions: { method: 'GET', path: '/v1/versions' },
  getV1AuthOidcStart: { method: 'GET', path: '/v1/auth/oidc/start' },
  getV1AuthAtlasStart: { method: 'GET', path: '/v1/auth/atlas/start' },
  getV1AuthOidcCallback: { method: 'GET', path: '/v1/auth/oidc/callback' },
  getV1AuthAtlasCallback: { method: 'GET', path: '/v1/auth/atlas/callback' },
  getV1AuthHandoff: { method: 'GET', path: '/v1/auth/handoff' },
  getV1AuthProviders: { method: 'GET', path: '/v1/auth/providers' },
  postV1AuthBackchannelLogout: { method: 'POST', path: '/v1/auth/backchannel-logout' },
  postV1AuthLogout: { method: 'POST', path: '/v1/auth/logout' },
  postV1Orgs: { method: 'POST', path: '/v1/orgs' },
  getV1Me: { method: 'GET', path: '/v1/me' },
  getV1AuthSsoStart: { method: 'GET', path: '/v1/auth/sso/start' },
  getV1PortalAuthOrgIdOidcStart: { method: 'GET', path: '/v1/portal-auth/{orgId}/oidc/start' },
  getV1AuthSsoCallback: { method: 'GET', path: '/v1/auth/sso/callback' },
  getV1PortalAuthOrgIdJwt: { method: 'GET', path: '/v1/portal-auth/{orgId}/jwt' },
  getV1PortalAuthOrgIdAtlas: { method: 'GET', path: '/v1/portal-auth/{orgId}/atlas' },
  postV1PortalAuthOrgIdAtlas: { method: 'POST', path: '/v1/portal-auth/{orgId}/atlas' },
  getV1PortalAuthCurrent: { method: 'GET', path: '/v1/portal-auth/current' },
  getV1OrgPortalAuth: { method: 'GET', path: '/v1/org/portal-auth' },
  putV1OrgPortalAuth: { method: 'PUT', path: '/v1/org/portal-auth' },
  postV1OrgPortalAuthTest: { method: 'POST', path: '/v1/org/portal-auth/test' },
  getV1HostsCurrent: { method: 'GET', path: '/v1/hosts/current' },
  getV1HostsCurrentThemeCss: { method: 'GET', path: '/v1/hosts/current/theme.css' },
  getV1AuthForumulate: { method: 'GET', path: '/v1/auth/forumulate' },
  getV1ChatlyIdentity: { method: 'GET', path: '/v1/chatly/identity' },
  postV1MobilePurchases: { method: 'POST', path: '/v1/mobile/purchases' },
  getV1Org: { method: 'GET', path: '/v1/org' },
  patchV1Org: { method: 'PATCH', path: '/v1/org' },
  getV1OrgTrackingTokens: { method: 'GET', path: '/v1/org/tracking-tokens' },
  getV1OrgMembers: { method: 'GET', path: '/v1/org/members' },
  postV1OrgMembers: { method: 'POST', path: '/v1/org/members' },
  patchV1OrgMembersUserId: { method: 'PATCH', path: '/v1/org/members/{userId}' },
  deleteV1OrgMembersUserId: { method: 'DELETE', path: '/v1/org/members/{userId}' },
  putV1OrgPayoutSchedule: { method: 'PUT', path: '/v1/org/payout-schedule' },
  getV1OrgPayoutSchedule: { method: 'GET', path: '/v1/org/payout-schedule' },
  getV1OrgAlerts: { method: 'GET', path: '/v1/org/alerts' },
  postV1OrgAlerts: { method: 'POST', path: '/v1/org/alerts' },
  patchV1OrgAlertsId: { method: 'PATCH', path: '/v1/org/alerts/{id}' },
  deleteV1OrgAlertsId: { method: 'DELETE', path: '/v1/org/alerts/{id}' },
  postV1OrgAlertsIdTest: { method: 'POST', path: '/v1/org/alerts/{id}/test' },
  putV1ProgramsIdPayoutSchedule: { method: 'PUT', path: '/v1/programs/{id}/payout-schedule' },
  getV1OrgTaxProfile: { method: 'GET', path: '/v1/org/tax-profile' },
  putV1OrgTaxProfile: { method: 'PUT', path: '/v1/org/tax-profile' },
  putV1PartnersIdVat: { method: 'PUT', path: '/v1/partners/{id}/vat' },
  getV1PartnerOrgsOrgIdSelfBilling: { method: 'GET', path: '/v1/partner/orgs/{orgId}/self-billing' },
  postV1PartnerOrgsOrgIdSelfBilling: { method: 'POST', path: '/v1/partner/orgs/{orgId}/self-billing' },
  putV1PartnerOrgsOrgIdVat: { method: 'PUT', path: '/v1/partner/orgs/{orgId}/vat' },
  getV1PayoutsIdInvoice: { method: 'GET', path: '/v1/payouts/{id}/invoice' },
  getV1PartnerPayoutsIdInvoice: { method: 'GET', path: '/v1/partner/payouts/{id}/invoice' },
  putV1OrgTaxFiling: { method: 'PUT', path: '/v1/org/tax-filing' },
  getV1Tax1099Preview: { method: 'GET', path: '/v1/tax/1099/preview' },
  postV1Tax1099Filings: { method: 'POST', path: '/v1/tax/1099/filings' },
  getV1Tax1099Filings: { method: 'GET', path: '/v1/tax/1099/filings' },
  postV1Tax1099FilingsIdRefresh: { method: 'POST', path: '/v1/tax/1099/filings/{id}/refresh' },
  postV1Tax1099DocumentsIdCorrect: { method: 'POST', path: '/v1/tax/1099/documents/{id}/correct' },
  getV1PartnerTaxDocuments: { method: 'GET', path: '/v1/partner/tax-documents' },
  getV1PartnerTaxDocumentsId: { method: 'GET', path: '/v1/partner/tax-documents/{id}' },
  getV1Status: { method: 'GET', path: '/v1/status' },
  getV1StatusIncidents: { method: 'GET', path: '/v1/status/incidents' },
  getV1StatusIncidentsAtom: { method: 'GET', path: '/v1/status/incidents.atom' },
  getV1StatusIncidentsId: { method: 'GET', path: '/v1/status/incidents/{id}' },
  postV1AdminStatusIncidents: { method: 'POST', path: '/v1/admin/status/incidents' },
  patchV1AdminStatusIncidentsId: { method: 'PATCH', path: '/v1/admin/status/incidents/{id}' },
  postV1AdminStatusIncidentsIdUpdates: { method: 'POST', path: '/v1/admin/status/incidents/{id}/updates' },
  getV1OrgRetention: { method: 'GET', path: '/v1/org/retention' },
  putV1OrgRetention: { method: 'PUT', path: '/v1/org/retention' },
  getV1OrgReferralParams: { method: 'GET', path: '/v1/org/referral-params' },
  putV1OrgReferralParams: { method: 'PUT', path: '/v1/org/referral-params' },
  postV1Programs: { method: 'POST', path: '/v1/programs' },
  getV1Programs: { method: 'GET', path: '/v1/programs' },
  getV1ProgramsHandleAvailability: { method: 'GET', path: '/v1/programs/handle-availability' },
  getV1ProgramsId: { method: 'GET', path: '/v1/programs/{id}' },
  patchV1ProgramsId: { method: 'PATCH', path: '/v1/programs/{id}' },
  deleteV1ProgramsId: { method: 'DELETE', path: '/v1/programs/{id}' },
  getV1ProgramsIdDoctorContext: { method: 'GET', path: '/v1/programs/{id}/doctor-context' },
  putV1ProgramsByExternalRefRef: { method: 'PUT', path: '/v1/programs/by-external-ref/{ref}' },
  postV1ProgramsIdReferrers: { method: 'POST', path: '/v1/programs/{id}/referrers' },
  postV1ProgramsIdEnrollments: { method: 'POST', path: '/v1/programs/{id}/enrollments' },
  getV1ProgramsIdEnrollments: { method: 'GET', path: '/v1/programs/{id}/enrollments' },
  postV1ProgramsIdEnrollmentsEnrollmentIdApprove: { method: 'POST', path: '/v1/programs/{id}/enrollments/{enrollmentId}/approve' },
  postV1ProgramsIdEnrollmentsEnrollmentIdReject: { method: 'POST', path: '/v1/programs/{id}/enrollments/{enrollmentId}/reject' },
  postV1ProgramsIdEnrollmentsEnrollmentIdSuspend: { method: 'POST', path: '/v1/programs/{id}/enrollments/{enrollmentId}/suspend' },
  postV1ProgramsIdEnrollmentsEnrollmentIdReinstate: { method: 'POST', path: '/v1/programs/{id}/enrollments/{enrollmentId}/reinstate' },
  getV1ProgramsIdPartners: { method: 'GET', path: '/v1/programs/{id}/partners' },
  postV1ProgramsIdApplications: { method: 'POST', path: '/v1/programs/{id}/applications' },
  postV1ProgramsIdStoreSetup: { method: 'POST', path: '/v1/programs/{id}/store-setup' },
  getV1ProgramsIdStoreSetup: { method: 'GET', path: '/v1/programs/{id}/store-setup' },
  postV1Partners: { method: 'POST', path: '/v1/partners' },
  getV1Partners: { method: 'GET', path: '/v1/partners' },
  getV1PartnersId: { method: 'GET', path: '/v1/partners/{id}' },
  patchV1PartnersId: { method: 'PATCH', path: '/v1/partners/{id}' },
  deleteV1PartnersId: { method: 'DELETE', path: '/v1/partners/{id}' },
  getV1PartnersIdEnrollments: { method: 'GET', path: '/v1/partners/{id}/enrollments' },
  getV1ProgramsIdGraph: { method: 'GET', path: '/v1/programs/{id}/graph' },
  postV1ApiKeys: { method: 'POST', path: '/v1/api-keys' },
  getV1ApiKeys: { method: 'GET', path: '/v1/api-keys' },
  getV1ApiKeysId: { method: 'GET', path: '/v1/api-keys/{id}' },
  patchV1ApiKeysId: { method: 'PATCH', path: '/v1/api-keys/{id}' },
  deleteV1ApiKeysId: { method: 'DELETE', path: '/v1/api-keys/{id}' },
  postV1ApiKeysIdRotate: { method: 'POST', path: '/v1/api-keys/{id}/rotate' },
  getV1AuditLogs: { method: 'GET', path: '/v1/audit-logs' },
  getV1TestClock: { method: 'GET', path: '/v1/test_clock' },
  postV1TestClockAdvance: { method: 'POST', path: '/v1/test_clock/advance' },
  postV1TestModePurge: { method: 'POST', path: '/v1/test-mode/purge' },
  getV1TestEmails: { method: 'GET', path: '/v1/test/emails' },
  postV1CliDeviceCodes: { method: 'POST', path: '/v1/cli/device-codes' },
  postV1CliDeviceCodesToken: { method: 'POST', path: '/v1/cli/device-codes/token' },
  getV1CliDeviceCodesUserCode: { method: 'GET', path: '/v1/cli/device-codes/{userCode}' },
  postV1CliDeviceCodesUserCodeApprove: { method: 'POST', path: '/v1/cli/device-codes/{userCode}/approve' },
  postV1CliDeviceCodesUserCodeDeny: { method: 'POST', path: '/v1/cli/device-codes/{userCode}/deny' },
  postV1CliListeners: { method: 'POST', path: '/v1/cli/listeners' },
  getV1CliListenersIdEvents: { method: 'GET', path: '/v1/cli/listeners/{id}/events' },
  deleteV1CliListenersId: { method: 'DELETE', path: '/v1/cli/listeners/{id}' },
  postV1CliTrigger: { method: 'POST', path: '/v1/cli/trigger' },
  getV1CliTopics: { method: 'GET', path: '/v1/cli/topics' },
  getV1CliLogs: { method: 'GET', path: '/v1/cli/logs' },
  postV1Links: { method: 'POST', path: '/v1/links' },
  getV1Links: { method: 'GET', path: '/v1/links' },
  patchV1LinksId: { method: 'PATCH', path: '/v1/links/{id}' },
  postV1ProgramsIdLinksRepoint: { method: 'POST', path: '/v1/programs/{id}/links/repoint' },
  postV1LinksRepoint: { method: 'POST', path: '/v1/links/repoint' },
  getV1LinksIdTimeseries: { method: 'GET', path: '/v1/links/{id}/timeseries' },
  getV1LinksIdQr: { method: 'GET', path: '/v1/links/{id}/qr' },
  postV1Coupons: { method: 'POST', path: '/v1/coupons' },
  getV1Coupons: { method: 'GET', path: '/v1/coupons' },
  patchV1CouponsId: { method: 'PATCH', path: '/v1/coupons/{id}' },
  postV1WidgetTokens: { method: 'POST', path: '/v1/widget/tokens' },
  postV1WidgetSession: { method: 'POST', path: '/v1/widget/session' },
  postV1ReferralsAssociate: { method: 'POST', path: '/v1/referrals/associate' },
  postV1ReferralsHandoffTokens: { method: 'POST', path: '/v1/referrals/handoff-tokens' },
  getV1Referrals: { method: 'GET', path: '/v1/referrals' },
  getV1ReferralsId: { method: 'GET', path: '/v1/referrals/{id}' },
  patchV1ReferralsId: { method: 'PATCH', path: '/v1/referrals/{id}' },
  getV1ReferralsIdJourney: { method: 'GET', path: '/v1/referrals/{id}/journey' },
  postV1ReferralsIdVoid: { method: 'POST', path: '/v1/referrals/{id}/void' },
  postV1ReferralsIdReassign: { method: 'POST', path: '/v1/referrals/{id}/reassign' },
  postV1ReferralsIdApprove: { method: 'POST', path: '/v1/referrals/{id}/approve' },
  postV1AttributionReplay: { method: 'POST', path: '/v1/attribution/replay' },
  postV1TrackEvents: { method: 'POST', path: '/v1/track/events' },
  postV1CommissionRules: { method: 'POST', path: '/v1/commission-rules' },
  getV1CommissionRules: { method: 'GET', path: '/v1/commission-rules' },
  putV1ProgramsIdCommissionRule: { method: 'PUT', path: '/v1/programs/{id}/commission-rule' },
  getV1ProgramsIdTerms: { method: 'GET', path: '/v1/programs/{id}/terms' },
  getV1Commissions: { method: 'GET', path: '/v1/commissions' },
  getV1CommissionsId: { method: 'GET', path: '/v1/commissions/{id}' },
  getV1PartnersIdBalances: { method: 'GET', path: '/v1/partners/{id}/balances' },
  getV1PartnersIdStats: { method: 'GET', path: '/v1/partners/{id}/stats' },
  getV1PartnersIdSummary: { method: 'GET', path: '/v1/partners/{id}/summary' },
  postV1CommissionsApproveDue: { method: 'POST', path: '/v1/commissions/approve-due' },
  postV1CommissionsIdHold: { method: 'POST', path: '/v1/commissions/{id}/hold' },
  postV1CommissionsIdApprove: { method: 'POST', path: '/v1/commissions/{id}/approve' },
  postV1CommissionsIdAdjust: { method: 'POST', path: '/v1/commissions/{id}/adjust' },
  postV1CommissionsIdSettle: { method: 'POST', path: '/v1/commissions/{id}/settle' },
  postV1CommissionsSettle: { method: 'POST', path: '/v1/commissions/settle' },
  postV1BillingConnections: { method: 'POST', path: '/v1/billing/connections' },
  getV1BillingConnections: { method: 'GET', path: '/v1/billing/connections' },
  putV1BillingConnectionsIdSecret: { method: 'PUT', path: '/v1/billing/connections/{id}/secret' },
  putV1BillingConnectionsIdCredentials: { method: 'PUT', path: '/v1/billing/connections/{id}/credentials' },
  getV1BillingConnectionsId: { method: 'GET', path: '/v1/billing/connections/{id}' },
  patchV1BillingConnectionsId: { method: 'PATCH', path: '/v1/billing/connections/{id}' },
  deleteV1BillingConnectionsId: { method: 'DELETE', path: '/v1/billing/connections/{id}' },
  putV1ProgramsIdStripeConnectAccount: { method: 'PUT', path: '/v1/programs/{id}/stripe-connect-account' },
  deleteV1ProgramsIdStripeConnectAccount: { method: 'DELETE', path: '/v1/programs/{id}/stripe-connect-account' },
  postV1BillingConnectionsIdEvents: { method: 'POST', path: '/v1/billing/connections/{id}/events' },
  postV1BillingConnectionsIdStripeForward: { method: 'POST', path: '/v1/billing/connections/{id}/stripe-forward' },
  putV1BillingAccountsAccountRefOwner: { method: 'PUT', path: '/v1/billing/accounts/{accountRef}/owner' },
  deleteV1BillingAccountsAccountRef: { method: 'DELETE', path: '/v1/billing/accounts/{accountRef}' },
  getV1BillingAccountsAccountRef: { method: 'GET', path: '/v1/billing/accounts/{accountRef}' },
  putV1BillingConnectionsIdValueMapping: { method: 'PUT', path: '/v1/billing/connections/{id}/value-mapping' },
  postV1BillingConnectionsIdValueMappingPreview: { method: 'POST', path: '/v1/billing/connections/{id}/value-mapping/preview' },
  postV1BillingConnectionsIdRotateSecret: { method: 'POST', path: '/v1/billing/connections/{id}/rotate-secret' },
  getV1BillingEvents: { method: 'GET', path: '/v1/billing/events' },
  postV1BillingEventsIdRelease: { method: 'POST', path: '/v1/billing/events/{id}/release' },
  getV1BillingInternalCustomers: { method: 'GET', path: '/v1/billing/internal-customers' },
  postV1BillingInternalCustomers: { method: 'POST', path: '/v1/billing/internal-customers' },
  deleteV1BillingInternalCustomersCustomerRef: { method: 'DELETE', path: '/v1/billing/internal-customers/{customerRef}' },
  putV1PartnersIdPayoutProfile: { method: 'PUT', path: '/v1/partners/{id}/payout-profile' },
  getV1PartnersIdPayoutProfile: { method: 'GET', path: '/v1/partners/{id}/payout-profile' },
  patchV1PartnersIdPayoutProfile: { method: 'PATCH', path: '/v1/partners/{id}/payout-profile' },
  postV1PartnersIdTaxForm: { method: 'POST', path: '/v1/partners/{id}/tax-form' },
  postV1PayoutRuns: { method: 'POST', path: '/v1/payout-runs' },
  getV1PayoutRuns: { method: 'GET', path: '/v1/payout-runs' },
  postV1PayoutRunsIdExecute: { method: 'POST', path: '/v1/payout-runs/{id}/execute' },
  postV1PayoutRunsIdCancel: { method: 'POST', path: '/v1/payout-runs/{id}/cancel' },
  getV1Payouts: { method: 'GET', path: '/v1/payouts' },
  getV1PartnersIdClawbacks: { method: 'GET', path: '/v1/partners/{id}/clawbacks' },
  postV1PayoutsIdStatus: { method: 'POST', path: '/v1/payouts/{id}/status' },
  getV1Tax1099: { method: 'GET', path: '/v1/tax/1099' },
  postV1FxRates: { method: 'POST', path: '/v1/fx-rates' },
  getV1FxRates: { method: 'GET', path: '/v1/fx-rates' },
  getV1OrgFxFeed: { method: 'GET', path: '/v1/org/fx-feed' },
  putV1OrgFxFeed: { method: 'PUT', path: '/v1/org/fx-feed' },
  postV1FxRatesSync: { method: 'POST', path: '/v1/fx-rates/sync' },
  postV1FxRatesClearOverride: { method: 'POST', path: '/v1/fx-rates/clear-override' },
  getV1PayoutConnections: { method: 'GET', path: '/v1/payout-connections' },
  putV1PayoutConnectionsProvider: { method: 'PUT', path: '/v1/payout-connections/{provider}' },
  deleteV1PayoutConnectionsProvider: { method: 'DELETE', path: '/v1/payout-connections/{provider}' },
  postV1FraudInvalidTrafficScan: { method: 'POST', path: '/v1/fraud/invalid-traffic/scan' },
  getV1FraudCases: { method: 'GET', path: '/v1/fraud/cases' },
  postV1FraudCasesIdResolve: { method: 'POST', path: '/v1/fraud/cases/{id}/resolve' },
  getV1PartnersIdQuality: { method: 'GET', path: '/v1/partners/{id}/quality' },
  postV1QualityRecompute: { method: 'POST', path: '/v1/quality/recompute' },
  postV1FraudDetectRings: { method: 'POST', path: '/v1/fraud/detect-rings' },
  getV1ReportsFilteredClicks: { method: 'GET', path: '/v1/reports/filtered-clicks' },
  getV1AnalyticsOverview: { method: 'GET', path: '/v1/analytics/overview' },
  getV1AnalyticsTimeseries: { method: 'GET', path: '/v1/analytics/timeseries' },
  getV1AnalyticsCohortLtv: { method: 'GET', path: '/v1/analytics/cohort-ltv' },
  getV1AnalyticsByGeo: { method: 'GET', path: '/v1/analytics/by-geo' },
  getV1AnalyticsByChannel: { method: 'GET', path: '/v1/analytics/by-channel' },
  getV1AnalyticsCouponPerformance: { method: 'GET', path: '/v1/analytics/coupon-performance' },
  getV1ReportsPartnerPerformance: { method: 'GET', path: '/v1/reports/partner-performance' },
  getV1ReportsProducts: { method: 'GET', path: '/v1/reports/products' },
  getV1CatalogItems: { method: 'GET', path: '/v1/catalog/items' },
  putV1CatalogItems: { method: 'PUT', path: '/v1/catalog/items' },
  deleteV1CatalogItemsId: { method: 'DELETE', path: '/v1/catalog/items/{id}' },
  getV1CatalogFeeds: { method: 'GET', path: '/v1/catalog/feeds' },
  postV1CatalogFeeds: { method: 'POST', path: '/v1/catalog/feeds' },
  deleteV1CatalogFeedsId: { method: 'DELETE', path: '/v1/catalog/feeds/{id}' },
  postV1CatalogFeedsIdSync: { method: 'POST', path: '/v1/catalog/feeds/{id}/sync' },
  postV1CatalogSync: { method: 'POST', path: '/v1/catalog/sync' },
  getV1PartnerStorefronts: { method: 'GET', path: '/v1/partner/storefronts' },
  putV1PartnerStorefronts: { method: 'PUT', path: '/v1/partner/storefronts' },
  putV1PartnerStorefrontsIdItems: { method: 'PUT', path: '/v1/partner/storefronts/{id}/items' },
  getV1PublicStorefrontsOrgSlugOrDomainSlug: { method: 'GET', path: '/v1/public/storefronts/{orgSlugOrDomain}/{slug}' },
  postV1PartnerStorefrontBarToken: { method: 'POST', path: '/v1/partner/storefront-bar/token' },
  getV1PartnerSmartlinks: { method: 'GET', path: '/v1/partner/smartlinks' },
  postV1PartnerSmartlinks: { method: 'POST', path: '/v1/partner/smartlinks' },
  deleteV1PartnerSmartlinksId: { method: 'DELETE', path: '/v1/partner/smartlinks/{id}' },
  putV1CallConnectionsProvider: { method: 'PUT', path: '/v1/call-connections/{provider}' },
  getV1CallConnectionsProvider: { method: 'GET', path: '/v1/call-connections/{provider}' },
  deleteV1CallConnectionsProvider: { method: 'DELETE', path: '/v1/call-connections/{provider}' },
  postV1ProgramsIdCallNumbers: { method: 'POST', path: '/v1/programs/{id}/call-numbers' },
  getV1ProgramsIdCallNumbers: { method: 'GET', path: '/v1/programs/{id}/call-numbers' },
  deleteV1ProgramsIdCallNumbersNumberId: { method: 'DELETE', path: '/v1/programs/{id}/call-numbers/{numberId}' },
  getV1Calls: { method: 'GET', path: '/v1/calls' },
  getV1PartnerCallNumbers: { method: 'GET', path: '/v1/partner/call-numbers' },
  getV1ProfitabilitySettings: { method: 'GET', path: '/v1/profitability/settings' },
  putV1ProfitabilitySettings: { method: 'PUT', path: '/v1/profitability/settings' },
  getV1ProfitabilityProducts: { method: 'GET', path: '/v1/profitability/products' },
  getV1ProfitabilityProductsProductRef: { method: 'GET', path: '/v1/profitability/products/{productRef}' },
  putV1ProfitabilityProductsProductRef: { method: 'PUT', path: '/v1/profitability/products/{productRef}' },
  deleteV1ProfitabilityProductsProductRef: { method: 'DELETE', path: '/v1/profitability/products/{productRef}' },
  postV1ProfitabilityRebuild: { method: 'POST', path: '/v1/profitability/rebuild' },
  getV1ProfitabilityRebuildJobId: { method: 'GET', path: '/v1/profitability/rebuild/{jobId}' },
  getV1RoiSummary: { method: 'GET', path: '/v1/roi/summary' },
  getV1RoiBreakdown: { method: 'GET', path: '/v1/roi/breakdown' },
  getV1RoiGrants: { method: 'GET', path: '/v1/roi/grants' },
  getV1RoiTraceCustomerRef: { method: 'GET', path: '/v1/roi/trace/{customerRef}' },
  getV1RoiPartnersIdTrace: { method: 'GET', path: '/v1/roi/partners/{id}/trace' },
  getV1RoiPatterns: { method: 'GET', path: '/v1/roi/patterns' },
  getV1RoiPatternsPattern: { method: 'GET', path: '/v1/roi/patterns/{pattern}' },
  postV1RoiPatternsPatternReview: { method: 'POST', path: '/v1/roi/patterns/{pattern}/review' },
  getV1RoiDataQuality: { method: 'GET', path: '/v1/roi/data-quality' },
  postV1ValueEvents: { method: 'POST', path: '/v1/value/events' },
  postV1ValueImport: { method: 'POST', path: '/v1/value/import' },
  getV1ValueImportJobId: { method: 'GET', path: '/v1/value/import/{jobId}' },
  postV1ImportNative: { method: 'POST', path: '/v1/import/native' },
  getV1PartnerKycStatus: { method: 'GET', path: '/v1/partner/kyc/status' },
  postV1PartnerKycSubmit: { method: 'POST', path: '/v1/partner/kyc/submit' },
  getV1PartnerMe: { method: 'GET', path: '/v1/partner/me' },
  getV1PartnerStats: { method: 'GET', path: '/v1/partner/stats' },
  getV1PartnerReportsProducts: { method: 'GET', path: '/v1/partner/reports/products' },
  getV1PartnerLinks: { method: 'GET', path: '/v1/partner/links' },
  postV1PartnerLinks: { method: 'POST', path: '/v1/partner/links' },
  getV1PartnerLinksIdTimeseries: { method: 'GET', path: '/v1/partner/links/{id}/timeseries' },
  getV1PartnerAssets: { method: 'GET', path: '/v1/partner/assets' },
  getV1PartnerDisputes: { method: 'GET', path: '/v1/partner/disputes' },
  postV1PartnerDisputes: { method: 'POST', path: '/v1/partner/disputes' },
  getV1PartnerCatalog: { method: 'GET', path: '/v1/partner/catalog' },
  getV1PartnerLinksMatch: { method: 'GET', path: '/v1/partner/links/match' },
  postV1PartnerLinksProduct: { method: 'POST', path: '/v1/partner/links/product' },
  postV1PartnerLinksDeep: { method: 'POST', path: '/v1/partner/links/deep' },
  getV1PartnerLinksIdQr: { method: 'GET', path: '/v1/partner/links/{id}/qr' },
  getV1PartnerReferrals: { method: 'GET', path: '/v1/partner/referrals' },
  getV1PartnerReferralsIdTransparency: { method: 'GET', path: '/v1/partner/referrals/{id}/transparency' },
  getV1PartnerPayouts: { method: 'GET', path: '/v1/partner/payouts' },
  getV1PartnerClawbacks: { method: 'GET', path: '/v1/partner/clawbacks' },
  putV1PartnerOrgsOrgIdPayoutProfile: { method: 'PUT', path: '/v1/partner/orgs/{orgId}/payout-profile' },
  postV1PartnerOrgsOrgIdTaxForm: { method: 'POST', path: '/v1/partner/orgs/{orgId}/tax-form' },
  getV1PartnerProgramsProgramIdLeaderboard: { method: 'GET', path: '/v1/partner/programs/{programId}/leaderboard' },
  postV1PartnerProgramsProgramIdApply: { method: 'POST', path: '/v1/partner/programs/{programId}/apply' },
  getV1PartnerFeedsProducts: { method: 'GET', path: '/v1/partner/feeds/products' },
  getV1PartnerFeedsCoupons: { method: 'GET', path: '/v1/partner/feeds/coupons' },
  getV1PartnerApiTokens: { method: 'GET', path: '/v1/partner/api-tokens' },
  postV1PartnerApiTokens: { method: 'POST', path: '/v1/partner/api-tokens' },
  deleteV1PartnerApiTokensId: { method: 'DELETE', path: '/v1/partner/api-tokens/{id}' },
  postV1PartnersIdPortalLink: { method: 'POST', path: '/v1/partners/{id}/portal-link' },
  getV1PortalLinksToken: { method: 'GET', path: '/v1/portal-links/{token}' },
  postV1WebhookEndpoints: { method: 'POST', path: '/v1/webhook-endpoints' },
  getV1WebhookEndpoints: { method: 'GET', path: '/v1/webhook-endpoints' },
  patchV1WebhookEndpointsId: { method: 'PATCH', path: '/v1/webhook-endpoints/{id}' },
  deleteV1WebhookEndpointsId: { method: 'DELETE', path: '/v1/webhook-endpoints/{id}' },
  getV1WebhookEndpointsId: { method: 'GET', path: '/v1/webhook-endpoints/{id}' },
  postV1WebhookEndpointsIdRotateSecret: { method: 'POST', path: '/v1/webhook-endpoints/{id}/rotate-secret' },
  getV1WebhookDeliveries: { method: 'GET', path: '/v1/webhook-deliveries' },
  getV1WebhookEndpointsIdDeliveries: { method: 'GET', path: '/v1/webhook-endpoints/{id}/deliveries' },
  getV1WebhookDeliveriesId: { method: 'GET', path: '/v1/webhook-deliveries/{id}' },
  postV1WebhookEndpointsIdReplay: { method: 'POST', path: '/v1/webhook-endpoints/{id}/replay' },
  postV1WebhookDeliveriesIdReplay: { method: 'POST', path: '/v1/webhook-deliveries/{id}/replay' },
  postV1SandboxSimulate: { method: 'POST', path: '/v1/sandbox/simulate' },
  getV1SandboxBillingFixtures: { method: 'GET', path: '/v1/sandbox/billing-fixtures' },
  postV1SandboxBillingFixtures: { method: 'POST', path: '/v1/sandbox/billing-fixtures' },
  getV1SandboxStripeFixtures: { method: 'GET', path: '/v1/sandbox/stripe-fixtures' },
  postV1SandboxStripeFixtures: { method: 'POST', path: '/v1/sandbox/stripe-fixtures' },
  postV1ImportProvider: { method: 'POST', path: '/v1/import/{provider}' },
  getV1OpenapiJson: { method: 'GET', path: '/v1/openapi.json' },
  getV1OpenapiYaml: { method: 'GET', path: '/v1/openapi.yaml' },
  getV1Branding: { method: 'GET', path: '/v1/branding' },
  putV1Branding: { method: 'PUT', path: '/v1/branding' },
  postV1BrandingLinkDomain: { method: 'POST', path: '/v1/branding/link-domain' },
  deleteV1BrandingLinkDomain: { method: 'DELETE', path: '/v1/branding/link-domain' },
  postV1BrandingLinkDomainVerify: { method: 'POST', path: '/v1/branding/link-domain/verify' },
  postV1BrandingDomain: { method: 'POST', path: '/v1/branding/domain' },
  deleteV1BrandingDomain: { method: 'DELETE', path: '/v1/branding/domain' },
  postV1BrandingDomainVerify: { method: 'POST', path: '/v1/branding/domain/verify' },
  getV1ProgramsIdLinkDomain: { method: 'GET', path: '/v1/programs/{id}/link-domain' },
  putV1ProgramsIdLinkDomain: { method: 'PUT', path: '/v1/programs/{id}/link-domain' },
  deleteV1ProgramsIdLinkDomain: { method: 'DELETE', path: '/v1/programs/{id}/link-domain' },
  postV1ProgramsIdLinkDomainVerify: { method: 'POST', path: '/v1/programs/{id}/link-domain/verify' },
  postV1EmbedTokens: { method: 'POST', path: '/v1/embed/tokens' },
  getV1EmbedSummary: { method: 'GET', path: '/v1/embed/summary' },
  postV1DiscoverySearch: { method: 'POST', path: '/v1/discovery/search' },
  postV1DiscoveryCorpus: { method: 'POST', path: '/v1/discovery/corpus' },
  getV1Prospects: { method: 'GET', path: '/v1/prospects' },
  postV1OutreachDraft: { method: 'POST', path: '/v1/outreach/draft' },
  getV1Outreach: { method: 'GET', path: '/v1/outreach' },
  postV1OutreachIdApprove: { method: 'POST', path: '/v1/outreach/{id}/approve' },
  postV1OutreachSendDue: { method: 'POST', path: '/v1/outreach/send-due' },
  postV1UnsubscribeToken: { method: 'POST', path: '/v1/unsubscribe/{token}' },
  getV1AssistantSuggestions: { method: 'GET', path: '/v1/assistant/suggestions' },
  putV1MarketplaceListing: { method: 'PUT', path: '/v1/marketplace/listing' },
  getV1MarketplaceListing: { method: 'GET', path: '/v1/marketplace/listing' },
  getV1PartnerMarketplace: { method: 'GET', path: '/v1/partner/marketplace' },
  getV1PartnerProfileVerified: { method: 'GET', path: '/v1/partner/profile/verified' },
  getV1Disputes: { method: 'GET', path: '/v1/disputes' },
  postV1DisputesIdResolve: { method: 'POST', path: '/v1/disputes/{id}/resolve' },
  getV1PartnerProfile: { method: 'GET', path: '/v1/partner/profile' },
  putV1PartnerProfile: { method: 'PUT', path: '/v1/partner/profile' },
  getV1Creators: { method: 'GET', path: '/v1/creators' },
  getV1CreatorsAccountId: { method: 'GET', path: '/v1/creators/{accountId}' },
  postV1CreatorsAccountIdInvite: { method: 'POST', path: '/v1/creators/{accountId}/invite' },
  postV1InvitationsIdWithdraw: { method: 'POST', path: '/v1/invitations/{id}/withdraw' },
  getV1Invitations: { method: 'GET', path: '/v1/invitations' },
  getV1PartnerInvitations: { method: 'GET', path: '/v1/partner/invitations' },
  postV1PartnerInvitationsIdAccept: { method: 'POST', path: '/v1/partner/invitations/{id}/accept' },
  postV1PartnerInvitationsIdDecline: { method: 'POST', path: '/v1/partner/invitations/{id}/decline' },
  getV1BillingPlan: { method: 'GET', path: '/v1/billing/plan' },
  postV1BillingCheckout: { method: 'POST', path: '/v1/billing/checkout' },
  postV1BillingPortal: { method: 'POST', path: '/v1/billing/portal' },
  postV1BillingActivate: { method: 'POST', path: '/v1/billing/activate' },
  getV1ProgramsIdRefereeReward: { method: 'GET', path: '/v1/programs/{id}/referee-reward' },
  putV1ProgramsIdRefereeReward: { method: 'PUT', path: '/v1/programs/{id}/referee-reward' },
  getV1Rewards: { method: 'GET', path: '/v1/rewards' },
  postV1Rewards: { method: 'POST', path: '/v1/rewards' },
  getV1RewardsLookupCode: { method: 'GET', path: '/v1/rewards/lookup/{code}' },
  postV1RewardsRedeemByCode: { method: 'POST', path: '/v1/rewards/redeem-by-code' },
  postV1RewardsIdRedeem: { method: 'POST', path: '/v1/rewards/{id}/redeem' },
  getV1RewardsGranted: { method: 'GET', path: '/v1/rewards/granted' },
  getV1RewardsRules: { method: 'GET', path: '/v1/rewards/rules' },
  putV1RewardsRulesKey: { method: 'PUT', path: '/v1/rewards/rules/{key}' },
  deleteV1RewardsRulesKey: { method: 'DELETE', path: '/v1/rewards/rules/{key}' },
  getV1ProgramsIdLinked: { method: 'GET', path: '/v1/programs/{id}/linked' },
  postV1ProgramsIdLinked: { method: 'POST', path: '/v1/programs/{id}/linked' },
  deleteV1ProgramsIdLinkedSourceProgramId: { method: 'DELETE', path: '/v1/programs/{id}/linked/{sourceProgramId}' },
  getV1ProgramsIdGroups: { method: 'GET', path: '/v1/programs/{id}/groups' },
  postV1ProgramsIdGroups: { method: 'POST', path: '/v1/programs/{id}/groups' },
  patchV1PartnerGroupsId: { method: 'PATCH', path: '/v1/partner-groups/{id}' },
  putV1ProgramsIdPartnersPartnerIdGroup: { method: 'PUT', path: '/v1/programs/{id}/partners/{partnerId}/group' },
  getV1ProgramsIdPromotions: { method: 'GET', path: '/v1/programs/{id}/promotions' },
  postV1ProgramsIdPromotions: { method: 'POST', path: '/v1/programs/{id}/promotions' },
  postV1PromotionsIdEnd: { method: 'POST', path: '/v1/promotions/{id}/end' },
  getV1PartnerGroups: { method: 'GET', path: '/v1/partner/groups' },
  postV1Contracts: { method: 'POST', path: '/v1/contracts' },
  getV1Contracts: { method: 'GET', path: '/v1/contracts' },
  postV1ContractsIdSend: { method: 'POST', path: '/v1/contracts/{id}/send' },
  getV1PartnerContracts: { method: 'GET', path: '/v1/partner/contracts' },
  postV1PartnerContractsIdAccept: { method: 'POST', path: '/v1/partner/contracts/{id}/accept' },
  postV1PartnerContractsIdDecline: { method: 'POST', path: '/v1/partner/contracts/{id}/decline' },
  putV1ProgramsIdIncrementality: { method: 'PUT', path: '/v1/programs/{id}/incrementality' },
  getV1Incrementality: { method: 'GET', path: '/v1/incrementality' },
  putV1ProgramsIdAutopricing: { method: 'PUT', path: '/v1/programs/{id}/autopricing' },
  getV1ProgramsIdAutopricing: { method: 'GET', path: '/v1/programs/{id}/autopricing' },
  postV1ProgramsIdAutopriceRun: { method: 'POST', path: '/v1/programs/{id}/autoprice/run' },
  getV1PassportPublicKey: { method: 'GET', path: '/v1/passport/public-key' },
  postV1PassportVerify: { method: 'POST', path: '/v1/passport/verify' },
  getV1PartnerPassport: { method: 'GET', path: '/v1/partner/passport' },
  getV1PartnerAdvanceOffer: { method: 'GET', path: '/v1/partner/advance/offer' },
  postV1PartnerAdvanceAccept: { method: 'POST', path: '/v1/partner/advance/accept' },
  getV1PartnerAdvance: { method: 'GET', path: '/v1/partner/advance' },
  putV1NetworkSettings: { method: 'PUT', path: '/v1/network/settings' },
  getV1NetworkSettings: { method: 'GET', path: '/v1/network/settings' },
  getV1NetworkJourney: { method: 'GET', path: '/v1/network/journey' },
  putV1ProgramsIdNegotiationPolicy: { method: 'PUT', path: '/v1/programs/{id}/negotiation-policy' },
  getV1ProgramsIdNegotiationPolicy: { method: 'GET', path: '/v1/programs/{id}/negotiation-policy' },
  getV1Negotiations: { method: 'GET', path: '/v1/negotiations' },
  getV1CleanroomConsent: { method: 'GET', path: '/v1/cleanroom/consent' },
  getV1CleanroomQuery: { method: 'GET', path: '/v1/cleanroom/query' },
  getV1Agents: { method: 'GET', path: '/v1/agents' },
  getV1AgentsRecommendations: { method: 'GET', path: '/v1/agents/recommendations' },
  getV1AdminMetrics: { method: 'GET', path: '/v1/admin/metrics' },
  getV1AdminOrgs: { method: 'GET', path: '/v1/admin/orgs' },
  postV1AdminOrgsIdSuspend: { method: 'POST', path: '/v1/admin/orgs/{id}/suspend' },
  postV1AdminOrgsIdPlan: { method: 'POST', path: '/v1/admin/orgs/{id}/plan' },
  postV1AdminOrgsIdUnsuspend: { method: 'POST', path: '/v1/admin/orgs/{id}/unsuspend' },
  getV1AdminPartnerAccounts: { method: 'GET', path: '/v1/admin/partner-accounts' },
  postV1AdminPartnerAccountsIdBan: { method: 'POST', path: '/v1/admin/partner-accounts/{id}/ban' },
  postV1AdminPartnerAccountsIdUnban: { method: 'POST', path: '/v1/admin/partner-accounts/{id}/unban' },
  getV1Notifications: { method: 'GET', path: '/v1/notifications' },
  postV1NotificationsIdRead: { method: 'POST', path: '/v1/notifications/{id}/read' },
  getV1PartnerNotifications: { method: 'GET', path: '/v1/partner/notifications' },
  postV1PartnerNotificationsIdRead: { method: 'POST', path: '/v1/partner/notifications/{id}/read' },
  postV1Assets: { method: 'POST', path: '/v1/assets' },
  getV1Assets: { method: 'GET', path: '/v1/assets' },
  deleteV1AssetsId: { method: 'DELETE', path: '/v1/assets/{id}' },
  postV1PartnerDeals: { method: 'POST', path: '/v1/partner/deals' },
  getV1PartnerDeals: { method: 'GET', path: '/v1/partner/deals' },
  getV1Deals: { method: 'GET', path: '/v1/deals' },
  postV1DealsIdApprove: { method: 'POST', path: '/v1/deals/{id}/approve' },
  postV1DealsIdReject: { method: 'POST', path: '/v1/deals/{id}/reject' },
  postV1DealsIdWon: { method: 'POST', path: '/v1/deals/{id}/won' },
  postV1ProgramsIdApplyLeveling: { method: 'POST', path: '/v1/programs/{id}/apply-leveling' },
  postV1PayoutRunsRunScheduled: { method: 'POST', path: '/v1/payout-runs/run-scheduled' },
  putV1PartnerOrgsOrgIdPostback: { method: 'PUT', path: '/v1/partner/orgs/{orgId}/postback' },
  getV1PartnerPostbackLogs: { method: 'GET', path: '/v1/partner/postback-logs' },
  getV1PartnerRecruit: { method: 'GET', path: '/v1/partner/recruit' },
  getV1PartnerAchievements: { method: 'GET', path: '/v1/partner/achievements' },
  getV1PartnerTerms: { method: 'GET', path: '/v1/partner/terms' },
  postV1PartnerTermsVersionIdAccept: { method: 'POST', path: '/v1/partner/terms/{versionId}/accept' },
  getV1ProgramsIdTermsAcceptances: { method: 'GET', path: '/v1/programs/{id}/terms-acceptances' },
  getV1SetupStatus: { method: 'GET', path: '/v1/setup/status' },
  getV1ExportAccounting: { method: 'GET', path: '/v1/export/accounting' },
  getV1ExportFull: { method: 'GET', path: '/v1/export/full' },
  postV1AnomaliesScan: { method: 'POST', path: '/v1/anomalies/scan' },
  getV1PrivacyExport: { method: 'GET', path: '/v1/privacy/export' },
  postV1PrivacyForget: { method: 'POST', path: '/v1/privacy/forget' },
  postV1PrivacyLookup: { method: 'POST', path: '/v1/privacy/lookup' },
  postV1PrivacyRequests: { method: 'POST', path: '/v1/privacy/requests' },
  getV1PrivacyRequests: { method: 'GET', path: '/v1/privacy/requests' },
  getV1PrivacyRequestsId: { method: 'GET', path: '/v1/privacy/requests/{id}' },
  getV1PrivacyRequestsIdResult: { method: 'GET', path: '/v1/privacy/requests/{id}/result' },
  getV1EmailSettings: { method: 'GET', path: '/v1/email/settings' },
  putV1EmailSettings: { method: 'PUT', path: '/v1/email/settings' },
  postV1EmailSettingsVerifyDomain: { method: 'POST', path: '/v1/email/settings/verify-domain' },
  getV1ProgramsIdEmailSettings: { method: 'GET', path: '/v1/programs/{id}/email-settings' },
  putV1ProgramsIdEmailSettings: { method: 'PUT', path: '/v1/programs/{id}/email-settings' },
  deleteV1ProgramsIdEmailSettings: { method: 'DELETE', path: '/v1/programs/{id}/email-settings' },
  postV1ProgramsIdEmailSettingsVerifyDomain: { method: 'POST', path: '/v1/programs/{id}/email-settings/verify-domain' },
  postV1ProgramsIdEmailSettingsTest: { method: 'POST', path: '/v1/programs/{id}/email-settings/test' },
  getV1EmailTemplates: { method: 'GET', path: '/v1/email/templates' },
  putV1EmailTemplatesEventLocale: { method: 'PUT', path: '/v1/email/templates/{event}/{locale}' },
  deleteV1EmailTemplatesEventLocale: { method: 'DELETE', path: '/v1/email/templates/{event}/{locale}' },
  postV1EmailPreview: { method: 'POST', path: '/v1/email/preview' },
  postV1EmailTest: { method: 'POST', path: '/v1/email/test' },
  putV1MeLocale: { method: 'PUT', path: '/v1/me/locale' },
  putV1MeRoiDigest: { method: 'PUT', path: '/v1/me/roi-digest' },
  getV1EmailUnsubscribe: { method: 'GET', path: '/v1/email/unsubscribe' },
  postV1EmailUnsubscribe: { method: 'POST', path: '/v1/email/unsubscribe' },
  putV1PartnerLocale: { method: 'PUT', path: '/v1/partner/locale' },
  getV1Integrations: { method: 'GET', path: '/v1/integrations' },
  putV1IntegrationsHubspot: { method: 'PUT', path: '/v1/integrations/hubspot' },
  putV1IntegrationsSegment: { method: 'PUT', path: '/v1/integrations/segment' },
  putV1IntegrationsLucida: { method: 'PUT', path: '/v1/integrations/lucida' },
  deleteV1IntegrationsKind: { method: 'DELETE', path: '/v1/integrations/{kind}' },
  postV1IntegrationsHubspotTest: { method: 'POST', path: '/v1/integrations/hubspot/test' },
  postV1IntegrationsSegmentTest: { method: 'POST', path: '/v1/integrations/segment/test' },
  postV1IntegrationsLucidaTest: { method: 'POST', path: '/v1/integrations/lucida/test' },
  getV1IntegrationsDeliveries: { method: 'GET', path: '/v1/integrations/deliveries' },
  postV1IntegrationsDeliveriesIdRetry: { method: 'POST', path: '/v1/integrations/deliveries/{id}/retry' },
  getV1ZapierEvents: { method: 'GET', path: '/v1/zapier/events' },
  postV1ZapierHooks: { method: 'POST', path: '/v1/zapier/hooks' },
  getV1ZapierHooks: { method: 'GET', path: '/v1/zapier/hooks' },
  deleteV1ZapierHooksId: { method: 'DELETE', path: '/v1/zapier/hooks/{id}' },
  getV1ZapierTriggersEvent: { method: 'GET', path: '/v1/zapier/triggers/{event}' },
  postV1ZapierConversions: { method: 'POST', path: '/v1/zapier/conversions' },
  postV1PartnerSecurityTotpSetup: { method: 'POST', path: '/v1/partner/security/totp/setup' },
  postV1PartnerSecurityTotpEnable: { method: 'POST', path: '/v1/partner/security/totp/enable' },
  postV1PartnerSecurityTotpDisable: { method: 'POST', path: '/v1/partner/security/totp/disable' },
  getV1PartnerSecurity: { method: 'GET', path: '/v1/partner/security' },
  postV1AuthConnections: { method: 'POST', path: '/v1/auth/connections' },
  getV1AuthConnections: { method: 'GET', path: '/v1/auth/connections' },
  getV1AuthConnectionsProviders: { method: 'GET', path: '/v1/auth/connections/providers' },
  getV1AuthConnectionsId: { method: 'GET', path: '/v1/auth/connections/{id}' },
  patchV1AuthConnectionsId: { method: 'PATCH', path: '/v1/auth/connections/{id}' },
  deleteV1AuthConnectionsId: { method: 'DELETE', path: '/v1/auth/connections/{id}' },
  putV1AuthConnectionsIdSecret: { method: 'PUT', path: '/v1/auth/connections/{id}/secret' },
  postV1AuthConnectionsIdRotateSecret: { method: 'POST', path: '/v1/auth/connections/{id}/rotate-secret' },
  postV1AuthConnectionsIdRevokePreviousSecret: { method: 'POST', path: '/v1/auth/connections/{id}/revoke-previous-secret' },
  postV1AuthConnectionsIdSignups: { method: 'POST', path: '/v1/auth/connections/{id}/signups' },
  postV1AuthConnectionsIdPartners: { method: 'POST', path: '/v1/auth/connections/{id}/partners' },
  postV1AuthConnectionsIdErase: { method: 'POST', path: '/v1/auth/connections/{id}/erase' },
  getV1AuthConnectionsIdExport: { method: 'GET', path: '/v1/auth/connections/{id}/export' },
  postV1AuthConnectionsIdPing: { method: 'POST', path: '/v1/auth/connections/{id}/ping' },
  putV1AuthConnectionsIdOrigins: { method: 'PUT', path: '/v1/auth/connections/{id}/origins' },
  patchV1AuthConnectionsIdOrigins: { method: 'PATCH', path: '/v1/auth/connections/{id}/origins' },
  postV1AuthConnectionsIdAliases: { method: 'POST', path: '/v1/auth/connections/{id}/aliases' },
  postV1AuthConnectionsIdUsers: { method: 'POST', path: '/v1/auth/connections/{id}/users' },
  postV1AuthConnectionsIdWidgetTokens: { method: 'POST', path: '/v1/auth/connections/{id}/widget-tokens' },
  getV1AuthConnectionsIdUsersCustomerRefReferral: { method: 'GET', path: '/v1/auth/connections/{id}/users/{customerRef}/referral' },
  postV1AuthConnectionsIdAccounts: { method: 'POST', path: '/v1/auth/connections/{id}/accounts' },
  postV1AuthConnectionsIdSignals: { method: 'POST', path: '/v1/auth/connections/{id}/signals' },
  postV1AuthConnectionsInstall: { method: 'POST', path: '/v1/auth/connections/install' },
  getV1OauthAuthorize: { method: 'GET', path: '/v1/oauth/authorize' },
  postV1OauthToken: { method: 'POST', path: '/v1/oauth/token' },
  getV1ProductLinks: { method: 'GET', path: '/v1/product-links' },
  postV1ProductLinks: { method: 'POST', path: '/v1/product-links' },
  deleteV1ProductLinksId: { method: 'DELETE', path: '/v1/product-links/{id}' },
  getV1OrgSso: { method: 'GET', path: '/v1/org/sso' },
  patchV1OrgSso: { method: 'PATCH', path: '/v1/org/sso' },
  postV1OrgSsoLink: { method: 'POST', path: '/v1/org/sso/link' },
  postV1OrgSsoTickets: { method: 'POST', path: '/v1/org/sso/tickets' },
  postV1OrgSsoTicketsIdRevoke: { method: 'POST', path: '/v1/org/sso/tickets/{id}/revoke' },
  getV1OrgSsoConnectionsIdSamlMetadata: { method: 'GET', path: '/v1/org/sso/connections/{id}/saml-metadata' },
  putV1OrgSsoDirect: { method: 'PUT', path: '/v1/org/sso/direct' },
  deleteV1OrgSsoDirect: { method: 'DELETE', path: '/v1/org/sso/direct' },
  postV1OrgSsoDirectTest: { method: 'POST', path: '/v1/org/sso/direct/test' },
  postV1PartnerAuthWalletNonce: { method: 'POST', path: '/v1/partner/auth/wallet/nonce' },
  postV1PartnerAuthWalletVerify: { method: 'POST', path: '/v1/partner/auth/wallet/verify' },
  postV1OnchainConnections: { method: 'POST', path: '/v1/onchain/connections' },
  getV1OnchainConnections: { method: 'GET', path: '/v1/onchain/connections' },
  getV1PublicProgramsHandle: { method: 'GET', path: '/v1/public/programs/{handle}' },
  postV1PublicProgramsHandleJoin: { method: 'POST', path: '/v1/public/programs/{handle}/join' },
  getV1IntegrationHealth: { method: 'GET', path: '/v1/integration-health' },
  getV1Plans: { method: 'GET', path: '/v1/plans' },
  getV1Events: { method: 'GET', path: '/v1/events' },
  getV1SupportContext: { method: 'GET', path: '/v1/support/context' },
  getV1SupportApps: { method: 'GET', path: '/v1/support/apps' },
  putV1SupportAppsAdapter: { method: 'PUT', path: '/v1/support/apps/{adapter}' },
  deleteV1SupportAppsAdapter: { method: 'DELETE', path: '/v1/support/apps/{adapter}' },
  postV1SupportAppsAdapterTest: { method: 'POST', path: '/v1/support/apps/{adapter}/test' },
  getV1SupportPlatformChatlyAnswers: { method: 'GET', path: '/v1/support/platform/chatly-answers' },
  postV1SupportPlatformChatlyCard: { method: 'POST', path: '/v1/support/platform/chatly-card' },
  postV1SupportCardsOrgIdAdapter: { method: 'POST', path: '/v1/support/cards/{orgId}/{adapter}' },
  getV1SupportCardsOrgIdAdapter: { method: 'GET', path: '/v1/support/cards/{orgId}/{adapter}' },
  getV1PrivacyExecutors: { method: 'GET', path: '/v1/privacy/executors' },
  postV1PrivacyExecutorKeys: { method: 'POST', path: '/v1/privacy/executor-keys' },
  deleteV1PrivacyExecutorsAdapter: { method: 'DELETE', path: '/v1/privacy/executors/{adapter}' },
  postV1PrivacyExecutorsAdapterCheck: { method: 'POST', path: '/v1/privacy/executors/{adapter}/check' },
  getV1PrivacyExecutorRequests: { method: 'GET', path: '/v1/privacy/executor-requests' },
  postV1AccountClose: { method: 'POST', path: '/v1/account/close' },
  getV1ClicksConsentCoverage: { method: 'GET', path: '/v1/clicks/consent-coverage' },
  getV1ClicksId: { method: 'GET', path: '/v1/clicks/{id}' },
  getV1OrgTrackingConsent: { method: 'GET', path: '/v1/org/tracking-consent' },
  putV1OrgTrackingConsent: { method: 'PUT', path: '/v1/org/tracking-consent' },
  getV1OrgConsentPartnersCookiemunch: { method: 'GET', path: '/v1/org/consent-partners/cookiemunch' },
  putV1OrgConsentPartnersCookiemunch: { method: 'PUT', path: '/v1/org/consent-partners/cookiemunch' },
  postV1OrgConsentPartnersCookiemunchLink: { method: 'POST', path: '/v1/org/consent-partners/cookiemunch/link' },
  postV1OrgConsentPartnersCookiemunchLookupTest: { method: 'POST', path: '/v1/org/consent-partners/cookiemunch/lookup-test' },
  patchV1OrgConsentPartnersCookiemunchSitesCbid: { method: 'PATCH', path: '/v1/org/consent-partners/cookiemunch/sites/{cbid}' },
  getV1OrgConsentPartnersCookiemunchEvents: { method: 'GET', path: '/v1/org/consent-partners/cookiemunch/events' },
  postV1OrgConsentPartnersCookiemunchStampsCheck: { method: 'POST', path: '/v1/org/consent-partners/cookiemunch/stamps/check' },
  postV1OrgsOrgIdPrivacyExecutorKey: { method: 'POST', path: '/v1/orgs/{orgId}/privacy/executor-key' },
  getV1OrgHostedPages: { method: 'GET', path: '/v1/org/hosted-pages' },
  putV1OrgHostedPages: { method: 'PUT', path: '/v1/org/hosted-pages' },
  postV1OrgHostedPagesCheck: { method: 'POST', path: '/v1/org/hosted-pages/check' },
  getV1HostsCurrentChatIdentity: { method: 'GET', path: '/v1/hosts/current/chat-identity' },
  getV1PortalTheme: { method: 'GET', path: '/v1/portal/theme' },
  getV1PortalThemeSchema: { method: 'GET', path: '/v1/portal/theme/schema' },
  getV1PortalThemeCompiled: { method: 'GET', path: '/v1/portal/theme/compiled' },
  putV1PortalThemeDraft: { method: 'PUT', path: '/v1/portal/theme/draft' },
  patchV1PortalThemeDraft: { method: 'PATCH', path: '/v1/portal/theme/draft' },
  deleteV1PortalThemeDraft: { method: 'DELETE', path: '/v1/portal/theme/draft' },
  postV1PortalThemePublish: { method: 'POST', path: '/v1/portal/theme/publish' },
  getV1PortalThemeVersions: { method: 'GET', path: '/v1/portal/theme/versions' },
  postV1PortalThemeVersionsIdRestore: { method: 'POST', path: '/v1/portal/theme/versions/{id}/restore' },
  postV1PortalThemePreview: { method: 'POST', path: '/v1/portal/theme/preview' },
  postV1PortalThemeImportBrand: { method: 'POST', path: '/v1/portal/theme/import-brand' },
  getV1StripeCreditsConnection: { method: 'GET', path: '/v1/stripe-credits/connection' },
  putV1StripeCreditsConnection: { method: 'PUT', path: '/v1/stripe-credits/connection' },
  deleteV1StripeCreditsConnection: { method: 'DELETE', path: '/v1/stripe-credits/connection' },
  getV1ProgramsIdStripeCredits: { method: 'GET', path: '/v1/programs/{id}/stripe-credits' },
  putV1ProgramsIdStripeCredits: { method: 'PUT', path: '/v1/programs/{id}/stripe-credits' },
  postV1ProgramsIdStripeCreditsRequeue: { method: 'POST', path: '/v1/programs/{id}/stripe-credits/requeue' },
  getV1ProgramsIdStripeCreditsLog: { method: 'GET', path: '/v1/programs/{id}/stripe-credits/log' },
  getV1ProgramsIdCreditRail: { method: 'GET', path: '/v1/programs/{id}/credit-rail' },
  putV1ProgramsIdCreditRail: { method: 'PUT', path: '/v1/programs/{id}/credit-rail' },
  postV1ProgramsIdCreditRailRequeue: { method: 'POST', path: '/v1/programs/{id}/credit-rail/requeue' },
  getV1ProgramsIdCreditRailLog: { method: 'GET', path: '/v1/programs/{id}/credit-rail/log' },
  postWebhooksBillingConnectionId: { method: 'POST', path: '/webhooks/billing/{connectionId}' },
  postWebhooksAuthConnectionId: { method: 'POST', path: '/webhooks/auth/{connectionId}' },
  postWebhooksSsoProvider: { method: 'POST', path: '/webhooks/sso/{provider}' },
  postWebhooksAtlas: { method: 'POST', path: '/webhooks/atlas' },
  postWebhooksOnchainConnectionId: { method: 'POST', path: '/webhooks/onchain/{connectionId}' },
  postWebhooksPayoutsProvider: { method: 'POST', path: '/webhooks/payouts/{provider}' },
  postWebhooksStripeBilling: { method: 'POST', path: '/webhooks/stripe-billing' },
  postWebhooksCookiemunchConsent: { method: 'POST', path: '/webhooks/cookiemunch/consent' },
  postWebhooksCallsTwilioOrgToken: { method: 'POST', path: '/webhooks/calls/twilio/{orgToken}' },
  postWebhooksCallsTwilioOrgTokenStatus: { method: 'POST', path: '/webhooks/calls/twilio/{orgToken}/status' },
  postWebhooksCallsWebhookOrgToken: { method: 'POST', path: '/webhooks/calls/webhook/{orgToken}' },
  getTOrgTokenThemeCss: { method: 'GET', path: '/t/{orgToken}/theme.css' },
  getEmbedJs: { method: 'GET', path: '/embed.js' },
  getEmbedSignupJs: { method: 'GET', path: '/embed-signup.js' },
  postApiPrivacyLookup: { method: 'POST', path: '/api/privacy/lookup' },
  postApiPrivacyRequests: { method: 'POST', path: '/api/privacy/requests' },
  getApiPrivacyRequestsId: { method: 'GET', path: '/api/privacy/requests/{id}' },
  postApiPrivacyRequestsIdCancel: { method: 'POST', path: '/api/privacy/requests/{id}/cancel' },
  postApiPrivacyOrgsOrgIdLookup: { method: 'POST', path: '/api/privacy/orgs/{orgId}/lookup' },
  postApiPrivacyOrgsOrgIdRequests: { method: 'POST', path: '/api/privacy/orgs/{orgId}/requests' },
  getApiPrivacyOrgsOrgIdRequestsId: { method: 'GET', path: '/api/privacy/orgs/{orgId}/requests/{id}' },
  postApiPrivacyOrgsOrgIdDsarAdapter: { method: 'POST', path: '/api/privacy/orgs/{orgId}/dsar/{adapter}' },
  getLeadOrgTokenCode: { method: 'GET', path: '/lead/{orgToken}/{code}' },
  postLeadOrgTokenCode: { method: 'POST', path: '/lead/{orgToken}/{code}' },
  getV1Graphql: { method: 'GET', path: '/v1/graphql' },
  postV1Graphql: { method: 'POST', path: '/v1/graphql' },
} as const;

export type OperationId = keyof typeof operations;
