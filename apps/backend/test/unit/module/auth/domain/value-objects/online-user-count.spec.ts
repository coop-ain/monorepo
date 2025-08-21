import { OnlineUserCount } from '../../../../../../src/modules/auth/domain/value-objects/online-user-count';

describe('OnlineUserCount', () => {
  describe('constructor', () => {
    it('should create instance with valid counts', () => {
      const count = new OnlineUserCount(5, 3);

      expect(count.authenticatedUsers).toBe(5);
      expect(count.anonymousVisitors).toBe(3);
      expect(count.total).toBe(8);
    });

    it('should throw error for negative authenticated users', () => {
      expect(() => new OnlineUserCount(-1, 3)).toThrow('User counts cannot be negative');
    });

    it('should throw error for negative anonymous visitors', () => {
      expect(() => new OnlineUserCount(5, -1)).toThrow('User counts cannot be negative');
    });

    it('should throw error for both negative counts', () => {
      expect(() => new OnlineUserCount(-1, -1)).toThrow('User counts cannot be negative');
    });

    it('should allow zero counts', () => {
      const count = new OnlineUserCount(0, 0);

      expect(count.authenticatedUsers).toBe(0);
      expect(count.anonymousVisitors).toBe(0);
      expect(count.total).toBe(0);
    });
  });

  describe('total getter', () => {
    it('should calculate total correctly', () => {
      const count = new OnlineUserCount(10, 5);
      expect(count.total).toBe(15);
    });

    it('should return 0 when both counts are 0', () => {
      const count = new OnlineUserCount(0, 0);
      expect(count.total).toBe(0);
    });

    it('should handle large numbers', () => {
      const count = new OnlineUserCount(1000, 2000);
      expect(count.total).toBe(3000);
    });
  });

  describe('empty static method', () => {
    it('should create instance with zero counts', () => {
      const count = OnlineUserCount.empty();

      expect(count.authenticatedUsers).toBe(0);
      expect(count.anonymousVisitors).toBe(0);
      expect(count.total).toBe(0);
    });

    it('should return new instance each time', () => {
      const count1 = OnlineUserCount.empty();
      const count2 = OnlineUserCount.empty();

      expect(count1).not.toBe(count2);
      expect(count1).toEqual(count2);
    });
  });
});
