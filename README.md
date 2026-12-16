# ldap-rest-client

TypeScript client library for LDAP-REST API with dual authentication support (HMAC-SHA256 for backend services, SSO cookies for browsers).

## Features

- **Dual Authentication**: HMAC-SHA256 for backend services, SSO cookies for browsers
- **Type-Safe**: Full TypeScript support with comprehensive type definitions
- **Resource-Based API**: Clean, intuitive interface for users, organizations, and groups
- **Error Handling**: Semantic error types mapped to HTTP status codes
- **Cross-Platform**: Works in Node.js (18+) and browser environments

## Installation

```bash
npm install @linagora/ldap-rest-client
```

## Quick Start

### Backend (HMAC Authentication)

```typescript
import { LdapRestClient } from '@linagora/ldap-rest-client';

const client = new LdapRestClient({
  baseUrl: 'https://ldap-rest.example.com',
  auth: {
    type: 'hmac',
    serviceId: 'registration-service',
    secret: 'your-secret-key-at-least-32-chars-long',
  },
});

// Create B2C user
await client.users.create({
  username: 'johndoe',
  mail: 'john@example.com',
  givenName: 'John',
  cn: 'John Doe',
  sn: 'Doe',
  userPassword: 'secure-password',
});

// Create organization
await client.organizations.create({
  id: 'acme-corp',
  name: 'Acme Corporation',
  domain: 'acme.com',
});

// Create B2B user in organization
const user = await client.organizations.createUser('acme-corp', {
  username: 'employee',
  mail: 'employee@acme.com',
  givenName: 'Jane',
  cn: 'Jane Smith',
  sn: 'Smith',
});

// SCIM 2.0 provisioning (generic; deployment-specific behaviour is supplied via
// per-request headers, which are not part of the HMAC signature)
import { SCIM_USER_SCHEMA } from '@linagora/ldap-rest-client';

await client.scim.users.create(
  {
    schemas: [SCIM_USER_SCHEMA],
    userName: 'jane.doe',
    name: { familyName: 'Doe', givenName: 'Jane' },
    emails: [{ value: 'jane.doe@acme.com', primary: true }],
    active: true,
  },
  { 'x-scim-user-base': 'ou=users,ou=acme-corp,ou=b2b,dc=twake,dc=app' }
);
```

### Browser (SSO Cookie)

```typescript
const client = new LdapRestClient({
  baseUrl: 'https://ldap-rest.example.com',
  // auth defaults to browser cookie-based authentication
});

// List users in organization
const result = await client.organizations.listUsers('acme-corp', {
  page: 1,
  limit: 20,
});

// Create and manage groups
const group = await client.groups.create('acme-corp', {
  name: 'engineering',
  description: 'Engineering team',
  color: '#3366FF',
});

await client.groups.addMembers('acme-corp', group.id, {
  usernames: ['user1', 'user2'],
});

// Probe service health
const health = await client.health.check();
if (health.status !== 'healthy') {
  console.warn('LDAP-REST is', health.status, health.dependencies);
}

// Manage a user's per-device app accounts
const accounts = await client.applicativeAccounts.list('johndoe');
const created = await client.applicativeAccounts.create('johndoe', { name: 'Work laptop' });
console.log('Store this once:', created.uid, created.pwd);
await client.applicativeAccounts.delete('johndoe', created.uid);

// Issue and revoke a tenant token (the calling service must be a token admin)
const issued = await client.apiTokens.create({ tenant: 'acme', name: 'SCIM' });
console.log('Hand over once:', issued.id, issued.token);
await client.apiTokens.delete(issued.id);
```

## API Overview

The client provides eight resource interfaces:

- **`client.users`** - B2C user management (top-level users)
- **`client.organizations`** - Organization and B2B user management
- **`client.groups`** - Group management within organizations
- **`client.spaces`** - Spaces of an organization, their members and linked groups with roles
- **`client.health`** - Service health and dependency probes
- **`client.scim`** - SCIM 2.0 provisioning (`client.scim.users`)
- **`client.applicativeAccounts`** - Per-device app accounts for protocol auth (IMAP, SMTP, CalDAV)
- **`client.apiTokens`** - Tenant tokens scoped to one organization, issued and revoked by an operator service

For complete API documentation, see **[API.md](./API.md)**.

### Key Concepts

**Authentication:**

- **HMAC-SHA256**: For server-to-server communication
- **Cookie/SSO**: For browser-based applications

## Configuration

```typescript
const client = new LdapRestClient({
  baseUrl: 'https://ldap-rest.example.com', // Required
  auth: {
    type: 'hmac', // or 'cookie'
    serviceId: 'my-service',
    secret: 'your-secret-key-at-least-32-chars-long',
  },
  timeout: 30000, // Optional, default: 30000ms
  logger: {
    minLevel: 'info', // Optional, tslog configuration
  },
});
```

See **[API.md - Configuration](./API.md#configuration)** for detailed options.

## Error Handling

All errors extend `LdapRestError` and map to specific HTTP status codes:

```typescript
import { ValidationError, NotFoundError, ConflictError } from '@linagora/ldap-rest-client';

try {
  await client.users.create(userData);
} catch (error) {
  if (error instanceof ConflictError) {
    console.error('User already exists');
  } else if (error instanceof ValidationError) {
    console.error('Invalid data:', error.message);
  }
}
```

**Available error types:** `ValidationError` (400), `AuthenticationError` (401), `AuthorizationError` (403), `NotFoundError` (404), `ConflictError` (409), `RateLimitError` (429), `NetworkError`, `ApiError`.

See **[API.md - Error Handling](./API.md#error-handling)** for complete documentation.

## Documentation

- **[API Reference](./API.md)** - Complete API documentation

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build library
npm run build

# Type checking
npm run typecheck

# Linting and formatting
npm run lint
npm run format
```

## Requirements

- Node.js 18+
- TypeScript 5+

## License

MIT
