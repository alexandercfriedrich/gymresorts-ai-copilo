import { Hotel } from '../types/hotel'

// Booking.com API configuration
const BOOKING_API_CONFIG = {
  baseUrl: 'https://distribution-xml.booking.com/json/bookings',
  affiliateId: process.env.BOOKING_AFFILIATE_ID || 'demo-affiliate',
  // For demo purposes, we'll use mock data but with real API structure
  fallbackToDemo: true
}

// Amadeus API configuration as backup
const AMADEUS_API_CONFIG = {
  baseUrl: 'https://test.api.amadeus.com/v3/shopping/hotel-offers',
  apiKey: process.env.AMADEUS_API_KEY || 'demo-key',
  fallbackToDemo: true
}

interface BookingSearchParams {
  location: string
  checkin: string
  checkout: string
  guests: number
  rooms?: number
  currency?: string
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
      searchUrl.searchParams.append('ss', params.location)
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

    const baseHotels: Omit<Hotel, 'priceRange'>[] = [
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
      {
        id: 'boutique-munich-003',
        name: 'Boutique Hotel Munich',
        location: 'München, Deutschland',
        gymScore: 4.4,
        starRating: 4,
        description: 'Modernes Boutique Hotel mit kompaktem aber hochwertigem Gym und Rooftop Yoga-Deck.',
        imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
        equipment: ['Matrix Equipment', 'Functional Training', 'Kettlebells', 'Boxing Equipment', 'Stretching Area'],
        amenities: ['Rooftop Deck', 'Yoga Classes', 'Recovery Zone', 'Bike Rental', 'Wellness Lounge'],
        affiliateUrl: 'https://www.booking.com/hotel/de/boutique-munich.html?aid=gymresorts',
        reviewScore: 8.7,
        reviewWord: 'Sehr gut',
        address: 'Maximilianstraße 15, 80539 München',
        coordinates: { lat: 48.1351, lng: 11.5820 }
      },
      {
        id: 'business-frankfurt-004',
        name: 'Business Hotel Frankfurt',
        location: 'Frankfurt, Deutschland',
        gymScore: 4.2,
        starRating: 4,
        description: 'Geschäftshotel mit 24/7 Fitness Center, perfekt für busy Professionals mit flexiblen Trainingszeiten.',
        imageUrl: 'https://images.unsplash.com/photo-1562790351-d273a961e0e9?w=400&h=300&fit=crop',
        equipment: ['Precor Machines', 'Running Track', 'Business Lounge Gym', 'Express Equipment', 'Mobile Apps'],
        amenities: ['24/7 Access', 'Express Workouts', 'Locker Service', 'Towel Service', 'Water Station'],
        affiliateUrl: 'https://www.booking.com/hotel/de/business-frankfurt.html?aid=gymresorts',
        reviewScore: 8.3,
        reviewWord: 'Sehr gut',
        address: 'Kaiserstraße 56, 60329 Frankfurt am Main',
        coordinates: { lat: 50.1109, lng: 8.6821 }
      },
      {
        id: 'crossfit-cologne-005',
        name: 'CrossFit Resort Cologne',
        location: 'Köln, Deutschland',
        gymScore: 4.9,
        starRating: 4,
        description: 'Einzigartiges Hotel mit vollwertigem CrossFit Box, Olympic Lifting Platform und funktionalem Training.',
        imageUrl: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&h=300&fit=crop',
        equipment: ['CrossFit Box', 'Olympic Platform', 'Pull-up Rigs', 'Assault Bikes', 'Kettlebell Collection'],
        amenities: ['CrossFit Classes', 'Nutrition Coaching', 'Recovery Suite', 'Massage Therapy', 'Meal Prep'],
        affiliateUrl: 'https://www.booking.com/hotel/de/crossfit-cologne.html?aid=gymresorts',
        reviewScore: 9.1,
        reviewWord: 'Ausgezeichnet',
        address: 'Deutzer Freiheit 22, 50679 Köln',
        coordinates: { lat: 50.9375, lng: 6.9603 }
      },
      {
        id: 'spa-vienna-006',
        name: 'Luxury Spa Hotel Vienna',
        location: 'Wien, Österreich',
        gymScore: 4.7,
        starRating: 5,
        description: 'Luxuriöser Wellness-Tempel mit High-End Gym, Spa-Integration und ganzheitlichem Fitness-Konzept.',
        imageUrl: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
        equipment: ['HUR Equipment', 'Aqua Fitness', 'Wellness Technology', 'Recovery Tools', 'Biometric Analysis'],
        amenities: ['Medical Spa', 'Thermal Baths', 'Physiotherapy', 'Nutrition Consultation', 'Sleep Optimization'],
        affiliateUrl: 'https://www.booking.com/hotel/at/luxury-spa-vienna.html?aid=gymresorts',
        reviewScore: 9.4,
        reviewWord: 'Außergewöhnlich',
        address: 'Kärntner Ring 8, 1010 Wien',
        coordinates: { lat: 48.2082, lng: 16.3738 }
      }
    ]

    // Generate realistic pricing based on search parameters
    const enhancedHotels = baseHotels.map(hotel => {
      const basePrice = this.calculateRealisticPrice(hotel, params)
      const maxPrice = Math.round(basePrice * 1.4)
      
      return {
        ...hotel,
        priceRange: `€${basePrice}-${maxPrice}/Nacht`,
        realTimeData: false // Mark as demo data
      }
    })

    // Filter based on location if specified
    if (params.location) {
      const filtered = enhancedHotels.filter(hotel => 
        hotel.location.toLowerCase().includes(params.location.toLowerCase())
      )
      return filtered.length > 0 ? filtered : enhancedHotels.slice(0, 3)
    }

    return enhancedHotels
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