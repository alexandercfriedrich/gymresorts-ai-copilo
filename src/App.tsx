import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Toaster } from '@/components/ui/sonner'
import { MagnifyingGlass, Star, MapPin, Trophy, CameraRotate, Share, Sparkle, Gear, ChatCircle, ArrowLeft } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { AdminPanel } from '@/components/AdminPanel'
import { AISearchComponent } from '@/components/AISearchComponent'
import { HotelReviewsComponent } from '@/components/HotelReviewsComponent'
import { GamificationDashboard } from '@/components/GamificationDashboard'
import { SocialShareComponent } from '@/components/SocialShareComponent'
import { ARExperienceComponent } from '@/components/ARExperienceComponent'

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
  const [showAdmin, setShowAdmin] = useState(false)
  const [showGamification, setShowGamification] = useState(false)
  const [showSocialShare, setShowSocialShare] = useState<Hotel | null>(null)
  const [showARExperience, setShowARExperience] = useState<Hotel | null>(null)

  // Initialize demo hotels with realistic data
  useEffect(() => {
    if ((demoHotels || []).length === 0) {
      const mockHotels: Hotel[] = [
        {
          id: '1',
          name: 'The Ritz-Carlton Berlin',
          location: 'Berlin, Deutschland',
          gymScore: 4.8,
          starRating: 5,
          description: 'Luxury hotel mit state-of-the-art Fitness Center, ausgestattet mit Technogym Geräten und Personal Training Service.',
          priceRange: '€180-350/Nacht',
          imageUrl: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=300&fit=crop',
          equipment: ['Technogym', 'Free Weights', 'Cardio Zone', 'CrossFit Box'],
          amenities: ['Pool', 'Sauna', 'Personal Trainer', '24/7 Access'],
          affiliateUrl: 'https://www.booking.com/hotel/de/the-ritz-carlton-berlin.html'
        },
        {
          id: '2',
          name: 'Hotel Vier Jahreszeiten Hamburg',
          location: 'Hamburg, Deutschland',
          gymScore: 4.6,
          starRating: 5,
          description: 'Traditionshotel mit modernem Fitness Studio, Yoga-Raum und Wellness-Bereich mit Blick auf die Alster.',
          priceRange: '€220-400/Nacht',
          imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop',
          equipment: ['Life Fitness', 'Yoga Studio', 'Pilates', 'TRX'],
          amenities: ['Spa', 'Pool', 'Classes', 'Nutritionist'],
          affiliateUrl: 'https://www.booking.com/hotel/de/vier-jahreszeiten-hamburg.html'
        },
        {
          id: '3',
          name: 'Boutique Hotel Munich',
          location: 'München, Deutschland',
          gymScore: 4.4,
          starRating: 4,
          description: 'Modernes Boutique Hotel mit kompaktem aber hochwertigem Gym und Rooftop Yoga-Deck.',
          priceRange: '€120-280/Nacht',
          imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop',
          equipment: ['Matrix', 'Functional Training', 'Kettlebells', 'Boxing'],
          amenities: ['Rooftop Deck', 'Classes', 'Recovery Zone'],
          affiliateUrl: 'https://www.booking.com/hotel/de/boutique-munich.html'
        },
        {
          id: '4',
          name: 'Business Hotel Frankfurt',
          location: 'Frankfurt, Deutschland',
          gymScore: 4.2,
          starRating: 4,
          description: 'Geschäftshotel mit 24/7 Fitness Center, perfekt für busy Professionals mit flexiblen Trainingszeiten.',
          priceRange: '€90-200/Nacht',
          imageUrl: 'https://images.unsplash.com/photo-1562790351-d273a961e0e9?w=400&h=300&fit=crop',
          equipment: ['Precor', 'Running Track', 'Business Lounge Gym'],
          amenities: ['24/7 Access', 'Express Workouts', 'Locker Service'],
          affiliateUrl: 'https://www.booking.com/hotel/de/business-frankfurt.html'
        },
        {
          id: '5',
          name: 'CrossFit Resort Cologne',
          location: 'Köln, Deutschland',
          gymScore: 4.9,
          starRating: 4,
          description: 'Einzigartiges Hotel mit vollwertigem CrossFit Box, Olympic Lifting Platform und funktionalem Training.',
          priceRange: '€150-300/Nacht',
          imageUrl: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&h=300&fit=crop',
          equipment: ['CrossFit Box', 'Olympic Platform', 'Rigs', 'Assault Bikes'],
          amenities: ['CrossFit Classes', 'Nutrition Coaching', 'Recovery Suite'],
          affiliateUrl: 'https://www.booking.com/hotel/de/crossfit-cologne.html'
        },
        {
          id: '6',
          name: 'Luxury Spa Hotel Vienna',
          location: 'Wien, Österreich',
          gymScore: 4.7,
          starRating: 5,
          description: 'Luxuriöser Wellness-Tempel mit High-End Gym, Spa-Integration und ganzheitlichem Fitness-Konzept.',
          priceRange: '€200-450/Nacht',
          imageUrl: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
          equipment: ['HUR', 'Aqua Fitness', 'Wellness Tech', 'Recovery Tools'],
          amenities: ['Medical Spa', 'Thermal Baths', 'Physiotherapy', 'Nutrition'],
          affiliateUrl: 'https://www.booking.com/hotel/at/luxury-spa-vienna.html'
        }
      ]
      getDemoHotels(mockHotels)
    }
  }, [demoHotels, getDemoHotels])

  // Load demo hotels initially
  useEffect(() => {
    if ((demoHotels || []).length > 0 && (hotels || []).length === 0) {
      setHotels((demoHotels || []).slice(0, 3)) // Show first 3 as "Today's Picks"
    }
  }, [demoHotels, hotels, setHotels])

  const handleAISearch = async (query?: string, filters?: any) => {
    const searchTerm = query || searchQuery
    if (!searchTerm.trim()) return
    
    setIsSearching(true)
    
    try {
      // Simulate more sophisticated AI processing
      toast.info('🤖 KI analysiert deine Anfrage...')
      
      // Simulate analysis stages
      await new Promise(resolve => setTimeout(resolve, 800))
      toast.info('🔍 Durchsuche Hotel-Datenbank...')
      
      await new Promise(resolve => setTimeout(resolve, 700))
      toast.info('⚡ Bewerte Gym-Kompatibilität...')
      
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Enhanced search logic with filters
      const mockResults = generateMockHotels(searchTerm, filters)
      setHotels(mockResults)
      
      // More detailed and contextual feedback
      if (mockResults.length > 0) {
        const avgScore = (mockResults.reduce((acc, h) => acc + h.gymScore, 0) / mockResults.length).toFixed(1)
        toast.success(`🎯 ${mockResults.length} perfekte Hotels gefunden! Durchschnittlicher Gym Score: ${avgScore}/5`)
        
        // Award points for successful search
        setUserPoints((prev) => (prev || 0) + 5)
        setTimeout(() => {
          toast.success('🎉 +5 Punkte für clevere Suche!')
        }, 1000)
      } else {
        toast.warning('🤔 Keine passenden Hotels gefunden. Probiere andere Suchbegriffe oder weniger spezifische Filter.')
      }
    } catch (error) {
      toast.error('❌ Suche fehlgeschlagen. Bitte versuche es erneut.')
    } finally {
      setIsSearching(false)
    }
  }

  const generateMockHotels = (query: string, filters?: any): Hotel[] => {
    const allHotels = demoHotels || []
    
    if (!query.trim()) {
      return allHotels.slice(0, 3)
    }

    // Enhanced filtering logic based on query keywords and filters
    const lowerQuery = query.toLowerCase()
    
    // Priority scoring system for better results
    let scoredHotels = allHotels.map(hotel => {
      let score = 0
      
      // Location matching (highest priority)
      if (hotel.location.toLowerCase().includes(lowerQuery)) score += 10
      
      // Filter by location if specified
      if (filters?.location && !hotel.location.toLowerCase().includes(filters.location.toLowerCase())) {
        score = 0 // Exclude hotels not in specified location
      }
      
      // Filter by gym score
      if (filters?.gymScore && hotel.gymScore < filters.gymScore) {
        score = Math.max(0, score - 5) // Reduce score for hotels below minimum
      }
      
      // Equipment matching
      hotel.equipment.forEach(eq => {
        if (lowerQuery.includes(eq.toLowerCase()) || eq.toLowerCase().includes(lowerQuery)) {
          score += 8
        }
        // Bonus for required equipment filters
        if (filters?.equipment?.some((reqEq: string) => eq.toLowerCase().includes(reqEq.toLowerCase()))) {
          score += 5
        }
      })
      
      // Amenities matching  
      hotel.amenities.forEach(am => {
        if (lowerQuery.includes(am.toLowerCase()) || am.toLowerCase().includes(lowerQuery)) {
          score += 6
        }
        // Bonus for required amenity filters
        if (filters?.amenities?.some((reqAm: string) => am.toLowerCase().includes(reqAm.toLowerCase()))) {
          score += 4
        }
      })
      
      // Hotel type/category matching
      if (lowerQuery.includes('luxury') && hotel.starRating === 5) score += 7
      if (lowerQuery.includes('boutique') && hotel.name.toLowerCase().includes('boutique')) score += 7
      if (lowerQuery.includes('business') && hotel.name.toLowerCase().includes('business')) score += 7
      if (lowerQuery.includes('crossfit') && hotel.equipment.some(eq => eq.toLowerCase().includes('crossfit'))) score += 9
      if (lowerQuery.includes('spa') && hotel.amenities.some(am => am.toLowerCase().includes('spa'))) score += 6
      if (lowerQuery.includes('pool') && hotel.amenities.some(am => am.toLowerCase().includes('pool'))) score += 5
      
      // Gym score bonus
      if (hotel.gymScore >= 4.5) score += 3
      
      return { ...hotel, searchScore: score }
    })

    // Filter out required equipment/amenities
    if (filters?.equipment?.length > 0) {
      scoredHotels = scoredHotels.filter(hotel => 
        filters.equipment.some((reqEq: string) => 
          hotel.equipment.some(eq => eq.toLowerCase().includes(reqEq.toLowerCase()))
        )
      )
    }

    if (filters?.amenities?.length > 0) {
      scoredHotels = scoredHotels.filter(hotel => 
        filters.amenities.some((reqAm: string) => 
          hotel.amenities.some(am => am.toLowerCase().includes(reqAm.toLowerCase()))
        )
      )
    }
    
    // Filter and sort by relevance score
    const filtered = scoredHotels
      .filter(hotel => hotel.searchScore > 0)
      .sort((a, b) => b.searchScore - a.searchScore)
      .map(({ searchScore, ...hotel }) => hotel) // Remove score from final result
    
    // Return top results or fallback to highest rated hotels
    return filtered.length > 0 ? filtered.slice(0, 6) : allHotels
      .sort((a, b) => b.gymScore - a.gymScore)
      .slice(0, 3)
  }

  const handleHotelShare = (hotel: Hotel) => {
    // Open social share component instead of native sharing
    setShowSocialShare(hotel)
  }

  const handleBooking = (hotel: Hotel) => {
    // Award points for booking action
    setUserPoints((prev) => (prev || 0) + 100)
    
    // Show success feedback
    toast.success(`🎉 +100 Punkte für Buchung!`)
    
    setTimeout(() => {
      toast.info(`Weiterleitung zu ${hotel.name}...`)
    }, 500)
    
    // Open affiliate link after short delay
    setTimeout(() => {
      window.open(hotel.affiliateUrl, '_blank', 'noopener,noreferrer')
    }, 1000)
  }

  const simulateARScan = (hotel: Hotel) => {
    // Open AR Experience component instead of simple simulation
    setShowARExperience(hotel)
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

  // Show admin panel if requested
  if (showAdmin) {
    return <AdminPanel onBack={() => setShowAdmin(false)} />
  }

  // Show gamification dashboard if requested
  if (showGamification) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => setShowGamification(false)} className="gap-2">
                  <ArrowLeft size={16} />
                  Zurück
                </Button>
                <div>
                  <h1 className="text-3xl font-bold">GymQuest Dashboard</h1>
                  <p className="text-muted-foreground">Challenges, Achievements & Leaderboard</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <GamificationDashboard />
        </div>
      </div>
    )
  }

  // Show AR experience if requested
  if (showARExperience) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => setShowARExperience(null)} className="gap-2">
                  <ArrowLeft size={16} />
                  Zurück
                </Button>
                <div>
                  <h1 className="text-3xl font-bold">AR Gym Experience</h1>
                  <p className="text-muted-foreground">Erkunde {showARExperience.name} mit Augmented Reality</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <ARExperienceComponent hotel={showARExperience} onClose={() => setShowARExperience(null)} />
        </div>
      </div>
    )
  }

  // Show social share component if requested
  if (showSocialShare) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => setShowSocialShare(null)} className="gap-2">
                  <ArrowLeft size={16} />
                  Zurück
                </Button>
                <div>
                  <h1 className="text-3xl font-bold">Social Media Share</h1>
                  <p className="text-muted-foreground">Teile deine Hotel-Entdeckung und sammle Punkte</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <SocialShareComponent hotel={showSocialShare} onClose={() => setShowSocialShare(null)} />
        </div>
      </div>
    )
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
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowGamification(true)}
                  className="gap-1"
                >
                  <Trophy size={16} />
                  <span className="hidden md:inline">GymQuest</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAdmin(true)}
                  className="gap-1"
                >
                  <Gear size={16} />
                  <span className="hidden md:inline">Admin</span>
                </Button>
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
          <AISearchComponent
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSearch={handleAISearch}
            isSearching={isSearching}
            className="bg-card shadow-sm border"
          />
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
      {isSearching && (
        <section className="py-24 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <Skeleton className="h-8 w-64 mx-auto mb-4" />
              <Skeleton className="h-4 w-96 mx-auto" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-video w-full" />
                  <CardHeader className="pb-3">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <Skeleton className="h-4 w-24" />
                      <div className="flex gap-2">
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-20" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {(hotels || []).length > 0 && !isSearching && (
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
                <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                  <div className="relative aspect-video bg-muted">
                    {/* Simulated B&W gym image */}
                    <img 
                      src={hotel.imageUrl} 
                      alt={`${hotel.name} Gym`} 
                      className="w-full h-full object-cover filter grayscale contrast-125"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10" />
                    
                    {/* AR Tour Button */}
                    <div className="absolute top-4 right-4 z-20">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            variant="secondary"
                            className="bg-background/90 backdrop-blur hover:bg-background/95 transition-all shadow-lg"
                          >
                            <CameraRotate size={16} className="mr-2" />
                            AR Tour
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <CameraRotate size={20} className="text-primary" />
                              AR Gym Scanner
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-border">
                              <div className="text-center space-y-3">
                                <div className="animate-pulse">
                                  <CameraRotate size={48} className="text-primary mx-auto" />
                                </div>
                                <div className="space-y-2">
                                  <p className="font-medium">AR Scanner Aktiviert</p>
                                  <p className="text-sm text-muted-foreground">
                                    Kamera würde hier das Gym scannen...
                                  </p>
                                </div>
                              </div>
                            </div>
                            
                            {/* Simulated AR Recognition Results */}
                            <div className="space-y-3">
                              <h4 className="font-medium text-sm">Erkannte Geräte im {hotel.name}:</h4>
                              <div className="grid grid-cols-2 gap-2">
                                {hotel.equipment.slice(0, 4).map((equipment, idx) => (
                                  <div key={idx} className="flex items-center gap-2 p-2 bg-muted/50 rounded text-xs">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    {equipment}
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <Button 
                              className="w-full" 
                              onClick={() => simulateARScan(hotel)}
                            >
                              Equipment-Infos anzeigen
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                    
                    {/* Gym Score & Rating Overlay */}
                    <div className="absolute bottom-4 left-4 z-20">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur border shadow-lg">
                          <Star size={12} className="mr-1 fill-primary text-primary" />
                          {hotel.gymScore}
                        </Badge>
                        <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur border shadow-lg">
                          {hotel.starRating}★ Hotel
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
                    <p className="text-sm text-muted-foreground leading-relaxed">{hotel.description}</p>
                    
                    {/* Equipment Tags */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Equipment</h4>
                      <div className="flex flex-wrap gap-1">
                        {hotel.equipment.slice(0, 3).map((equipment) => (
                          <Badge key={equipment} variant="outline" className="text-xs">
                            {equipment}
                          </Badge>
                        ))}
                        {hotel.equipment.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{hotel.equipment.length - 3} mehr
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    {/* Amenities */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Amenities</h4>
                      <div className="flex flex-wrap gap-1">
                        {hotel.amenities.slice(0, 2).map((amenity) => (
                          <Badge key={amenity} variant="secondary" className="text-xs">
                            {amenity}
                          </Badge>
                        ))}
                        {hotel.amenities.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{hotel.amenities.length - 2} mehr
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    {/* Price and Actions */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="text-sm font-semibold text-primary">{hotel.priceRange}</div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="gap-1"
                            >
                              <ChatCircle size={14} />
                              <span className="hidden sm:inline">Reviews</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <ChatCircle size={20} />
                                {hotel.name} - Gym Reviews
                              </DialogTitle>
                            </DialogHeader>
                            <HotelReviewsComponent hotel={hotel} />
                          </DialogContent>
                        </Dialog>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleHotelShare(hotel)}
                          className="gap-1"
                        >
                          <Share size={14} />
                          <span className="hidden sm:inline">Teilen</span>
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleBooking(hotel)}
                          className="gap-1"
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