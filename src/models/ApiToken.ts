/**
 * A bearer token issued to an organization by the `authzDynamic` plugin. It
 * grants read, write and delete on that organization's users and groups only.
 */
export interface ApiToken {
  /** Token identifier, `<organizationId>-<12 hex digits>`. */
  id: string;
  /** Organization the token is scoped to (ldap-rest calls it the tenant). */
  tenant: string;
  /** Human-readable label; omitted when unset. */
  name?: string;
  /** Creation date (ISO 8601); omitted when the directory does not return it. */
  createdAt?: string;
}

/** Optional details of a token to issue. */
export interface CreateApiTokenRequest {
  /** Human-readable label. */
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
