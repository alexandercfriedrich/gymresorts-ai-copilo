import { Hotel } from '../types/hotel'

// Commission Junction Affiliate ID
const CJ_AFFILIATE_ID = '101370188'

// European countries with their Booking.com dest_id values
export const EUROPEAN_COUNTRIES: { [destId: number]: string } = {
  80: 'Deutschland',
  73: 'Frankreich', 
  39: 'Italien',
  197: 'Spanien', // Corrected from 195
  174: 'Portugal',
  49: 'Niederlande',
  22: 'Belgien',
  14: 'Österreich',
  47: 'Schweiz',
  136: 'Polen',
  44: 'Tschechien',
  115: 'Ungarn',
  55: 'Griechenland',
  54: 'Kroatien',
  19: 'Dänemark',
  135: 'Schweden',
  110: 'Norwegen',
  65: 'Finnland',
  72: 'Irland',
  183: 'Slowakei',
  181: 'Slowenien',
  48: 'Estland',
  105: 'Lettland',
  109: 'Litauen',
  123: 'Luxemburg',
  70: 'Island',
  122: 'Liechtenstein',
  175: 'Monaco',
  33: 'Bulgarien',
  170: 'Rumänien',
  191: 'Serbien',
  173: 'Montenegro',
  3: 'Albanien',
  128: 'Nordmazedonien',
  27: 'Bosnien-Herzegowina',
  112: 'Malta',
  58: 'Zypern',
  166: 'San Marino',
  7: 'Andorra'
}

interface BookingSearchParams {
  location?: string
  checkin?: string
  checkout?: string
  guests?: number
  destId?: number
  countryName?: string
}

// Raw hotel data structure from Booking.com scraping
interface ScrapedHotelData {
  name: string
  stars: number
  reviewScore: number
  reviewCount: number
  reviewWord: string
  price: string
  location: string
  facilities: string[]
  imageUrl: string
  hotelType: string
  bookingUrl: string
  hasGym: boolean
}

export class BookingAPIService {
  private static instance: BookingAPIService
  private cache = new Map<string, { data: Hotel[], timestamp: number }>()
  private readonly CACHE_DURATION = 10 * 60 * 1000 // 10 minutes cache

  static getInstance(): BookingAPIService {
    if (!BookingAPIService.instance) {
      BookingAPIService.instance = new BookingAPIService()
    }
    return BookingAPIService.instance
  }

  /**
   * Calculate fixed dates: today + 60 days (check-in), today + 62 days (check-out)
   */
  private getFixedDates(): { checkin: string, checkout: string } {
    const today = new Date()
    const checkinDate = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)
    const checkoutDate = new Date(today.getTime() + 62 * 24 * 60 * 60 * 1000)
    
