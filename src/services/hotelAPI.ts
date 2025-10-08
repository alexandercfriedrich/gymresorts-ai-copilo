import { Hotel } from '../types/hotel'

// Commission Junction Affiliate ID
const CJ_AFFILIATE_ID = '101370188'

// European countries with their Booking.com dest_id values
export const EUROPEAN_COUNTRIES: { [destId: number]: string } = {
  80: 'Deutschland',
  73: 'Frankreich', 
  39: 'Italien',
  197: 'Spanien',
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

export class HotelAPIService {
  private static instance: HotelAPIService
  
  static getInstance(): HotelAPIService {
    if (!HotelAPIService.instance) {
      HotelAPIService.instance = new HotelAPIService()
    }
    return HotelAPIService.instance
  }

  /**
   * Search hotels - This is a simplified stub that relies on the bookingAPI service
   */
  async searchHotels(params: BookingSearchParams): Promise<Hotel[]> {
    console.log('⚠️ HotelAPI is deprecated - Use bookingAPI service for live scraping')
    return []
  }

  /**
   * Get today's featured country based on date rotation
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
}

// Export singleton instance
export const hotelAPI = HotelAPIService.getInstance()