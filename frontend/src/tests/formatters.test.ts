import { describe, it, expect } from 'vitest';
import { formatPrice, formatDate, formatDateRange } from '../utils/formatters';

describe('Frontend Formatters', () => {
  it('should format Indian Rupee prices properly', () => {
    const formatted = formatPrice(4500);
    expect(formatted).toContain('4,500');
  });

  it('should format date range accurately', () => {
    const range = formatDateRange('2026-11-10', '2026-11-14');
    expect(range).toContain('10');
    expect(range).toContain('14');
    expect(range).toContain('Nov');
  });

  it('should format single dates safely', () => {
    const single = formatDate('2026-11-10');
    expect(single).toContain('2026');
    expect(single).toContain('Nov');
  });
});
