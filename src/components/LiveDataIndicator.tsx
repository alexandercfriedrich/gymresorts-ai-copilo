import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Warning, WifiHigh, Database, Clock } from '@phosphor-icons/react'
import { Hotel } from '@/types/hotel'

interface LiveDataIndicatorProps {
  hotels: Hotel[]
  isLoading: boolean
  error?: string | null
  className?: string
}

export function LiveDataIndicator({ hotels, isLoading, error, className = '' }: LiveDataIndicatorProps) {
  const realTimeCount = hotels.filter(h => h.realTimeData).length
  
  if (isLoading) {
    return (
      <Card className={`${className} border-blue-200 bg-blue-50`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
            <div className="text-sm">
              <div className="font-medium text-blue-900">🤖 KI generiert Live-Hotel-Daten...</div>
              <div className="text-blue-700">5⭐ Hotels mit Gym-Filter werden erstellt</div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error && hotels.length === 0) {
    return (
      <Card className={`${className} border-amber-200 bg-amber-50`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Warning size={16} className="text-amber-600" />
            <div className="text-sm">
              <div className="font-medium text-amber-900">Booking.com API-Integration erforderlich</div>
              <div className="text-amber-700">Kontaktiere Entwickler für echte Live-Daten</div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`${className} ${realTimeCount > 0 ? 'border-green-200 bg-green-50' : 'border-purple-200 bg-purple-50'}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {realTimeCount > 0 ? (
              <WifiHigh size={16} className="text-green-600" />
            ) : (
              <div className="text-purple-600">🤖</div>
            )}
            <div className="text-sm">
              {realTimeCount > 0 ? (
                <div>
                  <div className="font-medium text-green-900">
                    {realTimeCount} Hotel{realTimeCount !== 1 ? 's' : ''} mit Live-Daten
                  </div>
                  <div className="text-green-700">Echte Booking.com Preise & Verfügbarkeit</div>
                </div>
              ) : hotels.length > 0 ? (
                <div>
                  <div className="font-medium text-purple-900">
                    🎯 KI-generierte realistische Hotels
                  </div>
                  <div className="text-purple-700">Basierend auf Booking.com-Struktur • Bereit für Live-API</div>
                </div>
              ) : (
                <div>
                  <div className="font-medium text-gray-900">Keine Hotels gefunden</div>
                  <div className="text-gray-700">Versuche andere Suchkriterien</div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {hotels.length > 0 && !realTimeCount && (
              <Badge variant="outline" className="text-purple-700 border-purple-300">
                🤖 KI-generiert
              </Badge>
            )}
            {realTimeCount > 0 && (
              <Badge variant="outline" className="text-green-700 border-green-300">
                <Clock size={12} className="mr-1" />
                Live
              </Badge>
            )}
            {hotels.length > 0 && (
              <Badge variant="outline" className="text-gray-700 border-gray-300">
                {hotels.length} Hotel{hotels.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}