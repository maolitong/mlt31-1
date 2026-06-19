
import { ApiKeyRepository } from '../repositories/ApiKeyRepository.js';
import type { ApiKeyRecord } from '../../shared/types.js';

function generateApiKey(): string {
  const prefix = 'spsk_';
  const rand = crypto.getRandomValues(new Uint8Array(32));
  return prefix + Array.from(rand, b => b.toString(16).padStart(2, '0')).join('');
}

export const ApiKeyService = {
  list(): ApiKeyRecord[] {
    return ApiKeyRepository.findAll().map(k => ({
      ...k,
      keyHash: '',
    }));
  },

  create(name: string): ApiKeyRecord & { plainKey: string } {
    const plainKey = generateApiKey();
    const { record } = ApiKeyRepository.create(name, plainKey);
    return {
      ...record,
      keyHash: '',
      plainKey,
    };
  },

  delete(id: string): boolean {
    return ApiKeyRepository.delete(id);
  },
};
