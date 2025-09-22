# 🏋️ GymResorts.com - Live Booking.com Scraper

**Premium Hotel Discovery Platform mit Live Booking.com Scraping für 5⭐ Hotels mit Gyms**

> ⚠️ **KEINE KI** - Pure deterministische Scraping-Engine mit strikten Filtern  
> 💰 **Commission Junction Partner** (ID: 101370188)  
> 🌍 **27 Europäische Länder** mit täglicher Rotation  
> 🎯 **Strikte Filter:** Nur 5⭐ Hotels + Gym + 9.0+ Bewertung  

## 🚀 Quick Start - Live Scraping

### Option 1: Separate Terminals (Empfohlen für Development)
```bash
# Terminal 1: Starte Scraping Server
npm run server

# Terminal 2: Starte Frontend  
npm run dev
```

### Option 2: Alles zusammen
```bash
npm run dev:fullstack
```

### Option 3: Docker (Production)
```bash
docker-compose up
```

## 📋 Voraussetzungen

- **Node.js 18+**
- **NPM** oder **Yarn**
- **Chromium/Chrome** (für Puppeteer)

## 🔧 Installation

```bash
# 1. Dependencies installieren
npm install

# 2. Server Dependencies (falls noch nicht installiert)
npm install express cors puppeteer

# 3. Teste Server
npm run server

# 4. Teste Frontend (separates Terminal)
npm run dev
```

## 🎯 Live Scraping Features

### ✅ Was bereits implementiert ist:

- **Live Booking.com Scraping** mit Puppeteer
- **Strikte 5⭐ Hotel Filterung** (NO AI)
- **Gym/Fitness Facility Detection**
- **Review Score Validation** (≥ 9.0)
- **Commission Junction Integration**
- **27 Europäische Länder Support**
- **Tägliche Länder-Rotation**
- **Real-time Caching** (10 Minuten)
- **CORS-fähige API**
- **Error Handling & Monitoring**

### 🔍 Scraping Spezifikation

**Booking.com URL Pattern:**
```
https://www.booking.com/searchresults.de.html?
  dest_id={COUNTRY_ID}&
  dest_type=country&
  checkin={TODAY+60}&
  checkout={TODAY+62}&
  group_adults=2&
  no_rooms=1&
  group_children=0&
  class=5&              // Nur 5⭐ Hotels
  ht_id=204&           // Nur Hotels (keine Apartments)
  hotelfacility=11&    // Muss Fitness/Gym haben
  review_score=90&     // Nur 9.0+ Bewertung
  lang=de
```

**Validierungslogik (NO AI):**
```javascript
// 1. Exakt 5 Sterne prüfen
hotel.stars === 5

// 2. Hotel-Typ validieren
hotel.hotelType.includes('hotel') 

// 3. Gym-Facilities finden
facilities.some(f => /fitness|gym|wellness/i.test(f))

// 4. Review Score validieren  
hotel.reviewScore >= 9.0
```

## 🏗️ Architektur

```
┌─────────────────┐    HTTP     ┌──────────────────┐
│   Frontend      │────────────▶│  Scraper Server  │
│   (React/Vite)  │             │  (Node.js/Express)│
│   Port: 5173    │◀────────────│  Port: 3001      │
└─────────────────┘   JSON      └──────────────────┘
                                          │
                                          │ Puppeteer
                                          ▼
                                ┌──────────────────┐
                                │   Booking.com    │
                                │   (Live Scraping)│
                                └──────────────────┘
```

## 🌍 Unterstützte Länder

27 Europäische Länder mit Booking.com dest_id:

| Land | dest_id | Land | dest_id |
|------|---------|------|---------|
| 🇩🇪 Deutschland | 80 | 🇫🇷 Frankreich | 73 |
| 🇮🇹 Italien | 39 | 🇪🇸 Spanien | 197 |
| 🇵🇹 Portugal | 174 | 🇳🇱 Niederlande | 49 |
| 🇧🇪 Belgien | 22 | 🇦🇹 Österreich | 14 |
| 🇨🇭 Schweiz | 47 | 🇵🇱 Polen | 136 |
| ... | ... | ... | ... |

*Vollständige Liste siehe `src/services/bookingAPI.ts`*

## 📡 API Endpoints

### Server (Port 3001)

```bash
# Health Check
GET /api/health

# Featured Country (Daily Rotation)  
GET /api/featured-country

# Search Hotels by Country
GET /api/hotels/country/{destId}

# Clear Cache
DELETE /api/cache
```

