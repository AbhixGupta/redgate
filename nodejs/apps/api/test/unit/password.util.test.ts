import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '../../src/utils/password.util.js';

describe('Password Utilities', () => {
  describe('hashPassword', () => {
    it('should hash a password', async () => {
      const password = 'mySecurePassword123';
      const hash = await hashPassword(password);

      expect(hash).toBeTruthy();
      expect(hash).not.toBe(password);
      expect(hash).toMatch(/^\$2[aby]\$/); // bcrypt hash pattern
    });

    it('should generate different hashes for same password', async () => {
      const password = 'samePassword';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2); // Due to random salt
    });

    it('should handle empty string', async () => {
      const hash = await hashPassword('');
      expect(hash).toBeTruthy();
      expect(hash).toMatch(/^\$2[aby]\$/);
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const password = 'correctPassword123';
      const hash = await hashPassword(password);

      const isValid = await verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'correctPassword123';
      const hash = await hashPassword(password);

      const isValid = await verifyPassword('wrongPassword', hash);
      expect(isValid).toBe(false);
    });

    it('should handle invalid hash gracefully', async () => {
      const isValid = await verifyPassword('password', 'invalid_hash');
      expect(isValid).toBe(false);
    });

    it('should be case-sensitive', async () => {
      const password = 'Password123';
      const hash = await hashPassword(password);

      expect(await verifyPassword('Password123', hash)).toBe(true);
      expect(await verifyPassword('password123', hash)).toBe(false);
      expect(await verifyPassword('PASSWORD123', hash)).toBe(false);
    });
  });

  describe('Flask compatibility', () => {
    it('should verify bcrypt hashes (Flask-compatible)', async () => {
      // This is a bcrypt hash of "testpassword" (compatible with Flask/Werkzeug)
      const flaskHash = '$2b$10$N9qo8uLOickgx2ZMRZoMye3IVF4.eyQ6p3TKL6F3tB3wPEEu5QZOG';

      const isValid = await verifyPassword('testpassword', flaskHash);
      expect(isValid).toBe(true);
    });
  });
});
