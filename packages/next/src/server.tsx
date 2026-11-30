/**
 * `@referalli/next/server`: the referral panel as a React Server Component.
 *
 *   import { ReferralPanel } from '@referalli/next/server';
 *   <ReferralPanel programId="prg_…" trackingToken="tk_…" customerRef={user.id} />
 *
 * It fetches the signed-in user's code and link on the server with your `rk_`
 * key (`REFERALLI_API_KEY`), so the page needs no `widget.js`. Only the copy
 * button is a client island.
 */
import type { ReactNode } from 'react';
import { ApiError, Referalli, type GetTOrgTokenWidgetMeResponse } from '@referalli/sdk';
import { ReferralLink } from '@referalli/react';
import { LivePanelSwap } from './live-panel.js';

/** The user's referral data (`GET /t/{tk}/widget/me`) plus the widget token it was read with. */
export type ReferralPanelData = GetTOrgTokenWidgetMeResponse & { token: string; expiresAt: string };

export interface GetReferralPanelInput {
  programId: string;
  /** The signed-in user, as you filed them with Referalli (associate's customerRef or the partner's externalRef). */
  customerRef: string;
  /** Your public tracking token (`tk_…`). */
  trackingToken: string;
  /** Enrolls the user on demand when the program's `settings.widget.autoEnroll` is on. */
  email?: string;
  displayName?: string;
  /** Widget token lifetime, 60–3600 s (matters only with `live`). Default 900. */
  ttlSeconds?: number;
  /** Default `new Referalli()` (reads `REFERALLI_API_KEY`). */
  client?: Referalli;
}

/**
 * The user's referral code, link, share links and progress, or `null` when
 * they are not a partner in the program (or no longer active). Server only.
 */
export async function getReferralPanel(input: GetReferralPanelInput): Promise<ReferralPanelData | null> {
  const client = input.client ?? new Referalli();
  try {
    const minted = await client.widget.tokens({
      programId: input.programId,
      customerRef: input.customerRef,
      ...(input.email ? { email: input.email } : {}),
      ...(input.displayName ? { displayName: input.displayName } : {}),
      ...(input.ttlSeconds ? { ttlSeconds: input.ttlSeconds } : {}),
    });
    const me = await client.request<GetTOrgTokenWidgetMeResponse>({
      method: 'GET',
      path: `/t/${encodeURIComponent(input.trackingToken)}/widget/me`,
      // The widget token, not the rk_ key: /t/* is the public tracking host.
      headers: { authorization: `Widget ${minted.token}` },
    });
    return { ...me, token: minted.token, expiresAt: minted.expiresAt };
  } catch (err) {
    // 404: not enrolled (autoEnroll off, or no email to enroll with); 401: the partner was banned or archived.
    if (err instanceof ApiError && (err.status === 404 || err.status === 401)) return null;
    throw err;
  }
}

export interface GetReferrerSummaryInput extends Omit<GetReferralPanelInput, 'trackingToken' | 'ttlSeconds'> {
  /** Your public tracking token (`tk_…`); optional, the token mint names where to read. */
  trackingToken?: string;
  /** The next page of referrals or commissions: `nextCursors` from the previous answer. */
  referralsAfter?: string;
  commissionsAfter?: string;
}

/**
 * Everything the referral widget shows, as JSON, for your own UI: code and
 * link, progress, balances, referrals (masked labels) and commissions with
 * `releasesAt`, payout status, terms, `program.howItWorksMd` and `portalLink`.
 * `null` when the user is not a partner in the program (or no longer active).
 * Server only (uses your `rk_` key).
 *
 *   const summary = await getReferrerSummary({ programId: 'prg_…', customerRef: user.id });
 */
