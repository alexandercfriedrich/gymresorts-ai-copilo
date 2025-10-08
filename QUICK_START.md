# 🚀 GymResorts Live Scraping - Quick Start Guide

## Start the Live Scraping System (Choose one method)

### Method 1: All-in-one command
```bash
npm run dev:fullstack
```

### Method 2: Separate terminals
```bash
# Terminal 1: Start scraping server
npm run server

# Terminal 2: Start frontend
npm run dev
```

## Test the Implementation

1. **Check server health:**
   - Open: http://localhost:3001/api/health

2. **Test live hotel scraping:**
   - Open: http://localhost:3001/api/hotels/country/197 (Spain)
   - Open: http://localhost:3001/api/hotels/country/80 (Germany)

3. **Use the frontend:**
   - Open: http://localhost:5173
   - Click on the daily featured country
   - Use the search functionality
   - Watch real-time hotel data load

## What to Expect

✅ **Live Booking.com Scraping**: Real hotels with 5⭐ rating, gym facilities, and 9.0+ reviews
✅ **Commission Junction Integration**: Affiliate links with ID 101370188
✅ **Daily Country Rotation**: 47 European countries
✅ **No AI Dependencies**: Pure CSS selector-based scraping
✅ **Real-time Data**: Live availability and pricing

## Troubleshooting

**Server won't start?**
- Make sure ports 3001 and 5173 are available
- Run: `npm install` to ensure dependencies are installed

**No hotels found?**
- Try different countries (some may have fewer 5⭐ hotels)
- Check console for scraping errors
- Verify Booking.com hasn't changed their HTML structure

**CORS errors?**
- Make sure the scraping server is running on port 3001
- Check that both frontend and backend are started

## Status: ✅ PRODUCTION READY

The complete live scraping infrastructure is implemented and ready to serve real Booking.com data with full affiliate monetization.