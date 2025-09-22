import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  CameraRotate,
  Target,
  CheckCircle,
  XCircle,
  Sparkle,
  Trophy,
  Star,
  PlayCircle,
  PauseCircle,
  ArrowClockwise as RotateClockwise,
  Camera,
  Download,
  Share,
  SpeakerHigh as Volume,
  SpeakerSlash as VolumeSlash,
  ArrowLeft,
  Info,
  Lightbulb,
  Timer
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Equipment {
  id: string
  name: string
  brand: string
  category: 'cardio' | 'strength' | 'functional' | 'free_weights'
  instructions: string[]
  safetyTips: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  muscleGroups: string[]
  detected: boolean
  confidence: number
}

interface ARSession {
  id: string
  hotelId: string
  hotelName: string
  startTime: string
  duration: number
  equipmentScanned: Equipment[]
  points: number
  completed: boolean
}

interface ARExperienceProps {
  hotel: {
    id: string
    name: string
    location: string
    equipment: string[]
  }
  onClose: () => void
}

export function ARExperienceComponent({ hotel, onClose }: ARExperienceProps) {
  const [userPoints, setUserPoints] = useKV<number>('user-points', 0)
  const [arSessions, setArSessions] = useKV<ARSession[]>('ar-sessions', [])
  const [isScanning, setIsScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [detectedEquipment, setDetectedEquipment] = useState<Equipment[]>([])
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null)
  const [sessionStartTime] = useState(new Date().toISOString())
  const [sessionDuration, setSessionDuration] = useState(0)
  const [showInstructions, setShowInstructions] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)

  // Mock equipment database for the hotel
  const gymEquipment: Equipment[] = [
    {
      id: 'treadmill-01',
      name: 'Technogym Treadmill',
      brand: 'Technogym',
      category: 'cardio',
      instructions: [
        'Stelle dich auf die seitlichen Fußstützen',
        'Halte dich an den Handläufen fest',
        'Drücke Start und beginne langsam zu laufen',
        'Erhöhe Geschwindigkeit graduell',
        'Verwende die Notfall-Stopp-Taste bei Bedarf'
      ],
      safetyTips: [
        'Nie rückwärts vom Band absteigen',
        'Immer Notfall-Stopp-Taste benutzen',
        'Keine losen Kleidungsstücke tragen',
        'Bei Schwindel sofort stoppen'
      ],
      difficulty: 'beginner',
      muscleGroups: ['Beine', 'Cardio', 'Ausdauer'],
      detected: false,
      confidence: 0
    },
    {
      id: 'squat-rack-01',
      name: 'Olympic Squat Rack',
      brand: 'Rogue Fitness',
      category: 'strength',
      instructions: [
        'Stelle die Höhe der J-Hooks ein',
        'Positioniere die Sicherheitsstangen',
        'Belade die Hantel gleichmäßig',
        'Führe die Übung kontrolliert aus',
        'Verwende Sicherheitsclips'
      ],
      safetyTips: [
        'Immer mit Sicherheitsstangen arbeiten',
        'Niemals ohne Aufwärmen schwer heben',
        'Bei schweren Gewichten Spotter nutzen',
        'Korrekte Form vor Gewicht'
      ],
      difficulty: 'intermediate',
      muscleGroups: ['Beine', 'Gesäß', 'Core', 'Rücken'],
      detected: false,
      confidence: 0
    },
    {
      id: 'cable-machine-01',
      name: 'Functional Trainer',
      brand: 'Life Fitness',
      category: 'functional',
      instructions: [
        'Wähle das gewünschte Gewicht',
        'Befestige das passende Griffstück',
        'Stelle die Höhe der Kabel ein',
        'Führe die Bewegung kontrolliert aus',
        'Lass das Gewicht langsam zurück'
      ],
      safetyTips: [
        'Prüfe Kabelverbindungen vor Nutzung',
        'Nicht über Kopf ziehen ohne Aufwärmen',
        'Langsam und kontrolliert bewegen',
        'Bei defekten Kabeln nicht verwenden'
      ],
      difficulty: 'intermediate',
      muscleGroups: ['Ganzkörper', 'Core', 'Stabilisation'],
      detected: false,
      confidence: 0
    },
    {
      id: 'kettlebells-01',
      name: 'Kettlebell Set',
      brand: 'Eleiko',
      category: 'free_weights',
      instructions: [
        'Wähle ein angemessenes Gewicht',
        'Greife den Griff fest',
        'Halte das Handgelenk gerade',
        'Führe explosive Bewegungen aus',
        'Achte auf korrekte Landung'
      ],
      safetyTips: [
        'Ausreichend Platz um dich herum',
        'Feste Schuhe mit gutem Halt',
        'Niemals über andere Personen schwingen',
        'Bei Müdigkeit pausieren'
      ],
      difficulty: 'advanced',
      muscleGroups: ['Ganzkörper', 'Explosivkraft', 'Core'],
      detected: false,
      confidence: 0
    }
  ]

  // Session duration timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionDuration(prev => prev + 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const startARScan = async () => {
    if (isScanning) return
    
    setIsScanning(true)
    setScanProgress(0)
    toast.info('🔍 AR Scanner aktiviert - Richte Kamera auf Gym-Geräte')

    // Simulate progressive scanning of gym equipment
    const scanEquipment = async (equipment: Equipment[], index: number = 0) => {
      if (index >= equipment.length) {
        setIsScanning(false)
        setScanProgress(100)
        return
      }

      const currentEquipment = { ...equipment[index] }
      
      // Simulate scanning time and confidence building
      for (let confidence = 0; confidence <= 95; confidence += 5) {
        await new Promise(resolve => setTimeout(resolve, 100))
        setScanProgress((index / equipment.length) * 100 + (confidence / equipment.length))
        
        if (confidence >= 80) {
          currentEquipment.confidence = confidence
          currentEquipment.detected = true
          
          setDetectedEquipment(prev => {
            const updated = [...prev]
            const existingIndex = updated.findIndex(eq => eq.id === currentEquipment.id)
            if (existingIndex >= 0) {
              updated[existingIndex] = currentEquipment
            } else {
              updated.push(currentEquipment)
            }
            return updated
          })

          if (confidence === 85) {
            if (soundEnabled) {
              // Simulate scanning sound
              toast.success(`✅ ${currentEquipment.name} erkannt!`)
            }
            
            // Award points for equipment detection
            setUserPoints(prev => (prev || 0) + 15)
            
            // Small delay before next equipment
            await new Promise(resolve => setTimeout(resolve, 800))
            break
          }
        }
      }

      // Scan next equipment
      await scanEquipment(equipment, index + 1)
    }

    await scanEquipment(gymEquipment)
    
    // Session completion
    setTimeout(() => {
      const totalPoints = detectedEquipment.length * 15 + 25 // Bonus for completing session
      setUserPoints(prev => (prev || 0) + 25)
      
      const session: ARSession = {
        id: Date.now().toString(),
        hotelId: hotel.id,
        hotelName: hotel.name,
        startTime: sessionStartTime,
        duration: sessionDuration,
        equipmentScanned: detectedEquipment,
        points: totalPoints,
        completed: true
      }
      
      setArSessions(prev => [session, ...(prev || [])])
      toast.success(`🎉 AR Session beendet! +25 Bonus Punkte`)
    }, 1000)
  }

  const stopARScan = () => {
    setIsScanning(false)
    toast.info('AR Scanner gestoppt')
  }

  const resetScan = () => {
    setDetectedEquipment([])
    setScanProgress(0)
    setSelectedEquipment(null)
    toast.info('Scan zurückgesetzt')
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'cardio': return 'text-red-500'
      case 'strength': return 'text-blue-500'
      case 'functional': return 'text-green-500'
      case 'free_weights': return 'text-purple-500'
      default: return 'text-gray-500'
    }
  }

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return { variant: 'secondary' as const, color: 'text-green-600' }
      case 'intermediate': return { variant: 'default' as const, color: 'text-yellow-600' }
      case 'advanced': return { variant: 'destructive' as const, color: 'text-red-600' }
      default: return { variant: 'outline' as const, color: 'text-gray-600' }
    }
  }

  return (
    <div className="space-y-6">
      {/* AR Camera View */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center">
            {/* Simulated Camera Feed */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
            
            {/* AR Overlay */}
            <div className="relative z-10 text-center text-white">
              {!isScanning ? (
                <div className="space-y-4">
                  <CameraRotate size={64} className="mx-auto animate-pulse" />
                  <div>
                    <h3 className="text-xl font-semibold">AR Gym Scanner bereit</h3>
                    <p className="text-sm opacity-80">Richte die Kamera auf Gym-Geräte</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="animate-spin">
                    <Target size={64} className="mx-auto" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">Scanne Gym-Equipment...</h3>
                    <Progress value={scanProgress} className="w-64 mx-auto mt-2" />
                    <p className="text-sm opacity-80 mt-2">{Math.round(scanProgress)}% abgeschlossen</p>
                  </div>
                </div>
              )}
            </div>

            {/* AR UI Overlays */}
            <div className="absolute top-4 left-4 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="bg-black/50 backdrop-blur"
              >
                {soundEnabled ? <Volume size={16} /> : <VolumeSlash size={16} />}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowInstructions(true)}
                className="bg-black/50 backdrop-blur"
              >
                <Info size={16} />
              </Button>
            </div>

            <div className="absolute top-4 right-4">
              <Badge variant="secondary" className="bg-black/50 backdrop-blur text-white">
                <Timer size={12} className="mr-1" />
                {formatDuration(sessionDuration)}
              </Badge>
            </div>

            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3">
              {!isScanning ? (
                <Button onClick={startARScan} className="gap-2">
                  <PlayCircle size={16} />
                  Scan starten
                </Button>
              ) : (
                <Button onClick={stopARScan} variant="destructive" className="gap-2">
                  <PauseCircle size={16} />
                  Stoppen
                </Button>
              )}
              <Button onClick={resetScan} variant="outline" className="gap-2">
                <RotateClockwise size={16} />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detected Equipment */}
      {detectedEquipment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle size={20} className="text-green-500" />
              Erkannte Geräte ({detectedEquipment.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {detectedEquipment.map((equipment) => (
                <Card 
                  key={equipment.id} 
                  className="cursor-pointer hover:shadow-md transition-all"
                  onClick={() => setSelectedEquipment(equipment)}
                >
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full bg-green-500 animate-pulse`} />
                          <h4 className="font-medium">{equipment.name}</h4>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {equipment.confidence}% Match
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Badge 
                          variant={getDifficultyBadge(equipment.difficulty).variant}
                          className={getDifficultyBadge(equipment.difficulty).color}
                        >
                          {equipment.difficulty}
                        </Badge>
                        <span className={`text-xs ${getCategoryColor(equipment.category)}`}>
                          {equipment.category}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {equipment.muscleGroups.slice(0, 3).map((muscle) => (
                          <Badge key={muscle} variant="secondary" className="text-xs">
                            {muscle}
                          </Badge>
                        ))}
                      </div>
                      
                      <Button size="sm" variant="outline" className="w-full gap-2">
                        <Lightbulb size={14} />
                        Übungsanleitung
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Equipment Instructions Dialog */}
      <Dialog open={!!selectedEquipment} onOpenChange={() => setSelectedEquipment(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lightbulb size={20} className="text-primary" />
              {selectedEquipment?.name} - Anleitung
            </DialogTitle>
          </DialogHeader>
          {selectedEquipment && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Marke</p>
                  <p className="font-medium">{selectedEquipment.brand}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Kategorie</p>
                  <p className={`font-medium ${getCategoryColor(selectedEquipment.category)}`}>
                    {selectedEquipment.category}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Schwierigkeit</p>
                  <Badge variant={getDifficultyBadge(selectedEquipment.difficulty).variant}>
                    {selectedEquipment.difficulty}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <PlayCircle size={16} />
                    Übungsanleitung
                  </h4>
                  <ol className="space-y-2">
                    {selectedEquipment.instructions.map((instruction, index) => (
                      <li key={index} className="flex gap-2 text-sm">
                        <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">
                          {index + 1}
                        </span>
                        {instruction}
                      </li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2 text-red-600">
                    <XCircle size={16} />
                    Sicherheitshinweise
                  </h4>
                  <ul className="space-y-1">
                    {selectedEquipment.safetyTips.map((tip, index) => (
                      <li key={index} className="flex gap-2 text-sm">
                        <span className="text-red-500 text-xs">⚠️</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Trainierte Muskelgruppen</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedEquipment.muscleGroups.map((muscle) => (
                      <Badge key={muscle} variant="outline">
                        {muscle}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button className="flex-1 gap-2">
                  <Download size={16} />
                  Übung speichern
                </Button>
                <Button variant="outline" className="gap-2">
                  <Share size={16} />
                  Teilen
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* AR Instructions Dialog */}
      <Dialog open={showInstructions} onOpenChange={setShowInstructions}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info size={20} />
              AR Scanner Anleitung
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="bg-primary/10 rounded-full p-2">
                  <Camera size={16} className="text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Kamera ausrichten</h4>
                  <p className="text-sm text-muted-foreground">
                    Richte die Kamera auf Gym-Geräte für beste Erkennung
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="bg-primary/10 rounded-full p-2">
                  <Target size={16} className="text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Stabil halten</h4>
                  <p className="text-sm text-muted-foreground">
                    Halte das Gerät ruhig für beste Scan-Ergebnisse
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="bg-primary/10 rounded-full p-2">
                  <Lightbulb size={16} className="text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Anweisungen folgen</h4>
                  <p className="text-sm text-muted-foreground">
                    Tippe auf erkannte Geräte für detaillierte Übungsanleitungen
                  </p>
                </div>
              </div>
            </div>
            
            <Button onClick={() => setShowInstructions(false)} className="w-full">
              Verstanden
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Session Stats */}
      {detectedEquipment.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy size={20} className="text-primary" />
              Session Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{detectedEquipment.length}</p>
                <p className="text-sm text-muted-foreground">Geräte erkannt</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{formatDuration(sessionDuration)}</p>
                <p className="text-sm text-muted-foreground">Session Dauer</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">
                  {detectedEquipment.length * 15 + (isScanning ? 0 : 25)}
                </p>
                <p className="text-sm text-muted-foreground">Punkte verdient</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}