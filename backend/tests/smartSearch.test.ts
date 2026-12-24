import { describe, it, expect } from 'vitest';
import { smartSearchService } from '../src/services/smartSearch.service';

describe('Smart Search NLP Parser', () => {
  it('should parse city, budget, and amenities from natural language sentence', () => {
    const query = 'I need a quiet hotel in Pune under ₹4000 with Wi-Fi and breakfast';
    const parsed = smartSearchService.parseQuery(query);

    expect(parsed.city).toBe('Pune');
    expect(parsed.maxPrice).toBe(4000);
    expect(parsed.amenities).toContain('Free High-Speed Wi-Fi');
    expect(parsed.amenities).toContain('Complimentary Breakfast');
    expect(parsed.explanation).toContain('Pune');
    expect(parsed.explanation).toContain('4,000');
  });

  it('should detect luxury properties and villa styles in Goa', () => {
    const query = 'luxury resort in Goa for 4 people with swimming pool';
    const parsed = smartSearchService.parseQuery(query);

    expect(parsed.city).toBe('Goa');
    expect(parsed.propertyType).toBe('RESORT');
    expect(parsed.minRating).toBe(4);
    expect(parsed.guests).toBe(4);
    expect(parsed.amenities).toContain('Swimming Pool');
  });

  it('should gracefully handle empty or unspecific queries', () => {
    const parsed = smartSearchService.parseQuery('');
    expect(parsed.explanation).toBe('Default search criteria');
  });
});