export async function getReferrerSummary(input: GetReferrerSummaryInput): Promise<GetTOrgTokenWidgetMeResponse | null> {
  const client = input.client ?? new Referalli();
  try {
    const minted = await client.widget.tokens({
      programId: input.programId,
      customerRef: input.customerRef,
      ...(input.email ? { email: input.email } : {}),
      ...(input.displayName ? { displayName: input.displayName } : {}),
      ttlSeconds: 60,
    });
    // The mint answers `meUrl`; read it through the client's own base URL.
    const meUrl = (minted as { meUrl?: string }).meUrl;
    const path = input.trackingToken ? `/t/${encodeURIComponent(input.trackingToken)}/widget/me` : meUrl ? new URL(meUrl).pathname : null;
    if (!path) throw new Error('getReferrerSummary: pass trackingToken (this API answered no meUrl)');
    return await client.request<GetTOrgTokenWidgetMeResponse>({
      method: 'GET',
      path,
      query: {
        ...(input.referralsAfter ? { referralsAfter: input.referralsAfter } : {}),
        ...(input.commissionsAfter ? { commissionsAfter: input.commissionsAfter } : {}),
      },
      headers: { authorization: `Widget ${minted.token}` },
    });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 401)) return null;
    throw err;
  }
}

export interface ReferralPanelProps extends Omit<GetReferralPanelInput, 'customerRef'> {
  /** The signed-in user's id. Or pass `getCustomerRef`. Neither, or an empty value, renders nothing. */
  customerRef?: string | null;
  /** Reads the user from your session, e.g. `async () => (await getSession())?.user.id`. */
  getCustomerRef?: () => string | null | undefined | Promise<string | null | undefined>;
  /** After hydration, swap to the live widget (`widget.js`: share buttons, progress, earnings). Default false. */
  live?: boolean;
  /** Defaults to `client.baseUrl`. */
  baseUrl?: string;
  lang?: string;
  className?: string;
  /** Apply the default look to the link and copy button. Default false (unstyled). */
  styled?: boolean;
  codeLabel?: ReactNode;
  copyLabel?: ReactNode;
  copiedLabel?: ReactNode;
  /** Render it yourself: `{(d) => <p>{d.code}</p>}`. */
  children?: (data: ReferralPanelData) => ReactNode;
}

/**
 * The signed-in customer's referral panel, rendered on the server: their code
 * and link with a copy button. Renders nothing when there is no user or they
 * are not enrolled.
 */
export async function ReferralPanel(props: ReferralPanelProps): Promise<ReactNode> {
  const customerRef = props.customerRef ?? (await props.getCustomerRef?.());
  if (!customerRef) return null;
  const client = props.client ?? new Referalli(props.baseUrl ? { baseUrl: props.baseUrl } : {});
  const data = await getReferralPanel({ ...props, customerRef, client });
  if (!data) return null;
  const panel = props.children ? (
    props.children(data)
  ) : (
    <div data-referalli="referral-panel" className={props.className}>
      {data.code ? (
        <p data-referalli="referral-code">
          {props.codeLabel ?? 'Your code'} <strong>{data.code}</strong>
        </p>
      ) : null}
      {data.link ? <ReferralLink url={data.link} styled={props.styled} copyLabel={props.copyLabel} copiedLabel={props.copiedLabel} /> : null}
    </div>
  );
  if (!props.live) return panel;
  return (
    <LivePanelSwap token={data.token} trackingToken={props.trackingToken} baseUrl={props.baseUrl ?? client.baseUrl} lang={props.lang} className={props.className}>
      {panel}
    </LivePanelSwap>
  );
}

/** The Stripe event types Referalli uses; others are skipped without a request. */
const FORWARDED_STRIPE_TYPES = new Set([
  'invoice.paid',
  'charge.refunded',
  'charge.dispute.created',
  'customer.subscription.created',
  'customer.subscription.deleted',
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
]);

export interface ForwardStripeEventOptions {
  /** Default `REFERALLI_BILLING_CONNECTION_ID`. */
  connectionId?: string;
  /** The connection secret. Default `REFERALLI_BILLING_SECRET`. */
  secret?: string;
  /** Default `REFERALLI_BASE_URL`, else `https://referalli.com`. */
  baseUrl?: string;
  /** Milliseconds before giving up. Default 4000. */
  timeoutMs?: number;
  /** A custom fetch (tests). */
  fetch?: (input: string, init: RequestInit) => Promise<Response>;
  /**
   * Which payments and subscription events are this app's, on a Stripe account several products share. A key (or keys): the
   * object (or its subscription or first line) must carry it in `metadata`; a mapping: those exact values. Others are `skipped`
   * and never sent. Refunds and disputes are always sent: they only reverse what a forwarded payment earned.
   * Default `"referalli_customer_ref"`; `false` forwards everything.
   */
  onlyWithMetadata?: string | string[] | Record<string, string> | false;
}

