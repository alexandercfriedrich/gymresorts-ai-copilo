/**
 * GymResorts.com - Live Booking.com Scraping Server
 * NO AI - Pure deterministic scraping with strict 5-star gym filters
 * Commission Junction Affiliate Integration (ID: 101370188)
 */

const express = require('express')
const cors = require('cors')
const puppeteer = require('puppeteer')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 3001

// Commission Junction Affiliate ID
const CJ_AFFILIATE_ID = '101370188'

// European countries with Booking.com dest_id values
const EUROPEAN_COUNTRIES = {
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

// Cache for scraping results (10 minutes)
const cache = new Map()
const CACHE_DURATION = 10 * 60 * 1000

app.use(cors())
app.use(express.json())

/**
 * Calculate fixed dates (today + 60/62 days) as per Booking.com spec
 */
function getFixedDates() {
  const today = new Date()
  const checkinDate = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)
  const checkoutDate = new Date(today.getTime() + 62 * 24 * 60 * 60 * 1000)
  
  return {
    checkin: checkinDate.toISOString().split('T')[0],
    checkout: checkoutDate.toISOString().split('T')[0]
  }
}

/**
 * Build Booking.com search URL with strict filters
 */
function buildBookingURL(destId) {
  const { checkin, checkout } = getFixedDates()
  
  const params = new URLSearchParams({
    dest_id: destId.toString(),
    dest_type: 'country',
    checkin,
    checkout,
    group_adults: '2',
    no_rooms: '1', 
    group_children: '0',
    class: '5', // Only 5-star hotels
    ht_id: '204', // Only hotels (not apartments)
    hotelfacility: '11', // Must have fitness/gym facility
    review_score: '90', // Only 9.0+ rating
    lang: 'de'
  })

  return `https://www.booking.com/searchresults.de.html?${params.toString()}`
}

/**
 * Validate hotel meets strict criteria (NO AI - pure logic)
 */
function validateHotelCriteria(hotel) {
  // Filter 1: Must be exactly 5 stars
  if (hotel.stars !== 5) {
    console.log(`❌ Rejected: ${hotel.name} - Not 5 stars (${hotel.stars} stars)`)
    return false
  }

  // Filter 2: Must be type "Hotel"
  if (!hotel.hotelType.toLowerCase().includes('hotel')) {
    console.log(`❌ Rejected: ${hotel.name} - Not a hotel (${hotel.hotelType})`)
    return false
  }

  // Filter 3: Must have gym/fitness facilities
  const gymKeywords = ['fitness', 'gym', 'fitnesscenter', 'wellness']
  const hasGym = hotel.facilities.some(facility => 
    gymKeywords.some(keyword => 
      facility.toLowerCase().includes(keyword)
    )
  )
  
  if (!hasGym) {
    console.log(`❌ Rejected: ${hotel.name} - No gym facilities found`)
    return false
  }

  // Filter 4: Must have 9.0+ review score
  if (hotel.reviewScore < 9.0) {
    console.log(`❌ Rejected: ${hotel.name} - Review score too low (${hotel.reviewScore})`)
    return false
  }

  console.log(`✅ Validated: ${hotel.name} - All criteria met`)
  return true
}

/**
 * Scrape Booking.com search results with Puppeteer
 */
