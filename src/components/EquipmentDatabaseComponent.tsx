import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MagnifyingGlass, Barbell, Heart, Bicycle, Target, Plus, Star } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Equipment {
  id: string
  name: string
  category: 'cardio' | 'strength' | 'functional' | 'free_weights'
  brand: string
  model: string
  description: string
  exerciseInstructions: string[]
  popularityScore: number
  userRating: number
  reviewCount: number
  imageUrl: string
  foundInHotels: string[]
}

interface EquipmentDatabaseProps {
  onEquipmentSelect?: (equipment: Equipment) => void
}

export function EquipmentDatabaseComponent({ onEquipmentSelect }: EquipmentDatabaseProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null)
  const [userRatings, setUserRatings] = useKV<Record<string, number>>('equipment-ratings', {})
  
  // Comprehensive equipment database
  const equipmentDatabase: Equipment[] = [
    // Cardio Equipment
    {
      id: 'technogym-run-now',
      name: 'Technogym Run Now',
      category: 'cardio',
      brand: 'Technogym',
      model: 'Run Now',
      description: 'Premium Laufband mit interaktivem Display und personalisierten Workouts',
      exerciseInstructions: [
        'Aufwärmen: 5 Min bei 6-8 km/h',
        'Intervalltraining: 1 Min schnell, 2 Min moderat (wiederholen)',
        'Cool-down: 5 Min bei reduzierter Geschwindigkeit',
        'Herzfrequenz im Zielbereich halten'
      ],
      popularityScore: 95,
      userRating: 4.8,
      reviewCount: 324,
      imageUrl: '/images/equipment/technogym-run-now.jpg',
      foundInHotels: ['Luxury Hotel Berlin', 'Premium Spa Resort', 'Business Hotel München']
    },
    {
      id: 'life-fitness-crosstrainer',
      name: 'Life Fitness Elevation Series',
      category: 'cardio',
      brand: 'Life Fitness',
      model: 'Elevation Series',
      description: 'Elliptical Crosstrainer mit natürlicher Bewegung und Entertainment-System',
      exerciseInstructions: [
        'Einstellung: Natürliche Schrittlänge wählen',
        'Ganzkörper-Workout: Arme und Beine gleichmäßig nutzen',
        'Widerstand variieren: Alle 2-3 Minuten anpassen',
        'Rückwärts trainieren für andere Muskelgruppen'
      ],
      popularityScore: 88,
      userRating: 4.6,
      reviewCount: 256,
      imageUrl: '/images/equipment/life-fitness-crosstrainer.jpg',
      foundInHotels: ['Fitness Hotel Hamburg', 'Spa Resort Austria', 'City Hotel Frankfurt']
    },
    
    // Strength Equipment
    {
      id: 'hammer-strength-rack',
      name: 'Hammer Strength Power Rack',
      category: 'strength',
      brand: 'Hammer Strength',
      model: 'HD Elite Power Rack',
      description: 'Professioneller Power Rack für sicheres Krafttraining mit schweren Gewichten',
      exerciseInstructions: [
        'Kniebeugen: Langhantel auf Schulterhöhe positionieren',
        'Bankdrücken: Sicherheitsstangen korrekt einstellen',
        'Kreuzheben: Startposition am Boden',
        'Klimmzüge: Verschiedene Griffvarianten nutzen'
      ],
      popularityScore: 92,
      userRating: 4.9,
      reviewCount: 189,
      imageUrl: '/images/equipment/hammer-strength-rack.jpg',
      foundInHotels: ['Strength Hotel Berlin', 'Power Gym Resort', 'Athletic Club Munich']
    },
    {
      id: 'nautilus-lat-pulldown',
      name: 'Nautilus Lat Pulldown',
      category: 'strength',
      brand: 'Nautilus',
      model: 'One Series',
      description: 'Latzugmaschine mit ergonomischem Design und variabler Widerstandskurve',
      exerciseInstructions: [
        'Sitzposition: Oberschenkel unter Polster fixieren',
        'Griffbreite: Etwas breiter als Schulterbreite',
        'Bewegung: Kontrolliert zur Brust ziehen',
        'Fokus: Latissimus und Rhomboideus trainieren'
      ],
      popularityScore: 85,
      userRating: 4.5,
      reviewCount: 167,
      imageUrl: '/images/equipment/nautilus-lat-pulldown.jpg',
      foundInHotels: ['Wellness Hotel Vienna', 'Boutique Gym Berlin', 'Resort Spa Salzburg']
    },
    
    // Functional Equipment
    {
      id: 'trx-suspension-trainer',
      name: 'TRX Suspension Trainer',
      category: 'functional',
      brand: 'TRX',
      model: 'PRO4',
      description: 'Vielseitiger Suspension Trainer für Ganzkörper-Functional-Training',
      exerciseInstructions: [
        'TRX Rows: Körperspannung halten, Schulterblätter zusammenziehen',
        'TRX Squats: Gleichgewicht durch Griffe unterstützen',
        'TRX Push-ups: Instabilität für erhöhte Aktivierung',
        'TRX Pikes: Core-Training mit Fußschlaufen'
      ],
      popularityScore: 78,
      userRating: 4.4,
      reviewCount: 203,
      imageUrl: '/images/equipment/trx-suspension.jpg',
      foundInHotels: ['Functional Gym Resort', 'Boutique Hotel Zürich', 'Athletic Center Berlin']
    },
    {
      id: 'kettlebell-set',
      name: 'Kettlebell Set Professional',
      category: 'functional',
      brand: 'Kettlebell Kings',
      model: 'Professional Series',
      description: 'Hochwertige Kettlebells für explosives Kraft- und Ausdauertraining',
      exerciseInstructions: [
        'Kettlebell Swings: Hüftbetonte Bewegung, Core anspannen',
        'Turkish Get-ups: Langsame, kontrollierte Ganzkörperbewegung',
        'Goblet Squats: Kettlebell vor der Brust halten',
        'Kettlebell Snatches: Explosive Bewegung über Kopf'
      ],
      popularityScore: 82,
      userRating: 4.7,
      reviewCount: 145,
      imageUrl: '/images/equipment/kettlebell-set.jpg',
      foundInHotels: ['CrossFit Hotel Berlin', 'Functional Resort Alps', 'Urban Gym Munich']
    },
    
    // Free Weights
    {
      id: 'dumbell-set-premium',
      name: 'Premium Dumbbell Set',
      category: 'free_weights',
      brand: 'Rogue Fitness',
      model: 'Rubber Hex Dumbbells',
      description: 'Professionelle Kurzhanteln mit Gummiüberzug für leises Training',
      exerciseInstructions: [
        'Bizeps Curls: Ellbogen fixiert, kontrollierte Bewegung',
        'Shoulder Press: Core stabil, Gewichte über Kopf',
        'Chest Flyes: Leichter Bogen in Armen, Brust öffnen',
        'Walking Lunges: Gewichte seitlich, Balance halten'
      ],
      popularityScore: 90,
      userRating: 4.8,
      reviewCount: 278,
      imageUrl: '/images/equipment/dumbbell-set.jpg',
      foundInHotels: ['Premium Gym Hotel', 'Luxury Fitness Resort', 'Elite Training Center']
    }
  ]

  const categories = [
    { id: 'all', name: 'Alle', icon: Target },
    { id: 'cardio', name: 'Cardio', icon: Heart },
    { id: 'strength', name: 'Kraft', icon: Barbell },
    { id: 'functional', name: 'Functional', icon: Target },
    { id: 'free_weights', name: 'Freie Gewichte', icon: Barbell }
  ]

  // Filter equipment based on search and category
  const filteredEquipment = equipmentDatabase.filter(equipment => {
    const matchesSearch = equipment.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         equipment.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         equipment.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || equipment.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleEquipmentRate = (equipmentId: string, rating: number) => {
    setUserRatings(prev => ({ ...prev, [equipmentId]: rating }))
    toast.success(`🌟 ${rating}-Sterne Bewertung gespeichert!`)
  }

  const handleEquipmentSelect = (equipment: Equipment) => {
    setSelectedEquipment(equipment)
    if (onEquipmentSelect) {
      onEquipmentSelect(equipment)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Barbell size={28} className="text-primary" />
          <h2 className="text-3xl font-bold">Equipment Datenbank</h2>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Entdecke professionelle Gym-Ausstattung, lerne Übungsanleitungen und finde Hotels mit deinem Lieblingsequipment
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative max-w-md mx-auto">
          <MagnifyingGlass size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Equipment, Marke oder Kategorie suchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            {categories.map(category => {
              const Icon = category.icon
              return (
                <TabsTrigger key={category.id} value={category.id} className="gap-2">
                  <Icon size={16} />
                  <span className="hidden sm:inline">{category.name}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEquipment.map(equipment => (
          <Card key={equipment.id} className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group">
            <div className="relative aspect-video bg-muted">
              <img 
                src={equipment.imageUrl} 
                alt={equipment.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute top-3 left-3">
                <Badge variant="secondary" className="bg-background/90 backdrop-blur">
                  {equipment.brand}
                </Badge>
              </div>
              <div className="absolute top-3 right-3">
                <Badge variant="secondary" className="bg-background/90 backdrop-blur">
                  <Star size={12} className="mr-1 fill-primary text-primary" />
                  {equipment.userRating}
                </Badge>
              </div>
            </div>
            
            <CardHeader className="pb-3">
              <div className="space-y-2">
                <CardTitle className="text-lg leading-tight">{equipment.name}</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {equipment.category === 'free_weights' ? 'Freie Gewichte' : 
                     equipment.category === 'strength' ? 'Kraft' :
                     equipment.category === 'cardio' ? 'Cardio' : 'Functional'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {equipment.reviewCount} Bewertungen
                  </span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {equipment.description}
              </p>
              
              {/* Popularity Indicator */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Beliebtheit</span>
                  <span className="font-medium">{equipment.popularityScore}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${equipment.popularityScore}%` }}
                  />
                </div>
              </div>
              
              {/* Found in Hotels */}
              <div className="space-y-2">
                <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Verfügbar in
                </h5>
                <div className="text-xs text-muted-foreground">
                  {equipment.foundInHotels.slice(0, 2).join(', ')}
                  {equipment.foundInHotels.length > 2 && ` +${equipment.foundInHotels.length - 2} mehr`}
                </div>
              </div>
              
              <div className="flex gap-2 pt-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleEquipmentSelect(equipment)}
                    >
                      Details
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Barbell size={20} className="text-primary" />
                        {equipment.name}
                      </DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-6">
                      {/* Equipment Image */}
                      <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                        <img 
                          src={equipment.imageUrl} 
                          alt={equipment.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      {/* Equipment Details */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium mb-2">Spezifikationen</h4>
                          <div className="space-y-1 text-sm">
                            <div><span className="text-muted-foreground">Marke:</span> {equipment.brand}</div>
                            <div><span className="text-muted-foreground">Modell:</span> {equipment.model}</div>
                            <div><span className="text-muted-foreground">Kategorie:</span> {equipment.category}</div>
                            <div><span className="text-muted-foreground">Bewertung:</span> {equipment.userRating}/5 ({equipment.reviewCount})</div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Verfügbarkeit</h4>
                          <div className="space-y-1 text-sm">
                            {equipment.foundInHotels.slice(0, 3).map(hotel => (
                              <div key={hotel} className="text-muted-foreground">• {hotel}</div>
                            ))}
                            {equipment.foundInHotels.length > 3 && (
                              <div className="text-muted-foreground">• +{equipment.foundInHotels.length - 3} weitere Hotels</div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Description */}
                      <div>
                        <h4 className="font-medium mb-2">Beschreibung</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {equipment.description}
                        </p>
                      </div>
                      
                      {/* Exercise Instructions */}
                      <div>
                        <h4 className="font-medium mb-3">Übungsanleitungen</h4>
                        <div className="grid gap-3">
                          {equipment.exerciseInstructions.map((instruction, index) => (
                            <div key={index} className="flex gap-3 p-3 bg-muted/30 rounded-lg">
                              <div className="w-6 h-6 bg-primary/10 text-primary rounded-full text-sm flex items-center justify-center font-medium flex-shrink-0">
                                {index + 1}
                              </div>
                              <p className="text-sm leading-relaxed">{instruction}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* User Rating */}
                      <div>
                        <h4 className="font-medium mb-3">Deine Bewertung</h4>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map(rating => (
                            <Button
                              key={rating}
                              variant={(userRatings || {})[equipment.id] === rating ? "default" : "outline"}
                              size="sm"
                              onClick={() => handleEquipmentRate(equipment.id, rating)}
                              className="gap-1"
                            >
                              <Star size={14} className={(userRatings || {})[equipment.id] === rating ? "fill-current" : ""} />
                              {rating}
                            </Button>
                          ))}
                        </div>
                        {(userRatings || {})[equipment.id] && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Du hast {(userRatings || {})[equipment.id]} Sterne vergeben
                          </p>
                        )}
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
                
                <Button 
                  size="sm" 
                  className="flex-1 gap-1"
                  onClick={() => {
                    toast.success('🎯 +10 Punkte für Equipment-Entdeckung!')
                    // Find hotels with this equipment
                    const hotelsWithEquipment = equipment.foundInHotels.length
                    setTimeout(() => {
                      toast.info(`📍 ${hotelsWithEquipment} Hotels mit diesem Equipment gefunden`)
                    }, 1000)
                  }}
                >
                  <Plus size={14} />
                  Merken
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredEquipment.length === 0 && (
        <div className="text-center py-12">
          <Barbell size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Kein Equipment gefunden</h3>
          <p className="text-muted-foreground mb-6">
            Versuche andere Suchbegriffe oder wähle eine andere Kategorie
          </p>
          <Button variant="outline" onClick={() => {
            setSearchQuery('')
            setSelectedCategory('all')
          }}>
            Filter zurücksetzen
          </Button>
        </div>
      )}
    </div>
  )
}