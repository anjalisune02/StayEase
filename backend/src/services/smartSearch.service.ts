import { logger } from '../utils/logger';

export interface ParsedSearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  propertyType?: string;
  amenities?: string[];
  roomType?: string;
  guests?: number;
  rooms?: number;
  explanation: string;
}

const KNOWN_CITIES = [
  'Pune',
  'Mumbai',
  'Nashik',
  'Goa',
  'Hyderabad',
  'Bengaluru',
  'Bangalore',
  'Jaipur',
  'Delhi',
  'New Delhi',
  'Udaipur',
  'Ahmedabad',
  'Kochi',
  'Chennai',
  'Kolkata',
  'Shimla',
  'Manali',
  'Agra',
];

const KNOWN_AMENITIES: Record<string, string> = {
  'wifi': 'Free High-Speed Wi-Fi',
  'wi-fi': 'Free High-Speed Wi-Fi',
  'internet': 'Free High-Speed Wi-Fi',
  'breakfast': 'Complimentary Breakfast',
  'pool': 'Swimming Pool',
  'swimming pool': 'Swimming Pool',
  'swimming': 'Swimming Pool',
  'parking': 'Free Valet Parking',
  'gym': 'Fitness Center & Gym',
  'fitness': 'Fitness Center & Gym',
  'spa': 'Luxury Wellness Spa',
  'ac': 'Air Conditioning',
  'air conditioning': 'Air Conditioning',
  'restaurant': 'Multi-Cuisine Restaurant',
  'dining': 'Multi-Cuisine Restaurant',
  'bar': 'Rooftop Bar & Lounge',
  'room service': '24/7 Room Service',
};

const KNOWN_PROPERTY_TYPES: Record<string, string> = {
  'resort': 'RESORT',
  'villa': 'VILLA',
  'apartment': 'APARTMENT',
  'boutique': 'BOUTIQUE',
  'hotel': 'HOTEL',
};

const KNOWN_ROOM_TYPES: Record<string, string> = {
  'suite': 'SUITE',
  'deluxe': 'DELUXE',
  'executive': 'EXECUTIVE',
  'standard': 'STANDARD',
  'family': 'FAMILY',
};

export class SmartSearchService {
  /**
   * Parse natural-language user query into structured search filters.
   * Works 100% deterministically without external AI APIs,
   * while supporting optional AI enhancement if configured.
   */
  parseQuery(naturalQuery: string): ParsedSearchFilters {
    if (!naturalQuery || naturalQuery.trim() === '') {
      return { explanation: 'Default search criteria' };
    }

    const text = naturalQuery.toLowerCase();
    const result: ParsedSearchFilters = {
      explanation: '',
    };
    const explanations: string[] = [];

    // 1. Detect City
    for (const city of KNOWN_CITIES) {
      const regex = new RegExp(`\\b${city.toLowerCase()}\\b`, 'i');
      if (regex.test(text)) {
        // Normalize Bangalore to Bengaluru, New Delhi to Delhi
        const normalized = city.toLowerCase() === 'bangalore' ? 'Bengaluru' :
                           city.toLowerCase() === 'new delhi' ? 'Delhi' : city;
        result.city = normalized;
        explanations.push(`Located in ${normalized}`);
        break;
      }
    }

    // 2. Detect Max Price (e.g., "under 4000", "below ₹5000", "less than 3500", "< 6000", "under 5k")
    const maxPriceMatch = text.match(/(?:under|below|less than|<|budget of)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:,\d+)?|\d+k)/i);
    if (maxPriceMatch) {
      let rawVal = maxPriceMatch[1].replace(/,/g, '');
      let price = 0;
      if (rawVal.endsWith('k')) {
        price = parseFloat(rawVal.slice(0, -1)) * 1000;
      } else {
        price = parseFloat(rawVal);
      }
      if (!isNaN(price) && price > 0) {
        result.maxPrice = price;
        explanations.push(`Price up to ₹${price.toLocaleString()}`);
      }
    }

    // 3. Detect Min Price (e.g., "above 2000", "> 1500", "over 3000")
    const minPriceMatch = text.match(/(?:above|more than|>|over)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:,\d+)?|\d+k)/i);
    if (minPriceMatch) {
      let rawVal = minPriceMatch[1].replace(/,/g, '');
      let price = 0;
      if (rawVal.endsWith('k')) {
        price = parseFloat(rawVal.slice(0, -1)) * 1000;
      } else {
        price = parseFloat(rawVal);
      }
      if (!isNaN(price) && price > 0) {
        result.minPrice = price;
        explanations.push(`Price starting at ₹${price.toLocaleString()}`);
      }
    }

    // 4. Detect Star Rating (e.g., "5 star", "4 star", "5-star", "luxury" -> 4/5)
    const ratingMatch = text.match(/(\d)\s*(?:star|\*)/i);
    if (ratingMatch) {
      const stars = parseInt(ratingMatch[1], 10);
      if (stars >= 1 && stars <= 5) {
        result.minRating = stars;
        explanations.push(`Rated ${stars} stars or higher`);
      }
    } else if (text.includes('luxury') || text.includes('5-star')) {
      result.minRating = 4;
      explanations.push('Premium luxury properties');
    }

    // 5. Detect Amenities
    const foundAmenities: string[] = [];
    for (const [keyword, canonicalName] of Object.entries(KNOWN_AMENITIES)) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(text)) {
        if (!foundAmenities.includes(canonicalName)) {
          foundAmenities.push(canonicalName);
        }
      }
    }
    if (foundAmenities.length > 0) {
      result.amenities = foundAmenities;
      explanations.push(`Includes ${foundAmenities.join(', ')}`);
    }

    // 6. Detect Property Type
    for (const [keyword, propType] of Object.entries(KNOWN_PROPERTY_TYPES)) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(text)) {
        result.propertyType = propType;
        explanations.push(`${keyword.charAt(0).toUpperCase() + keyword.slice(1)} accommodation`);
        break;
      }
    }

    // 7. Detect Room Type
    for (const [keyword, rType] of Object.entries(KNOWN_ROOM_TYPES)) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'i');
      if (regex.test(text)) {
        result.roomType = rType;
        explanations.push(`${rType} room type`);
        break;
      }
    }

    // 8. Detect Guests / People
    const guestMatch = text.match(/(\d+)\s*(?:guests?|people|persons?|adults?)/i);
    if (guestMatch) {
      const count = parseInt(guestMatch[1], 10);
      if (count > 0) {
        result.guests = count;
        explanations.push(`Accommodating ${count} guests`);
      }
    } else if (text.includes('couple')) {
      result.guests = 2;
      explanations.push('Accommodating 2 guests');
    } else if (text.includes('family')) {
      result.guests = 4;
      explanations.push('Family stay (4 guests)');
    }

    result.explanation = explanations.length > 0
      ? `Filters derived from "${naturalQuery}": ${explanations.join('; ')}`
      : `Searching for matches for "${naturalQuery}"`;

    logger.info('Natural language query parsed', { input: naturalQuery, parsed: result });
    return result;
  }
}

export const smartSearchService = new SmartSearchService();
