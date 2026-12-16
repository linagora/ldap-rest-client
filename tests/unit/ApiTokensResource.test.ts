import { ApiTokensResource } from '../../src/resources/ApiTokensResource';
import { HttpClient } from '../../src/lib/HttpClient';
import type { ApiToken, ApiTokenCreated } from '../../src/models/ApiToken';

describe('ApiTokensResource', () => {
  let apiTokens: ApiTokensResource;
  let mockHttpClient: jest.Mocked<HttpClient>;

  beforeEach(() => {
    mockHttpClient = {
      get: jest.fn(),
      post: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
      request: jest.fn(),
    } as unknown as jest.Mocked<HttpClient>;

    apiTokens = new ApiTokensResource(mockHttpClient);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('list', () => {
    it('should list every token without an organization', async () => {
      const response: ApiToken[] = [{ id: 'acme-3f9c2a1b7d4e', tenant: 'acme', name: 'SCIM' }];
      mockHttpClient.get.mockResolvedValue(response);

      const result = await apiTokens.list();

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/authz-dynamic/tokens');
      expect(result).toEqual(response);
    });

    it('should filter by an encoded organization, sent as the tenant', async () => {
      mockHttpClient.get.mockResolvedValue([]);

      await apiTokens.list('a&b');

      expect(mockHttpClient.get).toHaveBeenCalledWith('/api/v1/authz-dynamic/tokens?tenant=a%26b');
    });
  });

  describe('create', () => {
    it('should post the organization as the tenant and return the one-time secret', async () => {
      const response: ApiTokenCreated = {
        id: 'acme-3f9c2a1b7d4e',
        tenant: 'acme',
        name: 'SCIM',
        token: 'secret',
      };
      mockHttpClient.post.mockResolvedValue(response);

      const result = await apiTokens.create('acme', { name: 'SCIM' });

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/v1/authz-dynamic/tokens', {
        tenant: 'acme',
        name: 'SCIM',
      });
      expect(result).toEqual(response);
    });

    it('should post the organization alone when no label is given', async () => {
      mockHttpClient.post.mockResolvedValue({});

      await apiTokens.create('acme');

      expect(mockHttpClient.post).toHaveBeenCalledWith('/api/v1/authz-dynamic/tokens', {
        tenant: 'acme',
      });
    });

    it('should propagate errors from the HTTP client', async () => {
      mockHttpClient.post.mockRejectedValue(new Error('No branch for tenant ghost'));

      await expect(apiTokens.create('ghost')).rejects.toThrow('No branch for tenant ghost');
    });
  });

  describe('delete', () => {
    it('should delete the encoded id', async () => {
      mockHttpClient.delete.mockResolvedValue({ id: 'a/b' });

      const result = await apiTokens.delete('a/b');

      expect(mockHttpClient.delete).toHaveBeenCalledWith('/api/v1/authz-dynamic/tokens/a%2Fb');
      expect(result).toEqual({ id: 'a/b' });
    });
  });
});
