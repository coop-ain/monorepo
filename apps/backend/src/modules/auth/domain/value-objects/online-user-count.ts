export class OnlineUserCount {
  constructor(
    public readonly authenticatedUsers: number,
    public readonly anonymousVisitors: number
  ) {
    if (authenticatedUsers < 0 || anonymousVisitors < 0) {
      throw new Error('User counts cannot be negative');
    }
  }

  get total(): number {
    return this.authenticatedUsers + this.anonymousVisitors;
  }

  static empty(): OnlineUserCount {
    return new OnlineUserCount(0, 0);
  }
}
