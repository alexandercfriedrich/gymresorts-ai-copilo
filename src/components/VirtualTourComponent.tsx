import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Play, Pause, ArrowCounterClockwise, ArrowsOut, Eye, MapPin, Clock } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Hotel } from '@/types/hotel'

interface VirtualTourProps {
  hotel: Hotel
  onClose: () => void
}

export function VirtualTourComponent({ hotel, onClose }: VirtualTourProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentHotspot, setCurrentHotspot] = useState(0)
  const [showHotspotInfo, setShowHotspotInfo] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Simulated 360° tour hotspots
  const hotspots = [
    {
      id: 1,
      name: 'Cardio-Bereich',
      description: 'Moderne Laufbänder und Ergometer mit Entertainment-System',
      equipment: ['Technogym Laufbänder', 'Life Fitness Crosstrainer', 'Concept2 Rudergeräte'],
      timestamp: 0
    },
    {
      id: 2,
      name: 'Kraftbereich',
      description: 'Vollausgestatteter Freihantelbereich mit olympischen Gewichten',
      equipment: ['Power Racks', 'Olympische Hantelstangen', 'Dumbbells bis 50kg'],
      timestamp: 15
    },
    {
      id: 3,
      name: 'Functional Training',
      description: 'Bereich für funktionelles Training und Gruppenübungen',
      equipment: ['TRX Suspension Trainer', 'Kettlebells', 'Battle Ropes', 'Plyo Boxes'],
      timestamp: 30
    },
    {
      id: 4,
      name: 'Umkleiden & Wellness',
      description: 'Premium Umkleiden mit Sauna und Erholungsbereich',
      equipment: ['Finnische Sauna', 'Dampfbad', 'Whirlpool', 'Massage-Liegen'],
      timestamp: 45
    }
  ]

  useEffect(() => {
    // Award points for virtual tour engagement
    toast.success('🎉 +15 Punkte für Virtual Tour Erkundung!')
  }, [])

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const jumpToHotspot = (hotspot: typeof hotspots[0]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = hotspot.timestamp
      setCurrentHotspot(hotspot.id)
      setShowHotspotInfo(true)
      
      // Award points for hotspot exploration
      toast.success(`🎯 +5 Punkte: ${hotspot.name} erkundet!`)
    }
  }

  const resetTour = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      setCurrentHotspot(0)
      setIsPlaying(false)
    }
  }

  const openFullscreen = () => {
    if (videoRef.current) {
      videoRef.current.requestFullscreen()
    }
  }

  return (
    <div className="space-y-6">
      {/* Virtual Tour Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Eye size={24} className="text-primary" />
          <h2 className="text-2xl font-bold">360° Virtual Gym Tour</h2>
        </div>
        <p className="text-muted-foreground">
          Erkunde das Gym im {hotel.name} interaktiv und sammle Punkte für jedes entdeckte Detail
        </p>
      </div>

      {/* 360° Video Player */}
      <Card className="overflow-hidden">
        <div className="relative aspect-video bg-black">
          {/* Simulated 360° Video */}
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            poster="/images/gym-360-poster.jpg"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            <source src="/videos/gym-360-tour.mp4" type="video/mp4" />
            Dein Browser unterstützt kein HTML5 Video.
          </video>

          {/* Video Overlay with Simulated 360° Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-transparent opacity-20 animate-pulse" />
          
          {/* Interactive Hotspots */}
          <div className="absolute inset-0">
            {hotspots.map((hotspot, index) => (
              <button
                key={hotspot.id}
                className={`absolute w-8 h-8 rounded-full border-2 border-white bg-primary/80 flex items-center justify-center text-white text-sm font-medium transition-all hover:scale-110 ${
                  currentHotspot === hotspot.id ? 'animate-pulse bg-primary' : ''
                }`}
                style={{
                  left: `${20 + index * 20}%`,
                  top: `${30 + (index % 2) * 40}%`
                }}
                onClick={() => jumpToHotspot(hotspot)}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {/* Video Controls */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/70 backdrop-blur rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={handlePlayPause}
                className="text-white hover:bg-white/20"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={resetTour}
                className="text-white hover:bg-white/20"
              >
                <ArrowCounterClockwise size={16} />
              </Button>
            </div>
            
            <div className="flex items-center gap-2 text-white text-sm">
              <Clock size={14} />
              360° Tour • {hotspots.length} Bereiche
            </div>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={openFullscreen}
              className="text-white hover:bg-white/20"
            >
              <ArrowsOut size={16} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Hotspot Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hotspots.map((hotspot, index) => (
          <Card
            key={hotspot.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              currentHotspot === hotspot.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => jumpToHotspot(hotspot)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center">
                    {index + 1}
                  </div>
                  {hotspot.name}
                </CardTitle>
                {currentHotspot === hotspot.id && (
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    <Eye size={12} className="mr-1" />
                    Aktiv
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{hotspot.description}</p>
              <div className="space-y-2">
                <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Ausstattung
                </h5>
                <div className="flex flex-wrap gap-1">
                  {hotspot.equipment.slice(0, 3).map((item) => (
                    <Badge key={item} variant="outline" className="text-xs">
                      {item}
                    </Badge>
                  ))}
                  {hotspot.equipment.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{hotspot.equipment.length - 3} mehr
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hotspot Detail Dialog */}
      <Dialog open={showHotspotInfo} onOpenChange={setShowHotspotInfo}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin size={20} className="text-primary" />
              {hotspots.find(h => h.id === currentHotspot)?.name}
            </DialogTitle>
          </DialogHeader>
          {hotspots.find(h => h.id === currentHotspot) && (
            <div className="space-y-4">
              <p className="text-muted-foreground">
                {hotspots.find(h => h.id === currentHotspot)?.description}
              </p>
              
              <div className="space-y-3">
                <h4 className="font-medium">Verfügbare Ausstattung:</h4>
                <div className="grid grid-cols-1 gap-2">
                  {hotspots.find(h => h.id === currentHotspot)?.equipment.map((item) => (
                    <div key={item} className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      <span className="text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowHotspotInfo(false)}
                  className="flex-1"
                >
                  Schließen
                </Button>
                <Button 
                  size="sm"
                  onClick={() => {
                    jumpToHotspot(hotspots.find(h => h.id === currentHotspot)!)
                    setShowHotspotInfo(false)
                  }}
                  className="flex-1"
                >
                  Bereich anzeigen
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Tour Summary */}
      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium mb-2">Tour Fortschritt</h4>
              <p className="text-sm text-muted-foreground">
                Erkunde alle {hotspots.length} Bereiche für Bonus-Punkte
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {Math.round((currentHotspot / hotspots.length) * 100)}%
              </div>
              <div className="text-xs text-muted-foreground">abgeschlossen</div>
            </div>
          </div>
          
          {currentHotspot === hotspots.length && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 text-primary font-medium">
                <Eye size={16} />
                Tour vollständig abgeschlossen!
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                🎉 +50 Bonus-Punkte für komplette Virtual Tour Erkundung
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}