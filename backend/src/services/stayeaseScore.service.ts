export interface ScoreCalculationInput {
  starRating: number;
  averageRating?: number;
  reviewCount?: number;
  subRatings?: {
    cleanliness: number;
    comfort: number;
    location: number;
    service: number;
    value: number;
  };
  amenitiesCount: number;
  pricePerNight: number;
  cityAvgPrice?: number;
  bookingCount?: number;
}

export interface StayEaseScoreResult {
  score: number; // 0 - 100
  summary: string;
  breakdown: {
    guestRatingScore: number;
    valueScore: number;
    amenitiesScore: number;
    locationScore: number;
    popularityScore: number;
  };
}

export class StayEaseScoreService {
  /**
   * Calculates a composite StayEase Score (0-100) and produces an insightful explanation.
   */
  calculateScore(input: ScoreCalculationInput): StayEaseScoreResult {
    const starRating = Math.max(1, Math.min(5, input.starRating));
    const avgReviewRating = input.averageRating || starRating;
    const reviewCount = input.reviewCount || 0;
    const subRatings = input.subRatings || {
      cleanliness: 4.5,
      comfort: 4.5,
      location: 4.5,
      service: 4.5,
      value: 4.5,
    };
    const amenitiesCount = input.amenitiesCount || 0;
    const price = input.pricePerNight || 3000;
    const cityAvg = input.cityAvgPrice || 4500;
    const bookingCount = input.bookingCount || 0;

    // 1. Guest Satisfaction & Ratings (weight: 30%)
    // Scale 1-5 to 0-100
    const ratingComponent = (avgReviewRating / 5) * 100;
    const cleanlinessBonus = (subRatings.cleanliness / 5) * 10;
    const guestRatingScore = Math.min(100, ratingComponent * 0.9 + cleanlinessBonus);

    // 2. Price / Value Index (weight: 25%)
    // Better score if price is competitive compared to city average, backed by value rating
    const priceRatio = cityAvg / Math.max(price, 500);
    let valueBase = 70;
    if (priceRatio >= 1.3) valueBase = 95; // 30% below avg
    else if (priceRatio >= 1.0) valueBase = 85; // at or below avg
    else if (priceRatio >= 0.8) valueBase = 75; // slightly above avg
    else valueBase = 65; // luxury / high pricing

    const valueRatingComponent = (subRatings.value / 5) * 100;
    const valueScore = Math.min(100, valueBase * 0.6 + valueRatingComponent * 0.4);

    // 3. Amenities Richness (weight: 15%)
    // 0 amenities = 50, 10+ amenities = 100
    const amenitiesScore = Math.min(100, 50 + Math.min(amenitiesCount, 12) * 4.2);

    // 4. Location & Comfort (weight: 20%)
    const locationScore = Math.min(
      100,
      ((subRatings.location * 0.6 + subRatings.comfort * 0.4) / 5) * 100
    );

    // 5. Booking Popularity & Trust (weight: 10%)
    const popularityScore = Math.min(
      100,
      60 + Math.min(bookingCount, 50) * 0.6 + Math.min(reviewCount, 20) * 0.5
    );

    // Final Weighted Average
    const finalScore = Math.round(
      guestRatingScore * 0.3 +
      valueScore * 0.25 +
      amenitiesScore * 0.15 +
      locationScore * 0.2 +
      popularityScore * 0.1
    );

    // Generate Natural Language Explanation
    const highlights: string[] = [];

    if (valueScore >= 85) {
      highlights.push('Exceptional value for money');
    } else if (valueScore >= 75) {
      highlights.push('Good value stay');
    }

    if (subRatings.cleanliness >= 4.7) {
      highlights.push('top-tier hygiene and cleanliness');
    }

    if (subRatings.location >= 4.6) {
      highlights.push('prime location near city attractions');
    } else if (subRatings.comfort >= 4.6) {
      highlights.push('high guest comfort');
    }

    if (amenitiesCount >= 8) {
      highlights.push('extensive modern amenities');
    }

    if (bookingCount >= 15 || reviewCount >= 10) {
      highlights.push('consistently high traveler recommendation');
    }

    let summary = 'A reliable and comfortable stay for discerning travelers.';
    if (highlights.length >= 2) {
      summary = `${highlights[0].charAt(0).toUpperCase() + highlights[0].slice(1)}, with ${highlights.slice(1).join(' and ')}.`;
    } else if (highlights.length === 1) {
      summary = `${highlights[0].charAt(0).toUpperCase() + highlights[0].slice(1)} with welcoming hospitality.`;
    }

    return {
      score: Math.max(50, Math.min(99, finalScore)),
      summary,
      breakdown: {
        guestRatingScore: Math.round(guestRatingScore),
        valueScore: Math.round(valueScore),
        amenitiesScore: Math.round(amenitiesScore),
        locationScore: Math.round(locationScore),
        popularityScore: Math.round(popularityScore),
      },
    };
  }
}

export const stayEaseScoreService = new StayEaseScoreService();