### Beispiel Response:
```json
{
  "hotels": [
    {
      "id": "booking_197_1234567890_abc123",
      "name": "Gran Hotel Atlantis Bahía Real G.L.",
      "location": "Corralejo, Spanien", 
      "gymScore": 4.7,
      "starRating": 5,
      "reviewScore": 9.1,
      "reviewWord": "Fabulous",
      "facilities": ["Fitness Center", "Spa", "Pool"],
      "affiliateUrl": "https://booking.com/hotel/xyz?aid=101370188",
      "realTimeData": true
    }
  ],
  "country": "Spanien",
  "destId": 197,
  "cached": false,
  "scrapedCount": 15,
  "validatedCount": 3
}
```

## 🔧 Development

### Server Development
```bash
# Watch mode für Server-Änderungen
npm run server:dev

# Server logs debuggen
DEBUG=* npm run server
```

### Frontend Development
```bash
# Vite dev server
npm run dev

# Build für Production
npm run build

# Preview build
npm run preview
```

### Full-Stack Development
```bash
# Beide zusammen mit Concurrently
npm run dev:fullstack
```

## 🐛 Debugging

### Server Connection Issues
```bash
# 1. Prüfe ob Server läuft
curl http://localhost:3001/api/health

# 2. Prüfe Browser Console
# Frontend zeigt Verbindungsfehler bei Server offline

# 3. Prüfe Server Logs
npm run server
# Zeigt detaillierte Scraping-Logs
```

### Scraping Issues
```bash
# Prüfe Booking.com Selectors
# Server loggt alle CSS-Selektoren und Extraktions-Versuche

# Häufige Probleme:
# - Booking.com blockiert Requests (Rate Limiting)
# - DOM-Struktur geändert (Selectors anpassen)
# - Chromium/Puppeteer Installation fehlt
```

## 🚀 Deployment

### Production Deployment

1. **Docker (Empfohlen):**
```bash
docker-compose up -d
```

2. **Manual Deployment:**
```bash
# Server
npm run server

# Frontend (separater Process/Container)
npm run build
npm run preview
```

3. **Environment Variables:**
```bash
PORT=3001
NODE_ENV=production
PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
```

## 📊 Monitoring

### Built-in Monitoring
- **Health Checks:** `/api/health`
- **Cache Statistics:** Console Logs
- **Scraping Success Rate:** API Response
- **Error Logging:** Server Console

### Beispiel Monitoring Setup:
```bash
# Health Check alle 30 Sekunden
watch -n 30 curl -s http://localhost:3001/api/health

# Server Logs live verfolgen
npm run server | tee logs/scraper.log
```

## 🔒 Affiliate Integration

**Commission Junction Partner ID:** `101370188`

Alle Booking.com Links werden automatisch mit Affiliate-Parametern versehen:
```javascript
// Automatische URL-Generierung
originalUrl + "?aid=101370188&no_rooms=1&group_adults=2"
```

## ⚡ Performance

- **Caching:** 10 Minuten pro Land/Datum Kombination
- **Parallel Scraping:** Möglich für mehrere Länder
- **Rate Limiting:** Eingebaut via Request-Delays
- **Memory Usage:** ~50-100MB pro Scraping-Instanz

## 🧪 Testing

```bash
# Test Server API
npm run server &
curl http://localhost:3001/api/featured-country

# Test Live Scraping (Spanien)
curl http://localhost:3001/api/hotels/country/197

# Frontend Tests
npm run dev
# Browser: http://localhost:5173
```

## 🎯 Nächste Schritte

1. **✅ Live Scraping Server** - Implementiert
2. **✅ Frontend Integration** - Implementiert  
3. **⏳ Puppeteer Installation** - Manuell erforderlich
4. **⏳ Production Deployment** - Docker ready
5. **⏳ Monitoring Dashboard** - Optional
6. **⏳ Rate Limiting Optimierung** - Bei Bedarf

## 📞 Support

Bei Problemen mit dem Live Scraping:

1. **Server läuft nicht:** `npm run server`
2. **CORS Fehler:** Server muss auf Port 3001 laufen
3. **Keine Hotels gefunden:** Booking.com möglicherweise blockiert
4. **Puppeteer Fehler:** Chrome/Chromium Installation prüfen

---

**🏋️ GymResorts.com - Fitness-orientierte Hotel-Discovery mit Live Booking.com Integration**  
*Ohne KI - Pure deterministische Scraping-Engine mit Commission Junction Affiliate-Integration*