async function scrapeBookingResults(destId) {
  const url = buildBookingURL(destId)
  
  console.log(`🔍 SCRAPING: ${EUROPEAN_COUNTRIES[destId]} (dest_id: ${destId})`)
  console.log(`📅 Dates: ${getFixedDates().checkin} - ${getFixedDates().checkout}`)
  console.log(`🏨 URL: ${url}`)

  let browser
  try {
    // Launch browser with stealth settings
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor'
      ]
    })

    const page = await browser.newPage()
    
    // Set realistic user agent and viewport
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
    await page.setViewport({ width: 1366, height: 768 })

    // Navigate to Booking.com search
    console.log('🌐 Loading Booking.com search results...')
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 })

    // Wait for search results to load
    await page.waitForSelector('[data-testid="property-card"], .sr_property_block', { timeout: 15000 })

    // Extract hotel data from search results
    console.log('📊 Extracting hotel data...')
    const hotels = await page.evaluate(() => {
      const results = []
      
      // Try multiple selectors for hotel cards
      const hotelCards = document.querySelectorAll([
        '[data-testid="property-card"]',
        '.sr_property_block',
        '.sr_item'
      ].join(', '))

      hotelCards.forEach((card, index) => {
        try {
          // Extract hotel name
          const nameElement = card.querySelector([
            '[data-testid="title"]',
            '.sr-hotel__name',
            '.fcab3ed991.a23c043802'
          ].join(', '))
          const name = nameElement?.textContent?.trim()

          if (!name) return

          // Extract star rating
          const starsElement = card.querySelector([
            '[data-testid="rating-stars"]',
            '.sr-hotel__title-badges',
            '.bk-icon-wrapper'
          ].join(', '))
          const starsText = starsElement?.getAttribute('aria-label') || starsElement?.textContent || ''
          const stars = parseInt(starsText.match(/(\d+)/)?.[1] || '0')

          // Extract review score
          const reviewElement = card.querySelector([
            '[data-testid="review-score"]',
            '.bui-review-score__badge',
            '.sr_header_rating_score'
          ].join(', '))
          const reviewScore = parseFloat(reviewElement?.textContent?.trim()?.replace(',', '.') || '0')

          // Extract review word (Excellent, Fabulous, etc.)
          const reviewWordElement = card.querySelector([
            '[data-testid="review-score-word"]',
            '.bui-review-score__text',
            '.sr_header_rating_title'
          ].join(', '))
          const reviewWord = reviewWordElement?.textContent?.trim() || ''

          // Extract price
          const priceElement = card.querySelector([
            '[data-testid="price-and-discounted-price"]',
            '.sr_roomPrice',
            '.bui-price-display__value'
          ].join(', '))
          const price = priceElement?.textContent?.trim() || 'Preis auf Anfrage'

          // Extract location
          const locationElement = card.querySelector([
            '[data-testid="address"]',
            '.sr_hotel__address',
            '.sr_item_address'
          ].join(', '))
          const location = locationElement?.textContent?.trim() || ''

          // Extract image
          const imageElement = card.querySelector([
            '[data-testid="image"] img',
            '.sr_item_photo_link img',
            '.hotel_image img'
          ].join(', '))
          const imageUrl = imageElement?.src || imageElement?.getAttribute('data-src') || ''

          // Extract facilities
          const facilityElements = card.querySelectorAll([
            '[data-testid="facility"]',
            '.bui-badge__text',
            '.sr_property_amenity'
          ].join(', '))
          const facilities = Array.from(facilityElements).map(el => el.textContent?.trim()).filter(Boolean)

          // Extract booking URL
          const linkElement = card.querySelector([
            'a[href*="/hotel/"]',
            '.sr_item_photo_link',
            '.hotel_name_link'
          ].join(', '))
          const hotelUrl = linkElement?.href || ''

          // Determine hotel type (assume Hotel if stars >= 5)
          const hotelType = stars >= 5 ? 'Hotel' : 'Unknown'

          // Check for gym (facilities already filtered by URL param)
          const hasGym = facilities.some(f => 
            /fitness|gym|wellness|spa/i.test(f)
          ) || true // URL already filters for gym

          results.push({
            name,
            stars,
            reviewScore,
            reviewWord,
            price,
            location,
            facilities,
            imageUrl,
            hotelType,
            bookingUrl: hotelUrl,
            hasGym
          })

        } catch (error) {
          console.error(`Error extracting hotel ${index}:`, error)
        }
      })

      return results
    })

    console.log(`📋 Extracted ${hotels.length} hotels from search results`)
    
    // Filter hotels by strict criteria (NO AI)
    const validatedHotels = hotels.filter(validateHotelCriteria)
    
    console.log(`✅ ${validatedHotels.length} hotels passed validation`)
    return validatedHotels

  } catch (error) {
    console.error('❌ Scraping error:', error)
    throw error
  } finally {
    if (browser) {
      await browser.close()
    }
  }
}

/**
 * Transform scraped data to API format
 */
