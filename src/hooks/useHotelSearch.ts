import { useCallback, useState } from 'react'
import { hotelAPI } from '../services/hotelAPI'
import { Hotel, BookingSearchParams } from '../types/hotel'

export interface UseHotelSearchResult {
  hotels: Hotel[]
  isLoading: boolean
  error: string | null
  searchHotels: (params: BookingSearchParams) => Promise<void>
  clearSearch: () => void
  getHotelDetails: (hotelId: string) => Promise<Hotel | null>
}

export function useHotelSearch(): UseHotelSearchResult {
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const searchHotels = useCallback(async (params: BookingSearchParams) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const results = await hotelAPI.searchHotels(params)
      setHotels(results)
      
      if (results.length === 0) {
        setError('Keine Hotels gefunden. Versuche andere Suchkriterien.')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Fehler beim Laden der Hotels'
      setError(errorMessage)
      console.error('Hotel search error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const clearSearch = useCallback(() => {
    setHotels([])
    setError(null)
  }, [])

  const getHotelDetails = useCallback(async (hotelId: string): Promise<Hotel | null> => {
    try {
      return await hotelAPI.getHotelDetails(hotelId)
    } catch (err) {
      console.error('Error getting hotel details:', err)
      return null
    }
  }, [])

  return {
    hotels,
    isLoading,
    error,
    searchHotels,
    clearSearch,
    getHotelDetails
  }
}