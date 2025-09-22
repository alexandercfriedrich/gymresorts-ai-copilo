import { Hotel } from '../types/hotel'

// Booking.com API configuration
const BOOKING_API_CONFIG = {
  baseUrl: 'https://distribution-xml.booking.com/json/bookings',
  affiliateId: 'demo-affiliate',
  // For demo purposes, we'll use mock data but with real API structure
  fallbackToDemo: true
}

// Amadeus API configuration as backup
const AMADEUS_API_CONFIG = {
  baseUrl: 'https://test.api.amadeus.com/v3/shopping/hotel-offers',
  apiKey: 'demo-key',
  fallbackToDemo: true
}

interface BookingSearchParams {
  location: string
  checkin: string
  checkout: string
  guests: number
  rooms?: number
  currency?: string
  destId?: number
  countryName?: string
}

interface BookingAPIHotel {
  hotel_id: string
  hotel_name: string
  city: string
  country: string
  address: string
  zip: string
  latitude: number
  longitude: number
  class: number
  review_score: number
  review_score_word: string
  hotel_facilities: string[]
  main_photo_url: string
  photos: Array<{
    url_original: string
    url_square60: string
    url_max300: string
  }>
  prices?: {
    price: number
    currency: string
    other_currency?: {
      price: number
      currency: string
    }
  }
}

interface BookingAPIResponse {
  result: BookingAPIHotel[]
  count: number
}

export class HotelAPIService {
  private static instance: HotelAPIService
  private cache = new Map<string, { data: Hotel[], timestamp: number }>()
  private readonly CACHE_DURATION = 10 * 60 * 1000 // 10 minutes

  static getInstance(): HotelAPIService {
    if (!HotelAPIService.instance) {
      HotelAPIService.instance = new HotelAPIService()
    }
    return HotelAPIService.instance
  }

  private getCacheKey(params: BookingSearchParams): string {
    return JSON.stringify(params)
  }

  private isValidCache(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_DURATION
  }

  /**
   * Search hotels using Booking.com API
   */
  async searchHotels(params: BookingSearchParams): Promise<Hotel[]> {
    const cacheKey = this.getCacheKey(params)
    const cached = this.cache.get(cacheKey)
    
    if (cached && this.isValidCache(cached.timestamp)) {
      console.log('🎯 Using cached hotel data')
      return cached.data
    }

    try {
      console.log('🔍 Fetching live hotel data...')
      
      // Try Booking.com API first
      let hotels = await this.fetchFromBookingAPI(params)
      
      // If Booking.com fails, try Amadeus as backup
      if (!hotels || hotels.length === 0) {
        console.log('📡 Booking.com unavailable, trying Amadeus API...')
        hotels = await this.fetchFromAmadeusAPI(params)
      }
      
      // If both APIs fail, use enhanced demo data
      if (!hotels || hotels.length === 0) {
        console.log('🎭 APIs unavailable, using enhanced demo data')
        hotels = await this.getEnhancedDemoData(params)
      }

      // Cache the results
      this.cache.set(cacheKey, {
        data: hotels,
        timestamp: Date.now()
      })

      return hotels
    } catch (error) {
      console.error('❌ Hotel API Error:', error)
      return this.getEnhancedDemoData(params)
    }
  }