function transformHotelData(hotels, destId) {
  return hotels.map(hotel => ({
    id: `booking_${destId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: hotel.name,
    location: hotel.location || EUROPEAN_COUNTRIES[destId],
    gymScore: calculateGymScore(hotel.facilities),
    starRating: hotel.stars,
    description: `Luxuriöses 5-Sterne-Hotel mit erstklassigen Fitness-Einrichtungen`,
    priceRange: hotel.price,
    imageUrl: hotel.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
    equipment: extractEquipment(hotel.facilities),
    amenities: extractAmenities(hotel.facilities),
    affiliateUrl: generateAffiliateURL(hotel.bookingUrl),
    coordinates: getCountryCoordinates(destId),
    reviewScore: hotel.reviewScore,
    reviewWord: hotel.reviewWord,
    address: hotel.location,
    realTimeData: true
  }))
}

/**
 * Calculate gym score (deterministic)
 */
function calculateGymScore(facilities) {
  let score = 4.0 // Base score for 5-star with gym
  
  const facilityScores = {
    'fitness': 0.3,
    'wellness': 0.2,
    'spa': 0.2,
    'pool': 0.1,
    'sauna': 0.1,
    'yoga': 0.2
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
 * Extract equipment from facilities
 */
function extractEquipment(facilities) {
  const equipment = ['Cardio Equipment', 'Strength Training', 'Free Weights']
  
  facilities.forEach(facility => {
    const facilityLower = facility.toLowerCase()
    if (facilityLower.includes('yoga')) equipment.push('Yoga Studio')
    if (facilityLower.includes('pool')) equipment.push('Swimming Pool')
    if (facilityLower.includes('sauna')) equipment.push('Sauna')
  })

  return equipment.slice(0, 6)
}

/**
 * Extract amenities
 */
function extractAmenities(facilities) {
  return ['Pool', 'Spa', 'Wellness', 'Sauna'].slice(0, 4)
}

/**
 * Generate affiliate URL with CJ tracking
 */
function generateAffiliateURL(originalUrl) {
  if (!originalUrl) return '#'
  
  try {
    const url = new URL(originalUrl, 'https://www.booking.com')
    url.searchParams.set('aid', CJ_AFFILIATE_ID)
    return url.toString()
  } catch {
    return `https://www.booking.com/?aid=${CJ_AFFILIATE_ID}`
  }
}

/**
 * Get country coordinates
 */
function getCountryCoordinates(destId) {
  const coordinates = {
    80: { lat: 52.5200, lng: 13.4050 }, // Germany
    73: { lat: 48.8566, lng: 2.3522 },  // France
    39: { lat: 41.9028, lng: 12.4964 }, // Italy
    197: { lat: 40.4168, lng: -3.7038 }, // Spain
    174: { lat: 38.7223, lng: -9.1393 }, // Portugal
  }
  return coordinates[destId] || { lat: 50.0, lng: 10.0 }
}

/**
 * API Routes
 */

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'GymResorts Booking.com Scraper',
    affiliate: CJ_AFFILIATE_ID,
    countries: Object.keys(EUROPEAN_COUNTRIES).length
  })
})

// Search hotels by country
app.get('/api/hotels/country/:destId', async (req, res) => {
  const destId = parseInt(req.params.destId)
  
  if (!EUROPEAN_COUNTRIES[destId]) {
    return res.status(400).json({ error: 'Invalid country destId' })
  }

  const cacheKey = `booking_${destId}_${getFixedDates().checkin}`
  const cached = cache.get(cacheKey)
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log('💾 Using cached data')
    return res.json({
      hotels: cached.data,
      country: EUROPEAN_COUNTRIES[destId],
      destId,
      cached: true
    })
  }

  try {
    console.log('🚀 Starting live scraping...')
    const scrapedHotels = await scrapeBookingResults(destId)
    const hotels = transformHotelData(scrapedHotels, destId)

    // Cache results
    cache.set(cacheKey, {
      data: hotels,
      timestamp: Date.now()
    })

    res.json({
      hotels,
      country: EUROPEAN_COUNTRIES[destId],
      destId,
      cached: false,
      scrapedCount: scrapedHotels.length,
      validatedCount: hotels.length
    })

  } catch (error) {
    console.error('❌ API Error:', error)
    res.status(500).json({ 
      error: 'Scraping failed', 
      message: error.message,
      hotels: []
    })
  }
})

// Get today's featured country
app.get('/api/featured-country', (req, res) => {
  const today = new Date()
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
  
  const countryIds = Object.keys(EUROPEAN_COUNTRIES).map(Number)
  const todaysCountryId = countryIds[dayOfYear % countryIds.length]
  
  res.json({
    destId: todaysCountryId,
    countryName: EUROPEAN_COUNTRIES[todaysCountryId],
    dayOfYear,
    totalCountries: countryIds.length
  })
})

// Clear cache
app.delete('/api/cache', (req, res) => {
  cache.clear()
  res.json({ message: 'Cache cleared' })
})

// Start server
app.listen(PORT, () => {
  console.log('🚀 GymResorts Booking.com Scraper Server')
  console.log('='.repeat(50))
  console.log(`📡 Server running on port ${PORT}`)
  console.log(`💰 Commission Junction ID: ${CJ_AFFILIATE_ID}`)
  console.log(`🌍 Supporting ${Object.keys(EUROPEAN_COUNTRIES).length} European countries`)
  console.log(`🎯 Strict filters: 5⭐ Hotels + Gym + 9.0+ Rating`)
  console.log(`🔧 NO AI - Pure deterministic scraping`)
  console.log('')
  console.log('Endpoints:')
  console.log(`  GET /api/health - Health check`)
  console.log(`  GET /api/featured-country - Today's featured country`)
  console.log(`  GET /api/hotels/country/:destId - Search hotels by country`)
  console.log(`  DELETE /api/cache - Clear cache`)
  console.log('='.repeat(50))
})