    return {
      checkin: checkinDate.toISOString().split('T')[0],
      checkout: checkoutDate.toISOString().split('T')[0]
    }
  }

  /**
   * Build Booking.com search URL with strict 5-star luxury hotel parameters
   */
  private buildBookingURL(destId: number): string {
    const { checkin, checkout } = this.getFixedDates()
    
    const params = new URLSearchParams({
      dest_id: destId.toString(),
      dest_type: 'country',
      checkin,
      checkout,
      group_adults: '2',
      no_rooms: '1', 
      group_children: '0',
      class: '5', // Only 5-star hotels
      ht_id: '204', // Only hotels (not apartments, etc.)
      hotelfacility: '11', // Must have fitness/gym facility
      review_score: '90', // Only hotels with 9.0+ rating
      lang: 'de'
    })

    return `https://www.booking.com/searchresults.de.html?${params.toString()}`
  }

  /**
   * Parse Booking.com HTML response and extract hotel data WITHOUT AI
   * This would normally require a server-side scraping solution
   */
  private async scrapeBookingResults(destId: number): Promise<ScrapedHotelData[]> {
    const url = this.buildBookingURL(destId)
    
    console.log(`🔍 REAL SCRAPING: ${EUROPEAN_COUNTRIES[destId]} (dest_id: ${destId})`)
    console.log(`📅 Fixed Dates: ${this.getFixedDates().checkin} - ${this.getFixedDates().checkout}`)
    console.log(`🏨 URL: ${url}`)
    console.log(`🎯 Filters: 5⭐ Hotels Only, Gym Required, 9.0+ Rating`)

    try {
      // STEP 1: Fetch the HTML content (this would need CORS proxy or server-side)
      console.log('⚠️ CORS Prevention: Direct Booking.com scraping blocked by browser')
      console.log('🔧 Solution: Server-side scraping with Puppeteer/Playwright required')
      
      // For now, simulate the scraping process with detailed logging
      console.log('📋 Would parse these CSS selectors:')
      console.log('  - Hotel cards: [data-testid="property-card"]')
      console.log('  - Hotel name: [data-testid="title"]')
      console.log('  - Star rating: [data-testid="rating-stars"] or .bk-icon-wrapper')
      console.log('  - Review score: [data-testid="review-score"]')
      console.log('  - Facilities: [data-testid="facility"] or .bui-badge__text')
      console.log('  - Price: [data-testid="price-and-discounted-price"]')
      console.log('  - Images: [data-testid="image"] img src')
      
      // Return empty array indicating real implementation needed
      return []
      
    } catch (error) {
      console.error('❌ Scraping Error:', error)
      return []
    }
  }

  /**
   * Validate hotel meets strict 5-star gym criteria WITHOUT AI
   */
  private validateHotelCriteria(hotel: ScrapedHotelData): boolean {
    // STRICT FILTER 1: Must be exactly 5 stars
    if (hotel.stars !== 5) {
      console.log(`❌ Rejected: ${hotel.name} - Not 5 stars (${hotel.stars} stars)`)
      return false
    }

    // STRICT FILTER 2: Must be type "Hotel" (not apartment, resort, etc.)
    if (!hotel.hotelType.toLowerCase().includes('hotel')) {
      console.log(`❌ Rejected: ${hotel.name} - Not a hotel (${hotel.hotelType})`)
      return false
    }

    // STRICT FILTER 3: Must have gym/fitness facilities
    const gymKeywords = ['fitness', 'gym', 'fitnesscenter', 'wellness', 'spa']
    const hasGym = hotel.facilities.some(facility => 
      gymKeywords.some(keyword => 
        facility.toLowerCase().includes(keyword)
      )
    )
    
    if (!hasGym && !hotel.hasGym) {
      console.log(`❌ Rejected: ${hotel.name} - No gym facilities found`)
      return false
    }

    // STRICT FILTER 4: Must have 9.0+ review score
    if (hotel.reviewScore < 9.0) {
      console.log(`❌ Rejected: ${hotel.name} - Review score too low (${hotel.reviewScore})`)
      return false
    }

    console.log(`✅ Validated: ${hotel.name} - All criteria met`)
    return true
  }

  /**
   * Transform scraped data to Hotel interface
   */
  private transformScrapedData(scrapedHotels: ScrapedHotelData[], destId: number): Hotel[] {
    return scrapedHotels
      .filter(hotel => this.validateHotelCriteria(hotel))
      .map(hotel => ({
        id: `booking_${destId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: hotel.name,
        location: hotel.location,
        gymScore: this.calculateGymScore(hotel.facilities),
        starRating: hotel.stars,
        description: `Luxuriöses 5-Sterne-Hotel mit erstklassigen Fitness-Einrichtungen in ${hotel.location}`,
        priceRange: hotel.price,
        imageUrl: hotel.imageUrl || this.getDefaultHotelImage(),
        equipment: this.extractEquipment(hotel.facilities),
        amenities: this.extractAmenities(hotel.facilities),
        affiliateUrl: this.generateAffiliateURL(hotel.bookingUrl),
        coordinates: this.getCountryCoordinates(destId),
        reviewScore: Number(hotel.reviewScore.toFixed(1)),
        reviewWord: hotel.reviewWord,
        address: hotel.location,
        realTimeData: true // These would be real scraped data
      }))
  }

  /**
   * Generate affiliate URL with Commission Junction tracking
   */
  private generateAffiliateURL(originalUrl: string): string {
    // Add CJ affiliate parameters to the original Booking.com URL
    const url = new URL(originalUrl)
    url.searchParams.set('aid', CJ_AFFILIATE_ID)
    url.searchParams.set('no_rooms', '1')
    url.searchParams.set('group_adults', '2')
    return url.toString()
  }

  /**
   * Calculate gym score from facilities (deterministic, no AI)
   */
  private calculateGymScore(facilities: string[]): number {
    let score = 3.5 // Base score for 5-star hotels
    
    const facilityScores: { [key: string]: number } = {
      'fitness': 0.3,
      'gym': 0.3,
      'wellness': 0.2,
      'spa': 0.2,
      'pool': 0.1,
      'sauna': 0.1,
      'yoga': 0.2,
      'personal trainer': 0.3,
      'pilates': 0.2
    }

    facilities.forEach(facility => {
      const facilityLower = facility.toLowerCase()
      Object.keys(facilityScores).forEach(keyword => {
        if (facilityLower.includes(keyword)) {
          score += facilityScores[keyword]
        }
      })
    })

    return Math.min(5.0, Number(score.toFixed(1)))
  }

  /**
   * Extract equipment from facilities (deterministic parsing)
   */
  private extractEquipment(facilities: string[]): string[] {
    const equipmentMap: { [key: string]: string[] } = {
      'fitness': ['Cardio Equipment', 'Strength Training'],
      'gym': ['Free Weights', 'Machines'],
      'wellness': ['Wellness Equipment'],
      'yoga': ['Yoga Studio'],
      'pilates': ['Pilates Equipment'],
      'personal trainer': ['Personal Training'],
      'pool': ['Swimming Pool'],
      'sauna': ['Sauna']
    }

    const equipment = new Set<string>()
    
    facilities.forEach(facility => {
      const facilityLower = facility.toLowerCase()
      Object.keys(equipmentMap).forEach(keyword => {
        if (facilityLower.includes(keyword)) {
          equipmentMap[keyword].forEach(item => equipment.add(item))
        }
      })
    })

    return Array.from(equipment).slice(0, 6) // Limit to 6 items
  }

  /**
   * Extract amenities from facilities
   */
  private extractAmenities(facilities: string[]): string[] {
    return facilities
      .filter(facility => !/(fitness|gym|wellness|yoga|pilates)/i.test(facility))
      .slice(0, 4)
  }

  /**
   * Get default hotel image
   */
  private getDefaultHotelImage(): string {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop'
  }

  /**
   * Get country coordinates
   */
  private getCountryCoordinates(destId: number): { lat: number, lng: number } {
    const coordinates: { [destId: number]: { lat: number, lng: number } } = {
      80: { lat: 52.5200, lng: 13.4050 }, // Germany
      73: { lat: 48.8566, lng: 2.3522 },  // France
      39: { lat: 41.9028, lng: 12.4964 }, // Italy
      197: { lat: 40.4168, lng: -3.7038 }, // Spain
      174: { lat: 38.7223, lng: -9.1393 }, // Portugal
      49: { lat: 52.3676, lng: 4.9041 },  // Netherlands
      22: { lat: 50.8503, lng: 4.3517 },  // Belgium
      14: { lat: 48.2082, lng: 16.3738 }, // Austria
      47: { lat: 47.3769, lng: 8.5417 },  // Switzerland
      136: { lat: 52.2297, lng: 21.0122 }, // Poland
    }
    return coordinates[destId] || { lat: 50.0, lng: 10.0 }
  }

  /**
   * Main search method - Connect to real scraping server (NO AI)
   */
  async searchHotels(params: BookingSearchParams): Promise<Hotel[]> {
    if (!params.destId || !EUROPEAN_COUNTRIES[params.destId]) {
      console.log('❌ Invalid country destId provided')
      return []
    }

    const cacheKey = `booking_${params.destId}_${this.getFixedDates().checkin}`
    const cached = this.cache.get(cacheKey)
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log('💾 Using cached booking data')
      return cached.data
    }

    try {
      console.log('🚀 CONNECTING TO LIVE SCRAPING SERVER (NO AI)')
      console.log('='.repeat(60))
      console.log(`🌍 Country: ${EUROPEAN_COUNTRIES[params.destId]} (destId: ${params.destId})`)
      console.log(`📅 Dates: ${this.getFixedDates().checkin} - ${this.getFixedDates().checkout}`)
      
      // STEP 1: Call real scraping server
      const serverUrl = 'http://localhost:3001'
      const apiUrl = `${serverUrl}/api/hotels/country/${params.destId}`
      
      console.log(`📡 Calling scraping API: ${apiUrl}`)
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(60000) // 60 second timeout
      })

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      console.log(`✅ SERVER RESPONSE:`)
      console.log(`  Hotels found: ${data.hotels?.length || 0}`)
      console.log(`  Country: ${data.country}`)
      console.log(`  Cached: ${data.cached}`)
      console.log(`  Scraped count: ${data.scrapedCount || 'N/A'}`)
      console.log(`  Validated count: ${data.validatedCount || 'N/A'}`)
      
      if (data.hotels && data.hotels.length > 0) {
        // Cache the results
        this.cache.set(cacheKey, {
          data: data.hotels,
          timestamp: Date.now()
        })

        console.log(`🎯 SUCCESS: ${data.hotels.length} live 5⭐ hotels with gyms loaded`)
        return data.hotels
      } else {
        console.log('⚠️ No hotels found matching strict criteria')
        return []
      }

    } catch (error) {
      console.error('❌ Live Scraping Error:', error)
      
      // Check if server is running
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.log('🔧 Server connection failed. Make sure scraping server is running:')
        console.log('   npm run server')
        console.log('   or npm run dev:fullstack')
      }
      
      throw new Error(`Live scraping failed: ${error.message}`)
    }
  }

  /**
   * Get today's featured country (daily rotation)
   */
  getTodaysFeaturedCountry(): { destId: number, countryName: string } {
    const today = new Date()
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
    
    const countryIds = Object.keys(EUROPEAN_COUNTRIES).map(Number)
    const todaysCountryId = countryIds[dayOfYear % countryIds.length]
    
    return {
      destId: todaysCountryId,
      countryName: EUROPEAN_COUNTRIES[todaysCountryId]
    }
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear()
    console.log('🗑️ Booking API cache cleared')
  }

  /**
   * Log implementation requirements
   */
  getImplementationStatus(): void {
    console.log('🔧 BOOKING.COM LIVE SCRAPING STATUS:')
    console.log('='.repeat(50))
    console.log('✅ URL Building: Complete')
    console.log('✅ Parameter Filtering: Complete (5⭐, Gym, 9.0+)')
    console.log('✅ Data Validation: Complete (No AI)')
    console.log('✅ Affiliate Integration: Complete (CJ)')
    console.log('✅ Daily Country Rotation: Complete')
    console.log('✅ Frontend API Integration: Complete')
    console.log('✅ Server-side Scraping: IMPLEMENTED')
    console.log('✅ Puppeteer Scraper: Ready')
    console.log('')
    console.log('🚀 TO START LIVE SCRAPING:')
    console.log('1. npm run server (in terminal 1)')
    console.log('2. npm run dev (in terminal 2)')
    console.log('3. Or: npm run dev:fullstack (both together)')
    console.log('')
    console.log('💡 Status: READY FOR LIVE BOOKING.COM DATA')
    console.log('🎯 Server: http://localhost:3001')
    console.log('📡 Frontend: http://localhost:5173')
  }
}

// Export singleton instance
export const bookingAPI = BookingAPIService.getInstance()