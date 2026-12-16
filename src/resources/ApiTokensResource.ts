import { BaseResource } from './BaseResource';
import type {
  ApiToken,
  ApiTokenCreated,
  CreateApiTokenRequest,
  DeleteApiTokenResponse,
} from '../models';

const PATH = '/api/v1/authz-dynamic/tokens';

/**
 * API tokens resource - issues and revokes tenant tokens
 *
 * A tenant token lets an external client (a customer's SCIM provisioning, for
 * instance) reach LDAP-REST scoped to its own organization. Backed by the
 * `core/auth/authzDynamic` plugin's token API; the calling service must be
 * listed in `--authz-dynamic-token-admin`.
 *
 * @example
 * ```typescript
 * const client = new LdapRestClient(config);
 *
 * // Issue a token (the secret is returned only here)
 * const { id, token } = await client.apiTokens.create({ tenant: 'acme', name: 'SCIM' });
 *
 * // List a tenant's tokens
 * const tokens = await client.apiTokens.list('acme');
 *
 * // Revoke one
 * await client.apiTokens.delete(id);
 * ```
 */
export class ApiTokensResource extends BaseResource {
  /**
   * Lists issued tokens, never their secrets
   *
   * @param {string} [tenant] - Only the tokens of this tenant
   * @returns {Promise<ApiToken[]>} The tokens, sorted by id
   * @throws {ForbiddenError} When the calling service may not manage tokens
   * @throws {ApiError} On other API errors
   */
  list = async (tenant?: string): Promise<ApiToken[]> => {
    return this.http.get(`${PATH}${this.buildQueryString({ tenant })}`);
  };

  /**
   * Issues a token scoped to a tenant's branches
   *
   * @param {CreateApiTokenRequest} data - Tenant and optional label
   * @returns {Promise<ApiTokenCreated>} The token and its one-time secret
   * @throws {ValidationError} When the tenant name is invalid
   * @throws {NotFoundError} When the tenant's branches do not exist
   * @throws {ForbiddenError} When the calling service may not manage tokens
   * @throws {ApiError} On other API errors
   */
  create = async (data: CreateApiTokenRequest): Promise<ApiTokenCreated> => {
    return this.http.post(PATH, data);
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
