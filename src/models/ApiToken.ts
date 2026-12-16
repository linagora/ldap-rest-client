/**
 * A bearer token issued to a tenant (an organization) by the `authzDynamic`
 * plugin. It grants read, write and delete on the tenant's own branches only.
 */
export interface ApiToken {
  /** Token identifier, `<tenant>-<12 hex digits>`. */
  id: string;
  /** Tenant the token is scoped to. */
  tenant: string;
  /** Human-readable label; omitted when unset. */
  name?: string;
  /** Creation date (ISO 8601); omitted when the directory does not return it. */
  createdAt?: string;
}

/** Request body for issuing a token. */
export interface CreateApiTokenRequest {
  /** Tenant to scope the token to: letters, digits, `.`, `_`, `-`. */
  tenant: string;
  /** Optional human-readable label. */
  name?: string;
}

/**
 * Response returned when a token is issued. The secret is included here and
 * never returned again, so it must be handed over immediately.
 */
export interface ApiTokenCreated extends ApiToken {
  /** The bearer secret. */
  token: string;
}

/**
 * Response returned when a token is revoked. The operation is idempotent, so
 * the `id` is echoed back even when the token was already absent.
 */
export interface DeleteApiTokenResponse {
  /** Identifier of the revoked token. */
  id: string;
}
