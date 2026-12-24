import { describe, it, expect } from 'vitest';
import { stayEaseScoreService } from '../src/services/stayeaseScore.service';

describe('StayEase Score Algorithm', () => {
  it('should compute high score for top-rated property with great value and amenities', () => {
    const result = stayEaseScoreService.calculateScore({
      starRating: 5,
      averageRating: 4.9,
      reviewCount: 45,
      subRatings: {
        cleanliness: 5.0,
        comfort: 4.9,
        location: 4.8,
        service: 4.9,
        value: 4.7,
      },
      amenitiesCount: 10,
      pricePerNight: 5000,
      cityAvgPrice: 6500,
      bookingCount: 30,
    });

    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.summary).toContain('Exceptional value for money');
    expect(result.summary).toContain('top-tier hygiene and cleanliness');
  });

  it('should generate balanced scores for budget-friendly accommodations', () => {
    const result = stayEaseScoreService.calculateScore({
      starRating: 3,
      averageRating: 4.0,
      reviewCount: 12,
      subRatings: {
        cleanliness: 4.2,
        comfort: 4.0,
        location: 4.4,
        service: 4.1,
        value: 4.8,
      },
      amenitiesCount: 4,
      pricePerNight: 2200,
      cityAvgPrice: 4500,
      bookingCount: 15,
    });

    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.breakdown.valueScore).toBeGreaterThanOrEqual(80);
    expect(typeof result.summary).toBe('string');
  });
});