/** The Stripe event types that can earn, so `onlyWithMetadata` applies to them. */
const EARNING_STRIPE_TYPES = new Set(['invoice.paid', 'customer.subscription.created', 'customer.subscription.deleted', 'checkout.session.completed', 'checkout.session.async_payment_succeeded']);

type Meta = Record<string, unknown> | null | undefined;
interface StripeObjectMeta {
  metadata?: Meta;
  subscription_details?: { metadata?: Meta } | null;
  parent?: { subscription_details?: { metadata?: Meta } | null } | null;
  lines?: { data?: Array<{ metadata?: Meta }> } | null;
}

/** Whether a Stripe event passes `onlyWithMetadata` (exported for tests). */
export function stripeEventIsOwn(event: { type: string; data: { object: unknown } }, only: ForwardStripeEventOptions['onlyWithMetadata'] = 'referalli_customer_ref'): boolean {
  if (only === false || !EARNING_STRIPE_TYPES.has(event.type)) return true;
  const o = (event.data.object ?? {}) as StripeObjectMeta;
  const metas = [o.metadata, o.subscription_details?.metadata, o.parent?.subscription_details?.metadata, o.lines?.data?.[0]?.metadata];
  const want: Array<[string, string | null]> =
    typeof only === 'string' ? [[only, null]] : Array.isArray(only) ? only.map((k) => [k, null]) : Object.entries(only);
  const has = (k: string, v: string | null) => metas.some((m) => typeof m?.[k] === 'string' && m[k] !== '' && (v === null || m[k] === v));
  // Keys: any one of them; a mapping: every value.
  return typeof only === 'object' && !Array.isArray(only) ? want.every(([k, v]) => has(k, v)) : want.some(([k, v]) => has(k, v));
}

export interface ForwardStripeEventResult {
  /** `sent`: Referalli took it. `retry`: transient failure, answer Stripe with a 5xx so it redelivers. `skipped`: nothing to send, or a final refusal: answer 200. */
  status: 'sent' | 'skipped' | 'retry';
  httpStatus?: number;
  error?: string;
}

/**
 * Forwards a verified Stripe event to a `generic` billing connection, signed with the connection secret:
 *
 *   const r = await forwardStripeEvent(event);
 *   if (r.status === 'retry') return new Response('retry', { status: 503 });
 *
 * Never throws. Types Referalli does not use are skipped; network errors, timeouts, 5xx, 408 and 429 are `retry`;
 * any other refusal is final (`skipped` with the error), so Stripe is not asked to redeliver it.
 */
export async function forwardStripeEvent(
  event: { id: string; type: string; created: number; data: { object: unknown } },
  opts: ForwardStripeEventOptions = {},
): Promise<ForwardStripeEventResult> {
  if (!FORWARDED_STRIPE_TYPES.has(event.type)) return { status: 'skipped' };
  // A shared Stripe account sends every product's events to every endpoint: another product's payment is never posted.
  if (!stripeEventIsOwn(event, opts.onlyWithMetadata)) return { status: 'skipped', error: 'not this app\'s event (onlyWithMetadata)' };
  const env = (k: string) => (typeof process !== 'undefined' ? process.env[k] : undefined);
  const connectionId = opts.connectionId ?? env('REFERALLI_BILLING_CONNECTION_ID');
  const secret = opts.secret ?? env('REFERALLI_BILLING_SECRET');
  if (!connectionId || !secret) {
    return { status: 'skipped', error: 'set REFERALLI_BILLING_CONNECTION_ID and REFERALLI_BILLING_SECRET (or pass connectionId and secret)' };
  }
  const client = new Referalli({
    apiKey: '',
    maxRetries: 0,
    timeout: opts.timeoutMs ?? 4000,
    ...(opts.baseUrl ? { baseUrl: opts.baseUrl } : {}),
    ...(opts.fetch ? { fetch: opts.fetch } : {}),
  });
  try {
    await client.billing.connections.stripeForward(connectionId, event as never, undefined, { signWith: secret });
    return { status: 'sent' };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    if (!(err instanceof ApiError)) return { status: 'retry', error };
    const s = err.status;
    return { status: s >= 500 || s === 408 || s === 429 ? 'retry' : 'skipped', httpStatus: s, error };
  }
}
