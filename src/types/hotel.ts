export interface Hotel {
  id: string
  name: string
  location: string
  gymScore: number
  starRating: number
  description: string
  priceRange: string
  imageUrl: string
  equipment: string[]
  amenities: string[]
  affiliateUrl: string
  coordinates?: {
    lat: number
    lng: number
  }
  reviewScore?: number
  reviewWord?: string
  address?: string
  realTimeData?: boolean
}

export interface User {
  id: string
  username: string
  points: number
  level: number
  avatar: string
}

export interface SearchFilters {
  location?: string
  gymScore?: number
  starRating?: number
  equipment?: string[]
  amenities?: string[]
  priceRange?: {
    min: number
    max: number
  }
  checkIn?: string
  checkOut?: string
  guests?: number
}

export interface BookingSearchParams {
  location: string
  checkin: string
  checkout: string
  guests: number
  rooms?: number
  currency?: string
  destId?: number
  countryName?: string
}