import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Toaster } from '@/components/ui/sonner'
import { MagnifyingGlass, Star, MapPin, Trophy, CameraRotate, Share, Sparkle } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Hotel {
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
}

interface User {
  id: string
  username: string
  points: number
  level: number
  avatar: string
}

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [hotels, setHotels] = useKV<Hotel[]>('hotels', [])
  const [user, setUser] = useKV<User | null>('current-user', null)
  const [userPoints, setUserPoints] = useKV<number>('user-points', 0)
  const [demoHotels, getDemoHotels] = useKV<Hotel[]>('demo-hotels', [])
  const [isSearching, setIsSearching] = useState(false)
  const [showTraditionalSearch, setShowTraditionalSearch] = useState(false)

  // Load demo hotels initially
  useEffect(() => {
    if ((demoHotels || []).length > 0 && (hotels || []).length === 0) {
      setHotels((demoHotels || []).slice(0, 3)) // Show first 3 as "Today's Picks"
    }
  }, [demoHotels, hotels, setHotels])

  const handleAISearch = async () => {
    if (!searchQuery.trim()) return
    
    setIsSearching(true)
    
    // Simulate AI search processing
    setTimeout(() => {
      // For demo, we'll show filtered results based on query keywords
      const mockResults = generateMockHotels(searchQuery)
      setHotels(mockResults)
      setIsSearching(false)
      toast.success(`Found ${mockResults.length} hotels matching your preferences`)
    }, 2000)
  }

  const generateMockHotels = (query: string): Hotel[] => {
    const allHotels = demoHotels || []
    
    if (!query.trim()) {
      return allHotels.slice(0, 3)
    }

    // Filter based on query keywords
    const lowerQuery = query.toLowerCase()
    const filtered = allHotels.filter(hotel => 
      hotel.location.toLowerCase().includes(lowerQuery) ||
      hotel.equipment.some(eq => lowerQuery.includes(eq.toLowerCase())) ||
      hotel.amenities.some(am => lowerQuery.includes(am.toLowerCase())) ||
      (lowerQuery.includes('luxury') && hotel.starRating === 5) ||
      (lowerQuery.includes('crossfit') && hotel.equipment.some(eq => eq.includes('CrossFit'))) ||
      (lowerQuery.includes('business') && hotel.name.toLowerCase().includes('business')) ||
      (lowerQuery.includes('boutique') && hotel.name.toLowerCase().includes('boutique'))
    )
    
    return filtered.length > 0 ? filtered : allHotels.slice(0, 2)
  }

  const handleHotelShare = (hotel: Hotel) => {
    const shareText = `Amazing gym at ${hotel.name} in ${hotel.location}! 🏋️‍♀️ Gym Score: ${hotel.gymScore}/5 ⭐ #GymResorts #HotelGym #FitnessTravel`
    
    if (navigator.share) {
      navigator.share({
        title: `${hotel.name} - GymResorts`,
        text: shareText,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(shareText)
      toast.success('Share text copied to clipboard!')
    }
    
    // Award points for sharing
    setUserPoints((prev) => (prev || 0) + 10)
    toast.success('+10 points for sharing!')
  }

  const handleBooking = (hotel: Hotel) => {
    // Award points for booking action
    setUserPoints((prev) => (prev || 0) + 100)
    toast.success('+100 points for booking!')
    
    // Open affiliate link
    window.open(hotel.affiliateUrl, '_blank', 'noopener,noreferrer')
  }

  const simulateARScan = (hotel: Hotel) => {
    toast.success(`AR Scanner activated for ${hotel.name}`)
    // Award points for using AR feature
    setUserPoints((prev) => (prev || 0) + 25)
    toast.success('+25 points for AR exploration!')
  }

  const loginDemo = () => {
    const demoUser: User = {
      id: '1',
      username: 'FitnessExplorer',
      points: userPoints || 0,
      level: Math.floor((userPoints || 0) / 100) + 1,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face'
    }
    setUser(demoUser)
    toast.success('Welcome back, Fitness Explorer!')
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold tracking-tight">GymResorts</h1>
            <nav className="hidden md:flex space-x-6">
              <a href="#discover" className="text-sm font-medium hover:text-primary transition-colors">Entdecken</a>
              <a href="#about" className="text-sm font-medium hover:text-primary transition-colors">Über uns</a>
              <a href="#blog" className="text-sm font-medium hover:text-primary transition-colors">Blog</a>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-medium">{user.username}</div>
                  <div className="text-xs text-muted-foreground flex items-center">
                    <Trophy size={12} className="mr-1" />
                    {userPoints || 0} Punkte • Level {user.level}
                  </div>
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatar} alt={user.username} />
                  <AvatarFallback>{user.username[0]}</AvatarFallback>
                </Avatar>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={loginDemo}>
                Login
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-24 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Hotels mit echten Gyms finden
          </h1>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Entdecke Unterkünfte, die zu deinem Fitness-Lifestyle passen
          </p>
          
          {/* AI Search Container */}
          <div className="bg-card rounded-2xl p-8 shadow-sm border max-w-3xl mx-auto">
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Sparkle size={16} className="text-primary" />
                  KI-gestützte Suche
                </label>
                <div className="flex gap-3">
                  <Input
                    placeholder="z.B. 'Luxushotel in Berlin mit CrossFit-Equipment und Pool'"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 h-12 text-base"
                    onKeyDown={(e) => e.key === 'Enter' && handleAISearch()}
                  />
                  <Button 
                    onClick={handleAISearch}
                    disabled={isSearching || !searchQuery.trim()}
                    className="h-12 px-6"
                  >
                    {isSearching ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                        Analysiere...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Sparkle size={16} />
                        KI Suche
                      </div>
                    )}
                  </Button>
                </div>
              </div>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowTraditionalSearch(!showTraditionalSearch)}
                className="text-muted-foreground"
              >
                {showTraditionalSearch ? 'Erweiterte Suche ausblenden' : 'Erweiterte Suche'}
              </Button>
              
              {showTraditionalSearch && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t">
                  <Input placeholder="Destination" />
                  <Input type="date" placeholder="Check-in" />
                  <Input type="date" placeholder="Check-out" />
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option>1 Person</option>
                    <option>2 Personen</option>
                    <option>3+ Personen</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-16">Warum GymResorts?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                <Star size={24} className="text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Verifizierte Gym-Qualität</h3>
              <p className="text-muted-foreground">
                Jedes Hotel-Gym wird persönlich von unserer fitness-orientierten Community bewertet
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                <CameraRotate size={24} className="text-primary" />
              </div>
              <h3 className="text-xl font-semibold">AR Gym-Scanner</h3>
              <p className="text-muted-foreground">
                Scanne Gym-Geräte mit deinem Handy und erhalte sofort Infos und Übungsanleitungen
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                <Trophy size={24} className="text-primary" />
              </div>
              <h3 className="text-xl font-semibold">GymQuest Gamification</h3>
              <p className="text-muted-foreground">
                Sammle Punkte, erreiche Achievements und teile deine Gym-Entdeckungen
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Hotel Results */}
      {(hotels || []).length > 0 && (
        <section className="py-24 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">
                {searchQuery ? 'Gefundene Hotels' : 'Heute empfohlen'}
              </h2>
              <p className="text-muted-foreground">
                {searchQuery ? 'Hotels passend zu deiner Suche' : 'Handverlesene Hotels mit außergewöhnlichen Gyms'}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(hotels || []).map((hotel) => (
                <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative aspect-video bg-muted">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                    <div className="absolute top-4 right-4 z-20">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => simulateARScan(hotel)}
                            className="bg-background/80 backdrop-blur"
                          >
                            <CameraRotate size={16} className="mr-2" />
                            AR Tour
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>AR Gym Scanner</DialogTitle>
                          </DialogHeader>
                          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                            <div className="text-center space-y-4">
                              <CameraRotate size={48} className="text-primary mx-auto" />
                              <p className="text-muted-foreground">AR Scanner würde hier die Kamera aktivieren</p>
                              <p className="text-sm text-muted-foreground">Demo: Erkannte Geräte im {hotel.name}</p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="absolute bottom-4 left-4 z-20 text-white">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="bg-background/80 text-foreground">
                          <Star size={12} className="mr-1 fill-current" />
                          {hotel.gymScore}
                        </Badge>
                        <Badge variant="secondary" className="bg-background/80 text-foreground">
                          {hotel.starRating}★
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-lg leading-tight">{hotel.name}</h3>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin size={14} className="mr-1" />
                          {hotel.location}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">{hotel.description}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {hotel.equipment.slice(0, 2).map((equipment) => (
                        <Badge key={equipment} variant="outline" className="text-xs">
                          {equipment}
                        </Badge>
                      ))}
                      {hotel.equipment.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{hotel.equipment.length - 2} mehr
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between pt-2">
                      <div className="text-sm font-medium">{hotel.priceRange}</div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleHotelShare(hotel)}
                        >
                          <Share size={16} />
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleBooking(hotel)}
                        >
                          Buchen
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {(hotels || []).length === 0 && searchQuery && !isSearching && (
        <section className="py-24 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <MagnifyingGlass size={48} className="mx-auto text-muted-foreground mb-6" />
            <h3 className="text-xl font-semibold mb-4">Keine Hotels gefunden</h3>
            <p className="text-muted-foreground mb-8">
              Versuche eine andere Suchanfrage oder erweitere deine Kriterien.
            </p>
            <Button variant="outline" onClick={() => {
              setSearchQuery('')
              setHotels([])
            }}>
              Suche zurücksetzen
            </Button>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-12 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <h3 className="font-bold">GymResorts</h3>
              <p className="text-sm text-muted-foreground">
                Premium Hotel-Discovery für fitness-orientierte Reisende
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Entdecken</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-foreground">Luxury Hotels</a>
                <a href="#" className="block text-muted-foreground hover:text-foreground">Boutique Gyms</a>
                <a href="#" className="block text-muted-foreground hover:text-foreground">Business Travel</a>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Community</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-foreground">Leaderboard</a>
                <a href="#" className="block text-muted-foreground hover:text-foreground">Achievements</a>
                <a href="#" className="block text-muted-foreground hover:text-foreground">Reviews</a>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Support</h4>
              <div className="space-y-2 text-sm">
                <a href="#" className="block text-muted-foreground hover:text-foreground">Hilfe</a>
                <a href="#" className="block text-muted-foreground hover:text-foreground">Kontakt</a>
                <a href="#" className="block text-muted-foreground hover:text-foreground">Datenschutz</a>
              </div>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2024 GymResorts. Alle Rechte vorbehalten.
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App