import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { 
  Plus, 
  PencilSimple as Edit, 
  Trash, 
  Gear as Settings, 
  ChartBar as BarChart3, 
  Users, 
  MapPin,
  Star,
  CurrencyDollar as DollarSign,
  TrendUp as TrendingUp,
  ArrowLeft
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { CountryRotationInfo } from '@/components/CountryRotationInfo'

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

interface AdminSettings {
  bookingAffiliateId: string
  bookingApiKey: string
  amadeusApiKey: string
  amadeusClientSecret: string
  commissionRate: number
  trackingEnabled: boolean
  gaTrackingId: string
  apiMode: 'live' | 'demo' | 'mixed'
  bookingApiEnabled: boolean
  amadeusApiEnabled: boolean
}

interface AdminStats {
  totalHotels: number
  totalBookings: number
  totalRevenue: number
  conversionRate: number
  topPerformingHotels: Hotel[]
}

export function AdminPanel({ onBack }: { onBack?: () => void }) {
  const [hotels, setHotels] = useKV<Hotel[]>('admin-hotels', [])
  const [settings, setSettings] = useKV<AdminSettings>('admin-settings', {
    bookingAffiliateId: '356980',
    bookingApiKey: '',
    amadeusApiKey: '',
    amadeusClientSecret: '',
    commissionRate: 5.0,
    trackingEnabled: true,
    gaTrackingId: '',
    apiMode: 'demo',
    bookingApiEnabled: false,
    amadeusApiEnabled: false
  })
  const [stats] = useKV<AdminStats>('admin-stats', {
    totalHotels: 6,
    totalBookings: 47,
    totalRevenue: 2350.80,
    conversionRate: 3.2,
    topPerformingHotels: []
  })

  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null)
  const [showAddHotel, setShowAddHotel] = useState(false)
  const [newHotel, setNewHotel] = useState<Partial<Hotel>>({
    name: '',
    location: '',
    gymScore: 4.0,
    starRating: 4,
    description: '',
    priceRange: '',
    imageUrl: '',
    equipment: [],
    amenities: [],
    affiliateUrl: ''
  })

  const handleAddHotel = () => {
    if (!newHotel.name || !newHotel.location) {
      toast.error('Name und Location sind erforderlich')
      return
    }

    const hotel: Hotel = {
      id: Date.now().toString(),
      name: newHotel.name!,
      location: newHotel.location!,
      gymScore: newHotel.gymScore || 4.0,
      starRating: newHotel.starRating || 4,
      description: newHotel.description || '',
      priceRange: newHotel.priceRange || '',
      imageUrl: newHotel.imageUrl || 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=300&fit=crop',
      equipment: newHotel.equipment || [],
      amenities: newHotel.amenities || [],
      affiliateUrl: newHotel.affiliateUrl || ''
    }

    setHotels((prev) => [...(prev || []), hotel])
    setNewHotel({
      name: '',
      location: '',
      gymScore: 4.0,
      starRating: 4,
      description: '',
      priceRange: '',
      imageUrl: '',
      equipment: [],
      amenities: [],
      affiliateUrl: ''
    })
    setShowAddHotel(false)
    toast.success('Hotel erfolgreich hinzugefügt!')
  }

  const handleDeleteHotel = (hotelId: string) => {
    setHotels((prev) => (prev || []).filter(h => h.id !== hotelId))
    toast.success('Hotel gelöscht')
  }

  const handleUpdateSettings = () => {
    toast.success('Einstellungen gespeichert!')
  }

  const addEquipmentTag = (equipment: string) => {
    if (equipment && newHotel.equipment && !newHotel.equipment.includes(equipment)) {
      setNewHotel(prev => ({
        ...prev,
        equipment: [...(prev.equipment || []), equipment]
      }))
    }
  }

  const removeEquipmentTag = (equipment: string) => {
    setNewHotel(prev => ({
      ...prev,
      equipment: (prev.equipment || []).filter(e => e !== equipment)
    }))
  }

  const addAmenityTag = (amenity: string) => {
    if (amenity && newHotel.amenities && !newHotel.amenities.includes(amenity)) {
      setNewHotel(prev => ({
        ...prev,
        amenities: [...(prev.amenities || []), amenity]
      }))
    }
  }

  const removeAmenityTag = (amenity: string) => {
    setNewHotel(prev => ({
      ...prev,
      amenities: (prev.amenities || []).filter(a => a !== amenity)
    }))
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
                  <ArrowLeft size={16} />
                  Zurück
                </Button>
              )}
              <div>
                <h1 className="text-3xl font-bold">GymResorts Admin</h1>
                <p className="text-muted-foreground">Hotel & Content Management</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Dialog open={showAddHotel} onOpenChange={setShowAddHotel}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus size={16} />
                    Hotel hinzufügen
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Neues Hotel hinzufügen</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Hotel Name *</Label>
                        <Input
                          value={newHotel.name}
                          onChange={(e) => setNewHotel(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="The Ritz-Carlton Berlin"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Location *</Label>
                        <Input
                          value={newHotel.location}
                          onChange={(e) => setNewHotel(prev => ({ ...prev, location: e.target.value }))}
                          placeholder="Berlin, Deutschland"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Gym Score (1-5)</Label>
                        <Input
                          type="number"
                          min="1"
                          max="5"
                          step="0.1"
                          value={newHotel.gymScore}
                          onChange={(e) => setNewHotel(prev => ({ ...prev, gymScore: parseFloat(e.target.value) || 4.0 }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Hotel Stars</Label>
                        <Input
                          type="number"
                          min="1"
                          max="5"
                          value={newHotel.starRating}
                          onChange={(e) => setNewHotel(prev => ({ ...prev, starRating: parseInt(e.target.value) || 4 }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Preis Range</Label>
                        <Input
                          value={newHotel.priceRange}
                          onChange={(e) => setNewHotel(prev => ({ ...prev, priceRange: e.target.value }))}
                          placeholder="€180-350/Nacht"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Beschreibung</Label>
                      <Textarea
                        value={newHotel.description}
                        onChange={(e) => setNewHotel(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Luxury hotel mit state-of-the-art Fitness Center..."
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Equipment</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {(newHotel.equipment || []).map((equipment) => (
                          <Badge key={equipment} variant="secondary" className="gap-1">
                            {equipment}
                            <button onClick={() => removeEquipmentTag(equipment)} className="text-xs">×</button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Equipment hinzufügen"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              addEquipmentTag(e.currentTarget.value)
                              e.currentTarget.value = ''
                            }
                          }}
                        />
                      </div>
                      <div className="flex flex-wrap gap-1 text-xs">
                        {['Technogym', 'Free Weights', 'Cardio Zone', 'CrossFit Box', 'Yoga Studio', 'Boxing'].map((tag) => (
                          <Button
                            key={tag}
                            variant="outline"
                            size="sm"
                            className="h-6 text-xs"
                            onClick={() => addEquipmentTag(tag)}
                          >
                            + {tag}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Amenities</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {(newHotel.amenities || []).map((amenity) => (
                          <Badge key={amenity} variant="outline" className="gap-1">
                            {amenity}
                            <button onClick={() => removeAmenityTag(amenity)} className="text-xs">×</button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1 text-xs">
                        {['Pool', 'Sauna', 'Personal Trainer', '24/7 Access', 'Spa', 'Classes'].map((tag) => (
                          <Button
                            key={tag}
                            variant="outline"
                            size="sm"
                            className="h-6 text-xs"
                            onClick={() => addAmenityTag(tag)}
                          >
                            + {tag}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Affiliate URL</Label>
                      <Input
                        value={newHotel.affiliateUrl}
                        onChange={(e) => setNewHotel(prev => ({ ...prev, affiliateUrl: e.target.value }))}
                        placeholder="https://www.booking.com/hotel/..."
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button onClick={handleAddHotel} className="flex-1">
                        Hotel hinzufügen
                      </Button>
                      <Button variant="outline" onClick={() => setShowAddHotel(false)}>
                        Abbrechen
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard" className="gap-2">
              <BarChart3 size={16} />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="hotels" className="gap-2">
              <MapPin size={16} />
              Hotels ({(hotels || []).length})
            </TabsTrigger>
            <TabsTrigger value="api" className="gap-2">
              <Settings size={16} />
              API Config
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings size={16} />
              Einstellungen
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp size={16} />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Hotels</CardTitle>
                  <MapPin size={16} className="text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalHotels || 0}</div>
                  <p className="text-xs text-muted-foreground">Hotels in Datenbank</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Buchungen</CardTitle>
                  <Users size={16} className="text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalBookings || 0}</div>
                  <p className="text-xs text-muted-foreground">Diesen Monat</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <DollarSign size={16} className="text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">€{stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
                  <p className="text-xs text-muted-foreground">Affiliate Kommission</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion</CardTitle>
                  <TrendingUp size={16} className="text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.conversionRate || 0}%</div>
                  <p className="text-xs text-muted-foreground">Views zu Buchungen</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Hotels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(hotels || []).slice(0, 5).map((hotel, index) => (
                      <div key={hotel.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-semibold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{hotel.name}</p>
                            <p className="text-sm text-muted-foreground">{hotel.location}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="text-right">
                            <p className="font-medium">{hotel.gymScore}</p>
                            <p className="text-muted-foreground">Gym Score</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">€{(Math.random() * 500 + 100).toFixed(0)}</p>
                            <p className="text-muted-foreground">Revenue</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <CountryRotationInfo />
            </div>
          </TabsContent>

          <TabsContent value="hotels" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(hotels || []).map((hotel) => (
                <Card key={hotel.id} className="overflow-hidden">
                  <div className="aspect-video relative">
                    <img 
                      src={hotel.imageUrl} 
                      alt={hotel.name}
                      className="w-full h-full object-cover filter grayscale"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <Button size="sm" variant="secondary" className="gap-1">
                        <Edit size={14} />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleDeleteHotel(hotel.id)}
                        className="gap-1"
                      >
                        <Trash size={14} />
                      </Button>
                    </div>
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary" className="bg-background/90 backdrop-blur">
                        <Star size={12} className="mr-1 fill-primary text-primary" />
                        {hotel.gymScore}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{hotel.name}</CardTitle>
                    <p className="text-sm text-muted-foreground flex items-center">
                      <MapPin size={14} className="mr-1" />
                      {hotel.location}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{hotel.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {hotel.equipment.slice(0, 2).map((equipment) => (
                        <Badge key={equipment} variant="outline" className="text-xs">
                          {equipment}
                        </Badge>
                      ))}
                      {hotel.equipment.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{hotel.equipment.length - 2}
                        </Badge>
                      )}
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-sm font-medium text-primary">{hotel.priceRange}</span>
                      <span className="text-xs text-muted-foreground">{hotel.starRating}★ Hotel</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="api" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hotel API Integration</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Konfiguriere Live-Daten von Hotel-Buchungsplattformen
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${settings?.bookingApiEnabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                          <span className="font-medium">Booking.com</span>
                        </div>
                        <Badge variant={settings?.bookingApiEnabled ? 'default' : 'secondary'}>
                          {settings?.bookingApiEnabled ? 'Aktiv' : 'Inaktiv'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${settings?.amadeusApiEnabled ? 'bg-green-500' : 'bg-gray-400'}`} />
                          <span className="font-medium">Amadeus</span>
                        </div>
                        <Badge variant={settings?.amadeusApiEnabled ? 'default' : 'secondary'}>
                          {settings?.amadeusApiEnabled ? 'Aktiv' : 'Inaktiv'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-blue-500" />
                          <span className="font-medium">Demo Modus</span>
                        </div>
                        <Badge variant="outline" className="text-blue-600">
                          Verfügbar
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Separator />

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Booking.com API</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Affiliate ID</Label>
                        <Input
                          value={settings?.bookingAffiliateId || ''}
                          onChange={(e) => setSettings(prev => ({ ...prev!, bookingAffiliateId: e.target.value }))}
                          placeholder="z.B. 356980"
                        />
                        <p className="text-xs text-muted-foreground">
                          Deine Booking.com Partner-ID
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>API Key</Label>
                        <Input
                          type="password"
                          value={settings?.bookingApiKey || ''}
                          onChange={(e) => setSettings(prev => ({ ...prev!, bookingApiKey: e.target.value }))}
                          placeholder="Geheimer API Schlüssel"
                        />
                        <p className="text-xs text-muted-foreground">
                          API-Schlüssel aus dem Partner-Portal
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="text-sm">
                        <p className="font-medium text-amber-800">API-Zugang erforderlich</p>
                        <p className="text-amber-700">
                          Registriere dich bei Booking.com als Affiliate-Partner
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev!, bookingApiEnabled: !prev?.bookingApiEnabled }))}
                      >
                        {settings?.bookingApiEnabled ? 'Deaktivieren' : 'Aktivieren'}
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Amadeus API</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>API Key</Label>
                        <Input
                          type="password"
                          value={settings?.amadeusApiKey || ''}
                          onChange={(e) => setSettings(prev => ({ ...prev!, amadeusApiKey: e.target.value }))}
                          placeholder="Amadeus API Key"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Client Secret</Label>
                        <Input
                          type="password"
                          value={settings?.amadeusClientSecret || ''}
                          onChange={(e) => setSettings(prev => ({ ...prev!, amadeusClientSecret: e.target.value }))}
                          placeholder="Amadeus Client Secret"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-sm">
                        <p className="font-medium text-blue-800">Amadeus für Entwickler</p>
                        <p className="text-blue-700">
                          Kostenloses Developer-Konto verfügbar
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev!, amadeusApiEnabled: !prev?.amadeusApiEnabled }))}
                      >
                        {settings?.amadeusApiEnabled ? 'Deaktivieren' : 'Aktivieren'}
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Allgemeine Einstellungen</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>API Modus</Label>
                          <p className="text-sm text-muted-foreground">
                            Aktuell: {settings?.apiMode === 'live' ? 'Live-Daten' : settings?.apiMode === 'demo' ? 'Demo-Modus' : 'Gemischt'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant={settings?.apiMode === 'demo' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSettings(prev => ({ ...prev!, apiMode: 'demo' }))}
                          >
                            Demo
                          </Button>
                          <Button
                            variant={settings?.apiMode === 'live' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSettings(prev => ({ ...prev!, apiMode: 'live' }))}
                          >
                            Live
                          </Button>
                          <Button
                            variant={settings?.apiMode === 'mixed' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSettings(prev => ({ ...prev!, apiMode: 'mixed' }))}
                          >
                            Gemischt
                          </Button>
                        </div>
                      </div>

                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="text-sm">
                          <p className="font-medium text-green-800">Aktuelle Konfiguration</p>
                          <ul className="text-green-700 mt-2 space-y-1">
                            <li>• Booking.com API: {settings?.bookingApiEnabled ? 'Aktiviert' : 'Deaktiviert'}</li>
                            <li>• Amadeus API: {settings?.amadeusApiEnabled ? 'Aktiviert' : 'Deaktiviert'}</li>
                            <li>• Fallback auf Demo-Daten: Immer verfügbar</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Affiliate Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Booking.com Affiliate ID</Label>
                    <Input
                      value={settings?.bookingAffiliateId || ''}
                      onChange={(e) => setSettings(prev => ({ ...prev!, bookingAffiliateId: e.target.value }))}
                      placeholder="356980"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Commission Rate (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={settings?.commissionRate || 0}
                      onChange={(e) => setSettings(prev => ({ ...prev!, commissionRate: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Tracking & Analytics</h4>
                  <div className="space-y-2">
                    <Label>Google Analytics ID</Label>
                    <Input
                      value={settings?.gaTrackingId || ''}
                      onChange={(e) => setSettings(prev => ({ ...prev!, gaTrackingId: e.target.value }))}
                      placeholder="GA-XXXXXXXXX-X"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="tracking"
                      checked={settings?.trackingEnabled || false}
                      onChange={(e) => setSettings(prev => ({ ...prev!, trackingEnabled: e.target.checked }))}
                      className="rounded border-input"
                    />
                    <Label htmlFor="tracking">Conversion Tracking aktivieren</Label>
                  </div>
                </div>

                <Button onClick={handleUpdateSettings} className="w-full">
                  Einstellungen speichern
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Übersicht</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">94.2%</p>
                      <p className="text-sm text-muted-foreground">Positive Reviews</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">4.7</p>
                      <p className="text-sm text-muted-foreground">Avg. Gym Score</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Berlin Hotels</span>
                      <span>45%</span>
                    </div>
                    <div className="w-full bg-muted h-2 rounded">
                      <div className="w-[45%] bg-primary h-2 rounded"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>München Hotels</span>
                      <span>30%</span>
                    </div>
                    <div className="w-full bg-muted h-2 rounded">
                      <div className="w-[30%] bg-primary h-2 rounded"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Hamburg Hotels</span>
                      <span>25%</span>
                    </div>
                    <div className="w-full bg-muted h-2 rounded">
                      <div className="w-[25%] bg-primary h-2 rounded"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}