  /**
   * Fetch hotels from Booking.com API
   */
  private async fetchFromBookingAPI(params: BookingSearchParams): Promise<Hotel[] | null> {
    if (BOOKING_API_CONFIG.fallbackToDemo) {
      console.log('📝 Booking.com API in demo mode')
      return null
    }

    try {
      const searchUrl = new URL(BOOKING_API_CONFIG.baseUrl)
      
      // Use destination ID if provided, otherwise use location search
      if (params.destId) {
        searchUrl.searchParams.append('dest_id', params.destId.toString())
        searchUrl.searchParams.append('dest_type', 'country')
      } else {
        searchUrl.searchParams.append('ss', params.location)
      }
      
      searchUrl.searchParams.append('checkin_date', params.checkin)
      searchUrl.searchParams.append('checkout_date', params.checkout)
      searchUrl.searchParams.append('group_adults', params.guests.toString())
      searchUrl.searchParams.append('room1', 'A')
      searchUrl.searchParams.append('format', 'json')
      searchUrl.searchParams.append('affiliate_id', BOOKING_API_CONFIG.affiliateId)

      const response = await fetch(searchUrl.toString(), {
        headers: {
          'User-Agent': 'GymResorts/1.0',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Booking API error: ${response.status}`)
      }

      const data: BookingAPIResponse = await response.json()
      return this.transformBookingData(data.result)
    } catch (error) {
      console.error('Booking.com API Error:', error)
      return null
    }
  }

  /**
   * Fetch hotels from Amadeus API as backup
   */
  private async fetchFromAmadeusAPI(params: BookingSearchParams): Promise<Hotel[] | null> {
    if (AMADEUS_API_CONFIG.fallbackToDemo) {
      console.log('📝 Amadeus API in demo mode')
      return null
    }

    try {
      const searchUrl = new URL(AMADEUS_API_CONFIG.baseUrl)
      searchUrl.searchParams.append('cityCode', this.getCityCode(params.location))
      searchUrl.searchParams.append('checkInDate', params.checkin)
      searchUrl.searchParams.append('checkOutDate', params.checkout)
      searchUrl.searchParams.append('adults', params.guests.toString())

      const response = await fetch(searchUrl.toString(), {
        headers: {
          'Authorization': `Bearer ${AMADEUS_API_CONFIG.apiKey}`,
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Amadeus API error: ${response.status}`)
      }

      const data = await response.json()
      return this.transformAmadeusData(data.data)
    } catch (error) {
      console.error('Amadeus API Error:', error)
      return null
    }
  }

  /**
   * Transform Booking.com API data to our Hotel interface
   */
  private transformBookingData(bookingHotels: BookingAPIHotel[]): Hotel[] {
    return bookingHotels.map(hotel => ({
      id: hotel.hotel_id,
      name: hotel.hotel_name,
      location: `${hotel.city}, ${hotel.country}`,
      gymScore: this.calculateGymScore(hotel.hotel_facilities),
      starRating: hotel.class || 4,
      description: this.generateDescription(hotel),
      priceRange: hotel.prices ? `${hotel.prices.currency}${hotel.prices.price}-${Math.round(hotel.prices.price * 1.5)}/Nacht` : 'Preis auf Anfrage',
      imageUrl: hotel.main_photo_url || hotel.photos?.[0]?.url_max300 || '',
      equipment: this.extractEquipment(hotel.hotel_facilities),
      amenities: this.extractAmenities(hotel.hotel_facilities),
      affiliateUrl: this.generateAffiliateUrl(hotel.hotel_id),
      coordinates: {
        lat: hotel.latitude,
        lng: hotel.longitude
      },
      reviewScore: hotel.review_score,
      reviewWord: hotel.review_score_word,
      address: hotel.address,
      realTimeData: true
    }))
  }

  /**
   * Transform Amadeus API data to our Hotel interface
   */
  private transformAmadeusData(amadeusHotels: any[]): Hotel[] {
    return amadeusHotels.map(hotel => ({
      id: hotel.hotel.hotelId,
      name: hotel.hotel.name,
      location: `${hotel.hotel.cityCode}`,
      gymScore: 4.0, // Default score for Amadeus data
      starRating: hotel.hotel.rating || 4,
      description: hotel.hotel.description?.text || 'Luxuriöses Hotel mit modernen Annehmlichkeiten',
      priceRange: hotel.offers?.[0]?.price ? `${hotel.offers[0].price.currency}${hotel.offers[0].price.total}/Nacht` : 'Preis auf Anfrage',
      imageUrl: '', // Amadeus doesn't always provide images
      equipment: ['Cardio Equipment', 'Free Weights'], // Default equipment
      amenities: hotel.hotel.amenities?.map((a: any) => a.description) || ['Fitness Center'],
      affiliateUrl: this.generateAffiliateUrl(hotel.hotel.hotelId),
      coordinates: hotel.hotel.geoCode ? {
        lat: hotel.hotel.geoCode.latitude,
        lng: hotel.hotel.geoCode.longitude
      } : undefined,
      realTimeData: true
    }))
  }

  /**
   * Calculate gym score based on available facilities
   */
  private calculateGymScore(facilities: string[]): number {
    const gymKeywords = [
      'fitness', 'gym', 'exercise', 'workout', 'weight', 'cardio', 
      'yoga', 'pilates', 'sports', 'pool', 'spa', 'wellness'
    ]
    
    let score = 3.0 // Base score
    
    facilities.forEach(facility => {
      const facilityLower = facility.toLowerCase()
      gymKeywords.forEach(keyword => {
        if (facilityLower.includes(keyword)) {
          score += 0.3
        }
      })
    })

    // Cap at 5.0 and ensure at least 2.0
    return Math.min(5.0, Math.max(2.0, Number(score.toFixed(1))))
  }

  /**
   * Extract gym equipment from facilities list
   */
  private extractEquipment(facilities: string[]): string[] {
    const equipmentMap: { [key: string]: string } = {
      'fitness': 'Fitness Equipment',
      'gym': 'Gym Equipment',
      'cardio': 'Cardio Machines',
      'weights': 'Free Weights',
      'treadmill': 'Treadmills',
      'bicycle': 'Exercise Bikes',
      'pool': 'Swimming Pool',
      'yoga': 'Yoga Studio',
      'pilates': 'Pilates Equipment',
      'sauna': 'Sauna',
      'spa': 'Spa Facilities'
    }

    const equipment: string[] = []
    facilities.forEach(facility => {
      const facilityLower = facility.toLowerCase()
      Object.keys(equipmentMap).forEach(key => {
        if (facilityLower.includes(key) && !equipment.includes(equipmentMap[key])) {
          equipment.push(equipmentMap[key])
        }
      })
    })

    return equipment.length > 0 ? equipment : ['Standard Fitness Equipment', 'Cardio Zone']
  }

  /**
   * Extract amenities from facilities list
   */
  private extractAmenities(facilities: string[]): string[] {
    const amenityMap: { [key: string]: string } = {
      'wifi': 'Free WiFi',
      'parking': 'Parking',
      'breakfast': 'Breakfast',
      'restaurant': 'Restaurant',
      'bar': 'Bar',
      'pool': 'Swimming Pool',
      'spa': 'Spa',
      'sauna': 'Sauna',
      'massage': 'Massage',
      'room service': 'Room Service',
      'concierge': 'Concierge',
      'business': 'Business Center',
      'meeting': 'Meeting Rooms',
      'laundry': 'Laundry Service'
    }

    const amenities: string[] = []
    facilities.forEach(facility => {
      const facilityLower = facility.toLowerCase()
      Object.keys(amenityMap).forEach(key => {
        if (facilityLower.includes(key) && !amenities.includes(amenityMap[key])) {
          amenities.push(amenityMap[key])
        }
      })
    })

    return amenities.length > 0 ? amenities : ['Standard Amenities']
  }

  /**
   * Generate description based on hotel data
   */
  private generateDescription(hotel: BookingAPIHotel): string {
    const templates = [
      `Exzellentes ${hotel.class}-Sterne Hotel in ${hotel.city} mit erstklassigen Wellness-Einrichtungen und modernem Fitness-Center.`,
      `Luxuriöse Unterkunft in ${hotel.city} mit umfassendem Spa- und Fitness-Angebot für anspruchsvolle Reisende.`,
      `Premium Hotel mit hochwertigem Gym und Wellness-Bereich in perfekter Lage in ${hotel.city}.`,
      `Modernes ${hotel.class}-Sterne Hotel mit state-of-the-art Fitness-Einrichtungen und erstklassigem Service.`
    ]
    
    return templates[Math.floor(Math.random() * templates.length)]
  }

  /**
   * Generate affiliate URL for hotel booking
   */
  private generateAffiliateUrl(hotelId: string): string {
    const baseUrl = 'https://www.booking.com/hotel/'
    const affiliateParams = `?aid=${BOOKING_API_CONFIG.affiliateId}&no_rooms=1&group_adults=1`
    return `${baseUrl}${hotelId}.html${affiliateParams}`
  }

  /**
   * Get city code for Amadeus API
   */
  private getCityCode(location: string): string {
    const cityMap: { [key: string]: string } = {
      'berlin': 'BER',
      'münchen': 'MUC',
      'munich': 'MUC',
      'hamburg': 'HAM',
      'köln': 'CGN',
      'cologne': 'CGN',
      'frankfurt': 'FRA',
      'wien': 'VIE',
      'vienna': 'VIE'
    }

    const normalizedLocation = location.toLowerCase()
    for (const [city, code] of Object.entries(cityMap)) {
      if (normalizedLocation.includes(city)) {
        return code
      }
    }
    return 'BER' // Default to Berlin
  }

  /**
   * Enhanced demo data with realistic pricing and availability
   */
  private async getEnhancedDemoData(params: BookingSearchParams): Promise<Hotel[]> {
    // Simulate API delay for realism
    await new Promise(resolve => setTimeout(resolve, 500))

    // Get country-specific hotels if destId is provided
    const allHotels = this.getAllEuropeanHotels()
    
    // Filter by country if destId is provided
    if (params.destId && params.countryName) {
      const countryHotels = allHotels.filter(hotel => 
        hotel.location.includes(params.countryName!)
      )
      if (countryHotels.length > 0) {
        return this.enhanceHotelsWithPricing(countryHotels, params)
      }
    }

    // Filter based on location if specified
    if (params.location) {
      const filtered = allHotels.filter(hotel => 
        hotel.location.toLowerCase().includes(params.location.toLowerCase())
      )
      if (filtered.length > 0) {
        return this.enhanceHotelsWithPricing(filtered, params)
      }
    }

    // Return a mix of hotels from different countries
    const selectedHotels = this.getRandomHotelsFromDifferentCountries(allHotels, 6)
    return this.enhanceHotelsWithPricing(selectedHotels, params)
  }

  /**
   * Get all European hotels data
   */
  private getAllEuropeanHotels(): Omit<Hotel, 'priceRange' | 'realTimeData'>[] {
    return [
      // Germany
      {
        id: 'ritz-berlin-001',
        name: 'The Ritz-Carlton Berlin',
        location: 'Berlin, Deutschland',
        gymScore: 4.8,
        starRating: 5,
        description: 'Luxury hotel mit state-of-the-art Fitness Center, ausgestattet mit Technogym Geräten und Personal Training Service.',
        imageUrl: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=300&fit=crop',
        equipment: ['Technogym Equipment', 'Free Weights', 'Cardio Zone', 'CrossFit Box', 'Olympic Platform'],
        amenities: ['Indoor Pool', 'Spa & Sauna', 'Personal Trainer', '24/7 Access', 'Nutrition Coaching'],
        affiliateUrl: 'https://www.booking.com/hotel/de/the-ritz-carlton-berlin.html?aid=gymresorts',
        reviewScore: 9.2,
        reviewWord: 'Ausgezeichnet',
        address: 'Potsdamer Platz 3, 10785 Berlin',
        coordinates: { lat: 52.5096, lng: 13.3737 }
      },
      {
        id: 'vier-jahreszeiten-hh-002',
        name: 'Hotel Vier Jahreszeiten Hamburg',
        location: 'Hamburg, Deutschland',
        gymScore: 4.6,
        starRating: 5,
        description: 'Traditionshotel mit modernem Fitness Studio, Yoga-Raum und Wellness-Bereich mit Blick auf die Alster.',
        imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop',
        equipment: ['Life Fitness', 'Yoga Studio', 'Pilates Equipment', 'TRX Systems', 'Functional Training'],
        amenities: ['Luxury Spa', 'Pool with View', 'Group Classes', 'Nutritionist', 'Recovery Suite'],
        affiliateUrl: 'https://www.booking.com/hotel/de/vier-jahreszeiten-hamburg.html?aid=gymresorts',
        reviewScore: 8.9,
        reviewWord: 'Sehr gut',
        address: 'Neuer Jungfernstieg 9-14, 20354 Hamburg',
        coordinates: { lat: 53.5511, lng: 9.9937 }
      },
      
      // France
      {
        id: 'plaza-athenee-paris-003',
        name: 'Hôtel Plaza Athénée',
        location: 'Paris, Frankreich',
        gymScore: 4.9,
        starRating: 5,
        description: 'Legendary Parisian palace with ultra-modern Dior Institut spa and high-tech fitness facilities.',
        imageUrl: 'https://images.unsplash.com/photo-1549294413-26f195200c16?w=400&h=300&fit=crop',
        equipment: ['Dior Equipment', 'Hydro-Training', 'Recovery Tech', 'Personal Studios', 'Wellness Tech'],
        amenities: ['Dior Institut', 'Luxury Spa', 'Personal Chef', 'Michelin Dining', 'Concierge Fitness'],
        affiliateUrl: 'https://www.booking.com/hotel/fr/plaza-athenee-paris.html?aid=gymresorts',
        reviewScore: 9.5,
        reviewWord: 'Exceptionnel',
        address: '25 Avenue Montaigne, 75008 Paris',
        coordinates: { lat: 48.8656, lng: 2.3025 }
      },
      
      // Italy
      {
        id: 'belmond-rome-004',
        name: 'Belmond Hotel Splendido',
        location: 'Portofino, Italien',
        gymScore: 4.7,
        starRating: 5,
        description: 'Clifftop luxury with panoramic Mediterranean views and exclusive wellness facilities.',
        imageUrl: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=400&h=300&fit=crop',
        equipment: ['Outdoor Gym', 'Sea View Yoga', 'Pilates Pavilion', 'Running Trails', 'Water Sports'],
        amenities: ['Infinity Pool', 'Mediterranean Spa', 'Private Beach', 'Yoga Deck', 'Wellness Cuisine'],
        affiliateUrl: 'https://www.booking.com/hotel/it/belmond-splendido.html?aid=gymresorts',
        reviewScore: 9.3,
        reviewWord: 'Eccezionale',
        address: 'Salita Baratta 16, 16034 Portofino',
        coordinates: { lat: 44.3030, lng: 9.2097 }
      },
      
      // Spain
      {
        id: 'ritz-madrid-005',
        name: 'Hotel Ritz Madrid',
        location: 'Madrid, Spanien',
        gymScore: 4.6,
        starRating: 5,
        description: 'Historic grandeur meets modern wellness with sophisticated fitness facilities and royal spa.',
        imageUrl: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&h=300&fit=crop',
        equipment: ['Royal Fitness', 'Classical Training', 'Modern Cardio', 'Personal Suites', 'Recovery Lounge'],
        amenities: ['Royal Spa', 'Garden Wellness', 'Michelin Restaurants', 'Butler Service', 'Luxury Transport'],
        affiliateUrl: 'https://www.booking.com/hotel/es/ritz-madrid.html?aid=gymresorts',
        reviewScore: 9.1,
        reviewWord: 'Excelente',
        address: 'Plaza de la Lealtad 5, 28014 Madrid',
        coordinates: { lat: 40.4168, lng: -3.6945 }
      },
      
      // Portugal
      {
        id: 'vila-joya-algarve-006',
        name: 'Vila Joya Boutique Resort',
        location: 'Algarve, Portugal',
        gymScore: 4.4,
        starRating: 5,
        description: 'Clifftop paradise with beachfront fitness facilities and holistic wellness experiences.',
        imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400&h=300&fit=crop',
        equipment: ['Beach Gym', 'Ocean Yoga', 'Cliff Running', 'Water Training', 'Sunset Workouts'],
        amenities: ['Beach Access', 'Cliff Spa', 'Michelin Dining', 'Helicopter Pad', 'Private Beaches'],
        affiliateUrl: 'https://www.booking.com/hotel/pt/vila-joya-algarve.html?aid=gymresorts',
        reviewScore: 9.0,
        reviewWord: 'Excelente',
        address: 'Estrada da Galé, 8200-416 Albufeira',
        coordinates: { lat: 37.0871, lng: -8.2473 }
      },
      
      // Netherlands
      {
        id: 'conservatorium-amsterdam-007',
        name: 'Conservatorium Hotel',
        location: 'Amsterdam, Niederlande',
        gymScore: 4.5,
        starRating: 5,
        description: 'Contemporary design hotel with innovative fitness concepts and urban wellness solutions.',
        imageUrl: 'https://images.unsplash.com/photo-1551918120-9739cb430c6d?w=400&h=300&fit=crop',
        equipment: ['Tech-Enhanced Equipment', 'Virtual Reality Fitness', 'Urban Training', 'Bike Systems', 'Smart Mirrors'],
        amenities: ['Design Spa', 'Rooftop Wellness', 'Art Gallery', 'Museum District', 'Canal Views'],
        affiliateUrl: 'https://www.booking.com/hotel/nl/conservatorium-amsterdam.html?aid=gymresorts',
        reviewScore: 8.8,
        reviewWord: 'Uitstekend',
        address: 'Van Baerlestraat 27, 1071 AN Amsterdam',
        coordinates: { lat: 52.3579, lng: 4.8826 }
      },
      
      // Austria
      {
        id: 'sacher-wien-008',
        name: 'Hotel Sacher Wien',
        location: 'Wien, Österreich',
        gymScore: 4.3,
        starRating: 5,
        description: 'Imperial elegance with traditional wellness and modern fitness in the heart of Vienna.',
        imageUrl: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
        equipment: ['Imperial Fitness', 'Classical Training', 'Viennese Wellness', 'Personal Training', 'Royal Equipment'],
        amenities: ['Imperial Spa', 'Original Sachertorte', 'Opera Views', 'Concierge Service', 'Cultural Access'],
        affiliateUrl: 'https://www.booking.com/hotel/at/sacher-wien.html?aid=gymresorts',
        reviewScore: 9.2,
        reviewWord: 'Ausgezeichnet',
        address: 'Philharmoniker Str. 4, 1010 Wien',
        coordinates: { lat: 48.2041, lng: 16.3674 }
      },
      
      // Switzerland
      {
        id: 'kulm-st-moritz-009',
        name: 'Kulm Hotel St. Moritz',
        location: 'St. Moritz, Schweiz',
        gymScore: 4.8,
        starRating: 5,
        description: 'Alpine luxury with mountain fitness experiences and high-altitude training facilities.',
        imageUrl: 'https://images.unsplash.com/photo-1551524164-6cf2ac4e7b6e?w=400&h=300&fit=crop',
        equipment: ['Alpine Training', 'Altitude Equipment', 'Ski Fitness', 'Mountain Gear', 'Swiss Precision'],
        amenities: ['Alpine Spa', 'Ski Access', 'Mountain Views', 'Michelin Dining', 'Helicopter Tours'],
        affiliateUrl: 'https://www.booking.com/hotel/ch/kulm-st-moritz.html?aid=gymresorts',
        reviewScore: 9.4,
        reviewWord: 'Außergewöhnlich',
        address: 'Via Veglia 18, 7500 St. Moritz',
        coordinates: { lat: 46.4983, lng: 9.8367 }
      },
      
      // Greece
      {
        id: 'blue-palace-crete-010',
        name: 'Blue Palace Resort',
        location: 'Kreta, Griechenland',
        gymScore: 4.6,
        starRating: 5,
        description: 'Aegean paradise with beachfront wellness and Mediterranean fitness experiences.',
        imageUrl: 'https://images.unsplash.com/photo-1544564567-94f9e5eb42c5?w=400&h=300&fit=crop',
        equipment: ['Beach Fitness', 'Aegean Yoga', 'Water Sports', 'Outdoor Training', 'Sunset Sessions'],
        amenities: ['Thalasso Spa', 'Private Beaches', 'Greek Cuisine', 'Boat Access', 'Island Excursions'],
        affiliateUrl: 'https://www.booking.com/hotel/gr/blue-palace-crete.html?aid=gymresorts',
        reviewScore: 9.0,
        reviewWord: 'Εξαιρετικό',
        address: 'Plaka, Elounda, 72053 Crete',
        coordinates: { lat: 35.2583, lng: 25.7408 }
      },
      
      // Norway
      {
        id: 'hotel-union-geiranger-011',
        name: 'Hotel Union Øye',
        location: 'Geiranger, Norwegen',
        gymScore: 4.2,
        starRating: 4,
        description: 'Historic fjord hotel with Nordic wellness traditions and mountain fitness adventures.',
        imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        equipment: ['Nordic Training', 'Fjord Fitness', 'Mountain Equipment', 'Hiking Gear', 'Wellness Tech'],
        amenities: ['Fjord Spa', 'Mountain Hiking', 'Nordic Cuisine', 'Boat Tours', 'Aurora Viewing'],
        affiliateUrl: 'https://www.booking.com/hotel/no/union-oye.html?aid=gymresorts',
        reviewScore: 8.7,
        reviewWord: 'Utmerket',
        address: 'Union Øye, 6216 Geiranger',
        coordinates: { lat: 62.1049, lng: 7.2050 }
      },
      
      // Sweden
      {
        id: 'icehotel-kiruna-012',
        name: 'ICEHOTEL Kiruna',
        location: 'Kiruna, Schweden',
        gymScore: 4.0,
        starRating: 4,
        description: 'Unique ice hotel with arctic fitness experiences and extreme wellness adventures.',
        imageUrl: 'https://images.unsplash.com/photo-1480951557317-0b9dede56c6c?w=400&h=300&fit=crop',
        equipment: ['Arctic Training', 'Ice Bath Therapy', 'Snow Sports', 'Cold Exposure', 'Survival Fitness'],
        amenities: ['Ice Bar', 'Aurora Views', 'Dog Sledding', 'Ice Sculpting', 'Reindeer Tours'],
        affiliateUrl: 'https://www.booking.com/hotel/se/icehotel-kiruna.html?aid=gymresorts',
        reviewScore: 8.5,
        reviewWord: 'Utmärkt',
        address: 'Marknadsvägen 63, 981 91 Jukkasjärvi',
        coordinates: { lat: 67.8558, lng: 20.6083 }
      }
    ]
  }

  /**
   * Get random hotels from different countries
   */
  private getRandomHotelsFromDifferentCountries(hotels: any[], count: number): any[] {
    const countryGroups = new Map<string, any[]>()
    
    // Group hotels by country
    hotels.forEach(hotel => {
      const country = hotel.location.split(', ')[1]
      if (!countryGroups.has(country)) {
        countryGroups.set(country, [])
      }
      countryGroups.get(country)!.push(hotel)
    })
    
    const selectedHotels: any[] = []
    const countries = Array.from(countryGroups.keys())
    
    // Select one hotel from each country until we reach the desired count
    for (let i = 0; i < count && countries.length > 0; i++) {
      const countryIndex = i % countries.length
      const country = countries[countryIndex]
      const countryHotels = countryGroups.get(country)!
      
      if (countryHotels.length > 0) {
        const randomIndex = Math.floor(Math.random() * countryHotels.length)
        selectedHotels.push(countryHotels.splice(randomIndex, 1)[0])
        
        // Remove country if no more hotels
        if (countryHotels.length === 0) {
          countries.splice(countryIndex, 1)
        }
      }
    }
    
    return selectedHotels
  }

  /**
   * Enhance hotels with pricing and real-time data status
   */
  private enhanceHotelsWithPricing(hotels: any[], params: BookingSearchParams): Hotel[] {
    return hotels.map(hotel => {
      const basePrice = this.calculateRealisticPrice(hotel, params)
      const maxPrice = Math.round(basePrice * 1.4)
      
      return {
        ...hotel,
        priceRange: `€${basePrice}-${maxPrice}/Nacht`,
        realTimeData: false // Mark as demo data
      }
    })
  }

  /**
   * Calculate realistic pricing based on hotel class, dates, and demand
   */
  private calculateRealisticPrice(hotel: Omit<Hotel, 'priceRange'> & { realTimeData?: boolean }, params: BookingSearchParams): number {
    // Base price by star rating
    let basePrice = hotel.starRating * 40

    // Location modifiers
    const locationMultipliers: { [key: string]: number } = {
      'berlin': 1.2,
      'münchen': 1.3,
      'hamburg': 1.1,
      'köln': 1.0,
      'frankfurt': 1.15,
      'wien': 1.25
    }

    const locationKey = Object.keys(locationMultipliers).find(key => 
      hotel.location.toLowerCase().includes(key)
    )
    if (locationKey) {
      basePrice *= locationMultipliers[locationKey]
    }

    // Gym score bonus
    basePrice += (hotel.gymScore - 4.0) * 25

    // Weekend/weekday pricing
    const checkinDate = new Date(params.checkin)
    const isWeekend = checkinDate.getDay() === 0 || checkinDate.getDay() === 6
    if (isWeekend) {
      basePrice *= 1.3
    }

    // Seasonal adjustments
    const month = checkinDate.getMonth()
    const isHighSeason = month >= 5 && month <= 8 // June-September
    if (isHighSeason) {
      basePrice *= 1.2
    }

    // Advance booking discount
    const daysInAdvance = Math.floor((checkinDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    if (daysInAdvance > 30) {
      basePrice *= 0.9
    } else if (daysInAdvance < 7) {
      basePrice *= 1.15
    }

    return Math.round(basePrice)
  }

  /**
   * Get hotel details by ID with real-time data
   */
  async getHotelDetails(hotelId: string): Promise<Hotel | null> {
    try {
      // Try to get from cache first
      for (const [, cached] of this.cache) {
        const hotel = cached.data.find(h => h.id === hotelId)
        if (hotel && this.isValidCache(cached.timestamp)) {
          return hotel
        }
      }

      // If not in cache, fetch new data
      // For demo purposes, return enhanced demo data
      const demoData = await this.getEnhancedDemoData({
        location: '',
        checkin: new Date().toISOString().split('T')[0],
        checkout: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        guests: 1
      })

      return demoData.find(hotel => hotel.id === hotelId) || null
    } catch (error) {
      console.error('Error fetching hotel details:', error)
      return null
    }
  }

  /**
   * Clear API cache
   */
  clearCache(): void {
    this.cache.clear()
    console.log('🗑️ Hotel API cache cleared')
  }
}

// Export singleton instance
export const hotelAPI = HotelAPIService.getInstance()