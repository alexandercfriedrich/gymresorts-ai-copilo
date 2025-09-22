// Daily country rotation for homepage hotel display
export interface CountryData {
  name: string
  destId: number
  flag: string
}

export const EUROPEAN_COUNTRIES: CountryData[] = [
  { name: 'Deutschland', destId: 80, flag: '🇩🇪' },
  { name: 'Frankreich', destId: 73, flag: '🇫🇷' },
  { name: 'Italien', destId: 39, flag: '🇮🇹' },
  { name: 'Spanien', destId: 197, flag: '🇪🇸' },
  { name: 'Portugal', destId: 174, flag: '🇵🇹' },
  { name: 'Niederlande', destId: 49, flag: '🇳🇱' },
  { name: 'Belgien', destId: 22, flag: '🇧🇪' },
  { name: 'Österreich', destId: 14, flag: '🇦🇹' },
  { name: 'Schweiz', destId: 47, flag: '🇨🇭' },
  { name: 'Polen', destId: 136, flag: '🇵🇱' },
  { name: 'Tschechien', destId: 44, flag: '🇨🇿' }, // Fixed duplicate
  { name: 'Ungarn', destId: 115, flag: '🇭🇺' },
  { name: 'Griechenland', destId: 55, flag: '🇬🇷' },
  { name: 'Kroatien', destId: 54, flag: '🇭🇷' },
  { name: 'Dänemark', destId: 19, flag: '🇩🇰' },
  { name: 'Schweden', destId: 135, flag: '🇸🇪' },
  { name: 'Norwegen', destId: 110, flag: '🇳🇴' },
  { name: 'Finnland', destId: 65, flag: '🇫🇮' },
  { name: 'Irland', destId: 72, flag: '🇮🇪' },
  { name: 'Island', destId: 70, flag: '🇮🇸' },
  { name: 'Slowakei', destId: 183, flag: '🇸🇰' },
  { name: 'Slowenien', destId: 181, flag: '🇸🇮' },
  { name: 'Estland', destId: 48, flag: '🇪🇪' },
  { name: 'Lettland', destId: 105, flag: '🇱🇻' },
  { name: 'Litauen', destId: 109, flag: '🇱🇹' },
  { name: 'Luxemburg', destId: 123, flag: '🇱🇺' },
  { name: 'Malta', destId: 112, flag: '🇲🇹' },
  { name: 'Zypern', destId: 58, flag: '🇨🇾' }
]

/**
 * Get today's featured country based on date rotation
 * Uses a deterministic approach so the same country appears on the same date
 */
export function getTodaysCountry(): CountryData {
  const today = new Date()
  // Create a deterministic seed based on date
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
  const countryIndex = dayOfYear % EUROPEAN_COUNTRIES.length
  
  return EUROPEAN_COUNTRIES[countryIndex]
}

/**
 * Get the next few countries in rotation for preview
 */
export function getUpcomingCountries(count: number = 3): CountryData[] {
  const today = new Date()
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
  const results: CountryData[] = []
  
  for (let i = 1; i <= count; i++) {
    const futureIndex = (dayOfYear + i) % EUROPEAN_COUNTRIES.length
    results.push(EUROPEAN_COUNTRIES[futureIndex])
  }
  
  return results
}

/**
 * Format country display name with flag
 */
export function formatCountryDisplay(country: CountryData): string {
  return `${country.flag} ${country.name}`
}

/**
 * Get search parameters for today's country
 */
export function getTodaysSearchParams() {
  const country = getTodaysCountry()
  const today = new Date()
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
  
  return {
    location: '',
    checkin: today.toISOString().split('T')[0],
    checkout: tomorrow.toISOString().split('T')[0],
    guests: 1,
    currency: 'EUR',
    destId: country.destId,
    countryName: country.name
  }
}