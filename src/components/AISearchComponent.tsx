import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { 
  Sparkle, 
  MagnifyingGlass, 
  MapPin, 
  CalendarBlank, 
  Users as UsersIcon,
  SlidersHorizontal,
  X
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface SearchFilters {
  location: string
  checkin: string
  checkout: string
  guests: number
  gymScore: number
  priceRange: [number, number]
  equipment: string[]
  amenities: string[]
}

interface BookingSearchProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  onSearch: (query: string, filters?: SearchFilters) => void
  isSearching: boolean
  className?: string
}

export function BookingSearchComponent({ 
  searchQuery, 
  setSearchQuery, 
  onSearch, 
  isSearching,
  className = "" 
}: BookingSearchProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({
    location: '',
    checkin: '',
    checkout: '',
    guests: 2,
    gymScore: 3.0,
    priceRange: [50, 500],
    equipment: [],
    amenities: []
  })

  const [searchSuggestions] = useState([
    'Luxushotel in Berlin mit CrossFit-Equipment und Pool',
    'Business Hotel München mit 24/7 Gym-Zugang',
    'Boutique Hotel Hamburg mit Yoga Studio und Spa',
    'Fitness Resort mit Personal Training in Wien',
    'Hotel mit Olympic Lifting Platform in Köln',
    'Wellness Hotel mit Thermal Baths und Gym'
  ])

  const equipmentTags = [
    'CrossFit Box', 'Free Weights', 'Cardio Zone', 'Yoga Studio', 
    'Olympic Platform', 'TRX', 'Boxing', 'Pilates', 'Functional Training',
    'Technogym', 'Life Fitness', 'Matrix', 'Kettlebells', 'Assault Bikes'
  ]

  const amenityTags = [
    'Pool', 'Sauna', 'Spa', 'Personal Trainer', '24/7 Access', 
    'Classes', 'Nutrition Coaching', 'Recovery Suite', 'Medical Spa',
    'Thermal Baths', 'Rooftop Deck', 'Physiotherapy', 'Steam Room'
  ]

  const handleQuickSearch = (suggestion: string) => {
    setSearchQuery(suggestion)
    setTimeout(() => onSearch(suggestion), 100)
  }

  const addEquipmentFilter = (equipment: string) => {
    if (!filters.equipment.includes(equipment)) {
      setFilters(prev => ({
        ...prev,
        equipment: [...prev.equipment, equipment]
      }))
    }
  }

  const removeEquipmentFilter = (equipment: string) => {
    setFilters(prev => ({
      ...prev,
      equipment: prev.equipment.filter(e => e !== equipment)
    }))
  }

  const addAmenityFilter = (amenity: string) => {
    if (!filters.amenities.includes(amenity)) {
      setFilters(prev => ({
        ...prev,
        amenities: [...prev.amenities, amenity]
      }))
    }
  }

  const removeAmenityFilter = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }))
  }

  const handleAdvancedSearch = () => {
    onSearch(searchQuery, filters)
  }

  const clearAllFilters = () => {
    setFilters({
      location: '',
      checkin: '',
      checkout: '',
      guests: 2,
      gymScore: 3.0,
      priceRange: [50, 500],
      equipment: [],
      amenities: []
    })
    toast.success('Filter zurückgesetzt')
  }

  return (
    <Card className={`w-full max-w-4xl mx-auto ${className}`}>
      <CardContent className="p-8">
        <div className="space-y-6">
          {/* Live Search Input */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkle size={20} className="text-primary" />
              <h3 className="text-lg font-semibold">Live Booking.com Suche</h3>
            </div>
            
            <div className="flex gap-3">
              <Input
                placeholder="z.B. 'Luxushotel in Berlin mit CrossFit-Equipment und Pool'"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 h-12 text-base"
                onKeyDown={(e) => e.key === 'Enter' && onSearch(searchQuery)}
              />
              <Button 
                onClick={() => onSearch(searchQuery)}
                disabled={isSearching || !searchQuery.trim()}
                className="h-12 px-6"
              >
                {isSearching ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                    Scraping...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <MagnifyingGlass size={16} />
                    Live Suche
                  </div>
                )}
              </Button>
            </div>

            {/* Search Suggestions */}
            {!searchQuery && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">💡 Beliebte KI-Suchanfragen:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {searchSuggestions.map((suggestion, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      className="text-xs h-auto py-2 px-3 text-left justify-start whitespace-normal"
                      onClick={() => handleQuickSearch(suggestion)}
                    >
                      <Sparkle size={12} className="mr-2 flex-shrink-0 text-primary" />
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Toggle Advanced Search */}
          <div className="flex items-center justify-center">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-muted-foreground gap-2"
            >
              <SlidersHorizontal size={16} />
              {showAdvanced ? 'Erweiterte Suche ausblenden' : 'Erweiterte Filter & Suche'}
            </Button>
          </div>

          {/* Advanced Search Filters */}
          {showAdvanced && (
            <>
              <Separator />
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Erweiterte Filter</h4>
                  <Button variant="ghost" size="sm" onClick={clearAllFilters} className="gap-1 text-xs">
                    <X size={14} />
                    Alle Filter löschen
                  </Button>
                </div>

                {/* Basic Travel Info */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <MapPin size={14} />
                      Destination
                    </label>
                    <Input
                      placeholder="Berlin, München..."
                      value={filters.location}
                      onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <CalendarBlank size={14} />
                      Check-in
                    </label>
                    <Input
                      type="date"
                      value={filters.checkin}
                      onChange={(e) => setFilters(prev => ({ ...prev, checkin: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <CalendarBlank size={14} />
                      Check-out
                    </label>
                    <Input
                      type="date"
                      value={filters.checkout}
                      onChange={(e) => setFilters(prev => ({ ...prev, checkout: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <UsersIcon size={14} />
                      Gäste
                    </label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={filters.guests}
                      onChange={(e) => setFilters(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
                    >
                      <option value={1}>1 Person</option>
                      <option value={2}>2 Personen</option>
                      <option value={3}>3 Personen</option>
                      <option value={4}>4+ Personen</option>
                    </select>
                  </div>
                </div>

                {/* Gym Requirements */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-sm font-medium">Mindest Gym Score</label>
                      <div className="space-y-2">
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="0.1"
                          value={filters.gymScore}
                          onChange={(e) => setFilters(prev => ({ ...prev, gymScore: parseFloat(e.target.value) }))}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>1.0</span>
                          <span className="font-medium">{filters.gymScore.toFixed(1)} ⭐</span>
                          <span>5.0</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-medium">Preisbereich pro Nacht</label>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Min"
                            value={filters.priceRange[0]}
                            onChange={(e) => setFilters(prev => ({ 
                              ...prev, 
                              priceRange: [parseInt(e.target.value) || 0, prev.priceRange[1]] 
                            }))}
                            className="w-20"
                          />
                          <span className="flex items-center text-muted-foreground">bis</span>
                          <Input
                            type="number"
                            placeholder="Max"
                            value={filters.priceRange[1]}
                            onChange={(e) => setFilters(prev => ({ 
                              ...prev, 
                              priceRange: [prev.priceRange[0], parseInt(e.target.value) || 500] 
                            }))}
                            className="w-20"
                          />
                          <span className="flex items-center text-muted-foreground">€</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Equipment Filters */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Gewünschtes Equipment</label>
                  <div className="space-y-3">
                    {filters.equipment.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {filters.equipment.map((equipment) => (
                          <Badge key={equipment} variant="default" className="gap-1">
                            {equipment}
                            <button 
                              onClick={() => removeEquipmentFilter(equipment)}
                              className="text-xs hover:text-destructive"
                            >
                              ×
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {equipmentTags
                        .filter(tag => !filters.equipment.includes(tag))
                        .slice(0, 12)
                        .map((tag) => (
                          <Button
                            key={tag}
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => addEquipmentFilter(tag)}
                          >
                            + {tag}
                          </Button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Amenities Filters */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Gewünschte Amenities</label>
                  <div className="space-y-3">
                    {filters.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {filters.amenities.map((amenity) => (
                          <Badge key={amenity} variant="secondary" className="gap-1">
                            {amenity}
                            <button 
                              onClick={() => removeAmenityFilter(amenity)}
                              className="text-xs hover:text-destructive"
                            >
                              ×
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {amenityTags
                        .filter(tag => !filters.amenities.includes(tag))
                        .slice(0, 10)
                        .map((tag) => (
                          <Button
                            key={tag}
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => addAmenityFilter(tag)}
                          >
                            + {tag}
                          </Button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Advanced Search Button */}
                <div className="flex gap-3 pt-4">
                  <Button 
                    onClick={handleAdvancedSearch}
                    disabled={isSearching}
                    className="flex-1 gap-2"
                  >
                    <MagnifyingGlass size={16} />
                    Mit Filtern suchen
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => onSearch(searchQuery)}
                    disabled={isSearching || !searchQuery.trim()}
                    className="gap-2"
                  >
                    <Sparkle size={16} />
                    Nur KI-Suche
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}