interface RateiLimitRecord {
  count: number;
  resetAt: number;
}

const attempts = new Map<string, RateiLimitRecord>();

export const loginRateLimiter = {
  async limit(key: string): Promise<{ success: boolean }> {
    const now = Date.now();

    const windowMs = 60 * 1000;
    const maxAttempts = 7;

    const record = attempts.get(key);

    // If there are no record that exists or the 60s window expired, start a new window
    if (!record || now > record.resetAt) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
      return { success: true };
    }

    if (record.count >= maxAttempts) {
      return { success: false };
    }

    record.count += 1;
    attempts.set(key, record);
    return { success: true };
  }
};
