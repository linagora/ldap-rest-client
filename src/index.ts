/**
 * @linagora/ldap-rest-client
 *
 * TypeScript client for LDAP-REST API with HMAC authentication
 */

export { LdapRestClient } from './LdapRestClient';
export type { ClientConfig } from './config';
export * from './models';
export * from './errors';
export {
  UsersResource,
  OrganizationsResource,
  GroupsResource,
  SpacesResource,
  HealthResource,
  ScimResource,
  ScimUsersResource,
  ApplicativeAccountsResource,
  ApiTokensResource,
  DEFAULT_SCIM_PREFIX,
} from './resources';
