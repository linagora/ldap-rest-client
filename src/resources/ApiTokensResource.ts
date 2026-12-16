import { BaseResource } from './BaseResource';
import type {
  ApiToken,
  ApiTokenCreated,
  CreateApiTokenRequest,
  DeleteApiTokenResponse,
} from '../models';

const PATH = '/api/v1/authz-dynamic/tokens';

/**
 * API tokens resource - issues and revokes organization tokens
 *
 * An organization token lets an external client (a customer's SCIM
 * provisioning, for instance) reach LDAP-REST scoped to its own organization.
 * Backed by the `core/auth/authzDynamic` plugin's token API, which calls the
 * organization a tenant; the calling service must be listed in
 * `--authz-dynamic-token-admin`.
 *
 * @example
 * ```typescript
 * const client = new LdapRestClient(config);
 *
 * // Issue a token (the secret is returned only here)
 * const { id, token } = await client.apiTokens.create('org_abc123', { name: 'SCIM' });
 *
 * // List an organization's tokens
 * const tokens = await client.apiTokens.list('org_abc123');
 *
 * // Revoke one
 * await client.apiTokens.delete(id);
 * ```
 */
export class ApiTokensResource extends BaseResource {
  /**
   * Lists issued tokens, never their secrets
   *
   * @param {string} [organizationId] - Only the tokens of this organization
   * @returns {Promise<ApiToken[]>} The tokens, sorted by id
   * @throws {ForbiddenError} When the calling service may not manage tokens
   * @throws {ApiError} On other API errors
   */
  list = async (organizationId?: string): Promise<ApiToken[]> => {
    return this.http.get(`${PATH}${this.buildQueryString({ tenant: organizationId })}`);
  };

  /**
   * Issues a token scoped to an organization's users and groups
   *
   * @param {string} organizationId - Organization to scope the token to
   * @param {CreateApiTokenRequest} [data] - Optional label
   * @returns {Promise<ApiTokenCreated>} The token and its one-time secret
   * @throws {ValidationError} When the organization id is not a valid tenant name
   * @throws {NotFoundError} When the organization's branches do not exist
   * @throws {ForbiddenError} When the calling service may not manage tokens
   * @throws {ApiError} On other API errors
   */
  create = async (
    organizationId: string,
    data: CreateApiTokenRequest = {}
  ): Promise<ApiTokenCreated> => {
    return this.http.post(PATH, { ...data, tenant: organizationId });
  };

  /**
   * Revokes a token; it is refused from the next request on
   *
   * Idempotent: revoking an unknown token still succeeds.
   *
   * @param {string} id - Token identifier
   * @returns {Promise<DeleteApiTokenResponse>} The revoked token's id
   * @throws {ForbiddenError} When the calling service may not manage tokens
   * @throws {ApiError} On other API errors
   */
  delete = async (id: string): Promise<DeleteApiTokenResponse> => {
    return this.http.delete(`${PATH}/${encodeURIComponent(id)}`);
  };
}
