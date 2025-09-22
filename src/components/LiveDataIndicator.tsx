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
  const demoCount = hotels.length - realTimeCount
  
  if (isLoading) {
    return (
      <Card className={`${className} border-blue-200 bg-blue-50`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
            <div className="text-sm">
              <div className="font-medium text-blue-900">Live-Daten werden geladen...</div>
              <div className="text-blue-700">Verbindung zu Hotel-APIs</div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={`${className} border-amber-200 bg-amber-50`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Warning size={16} className="text-amber-600" />
            <div className="text-sm">
              <div className="font-medium text-amber-900">API vorübergehend nicht verfügbar</div>
              <div className="text-amber-700">Zeige Demo-Daten mit realistischen Preisen</div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (hotels.length === 0) {
    return null
  }

  return (
    <Card className={`${className} ${realTimeCount > 0 ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {realTimeCount > 0 ? (
              <WifiHigh size={16} className="text-green-600" />
            ) : (
              <Database size={16} className="text-gray-600" />
            )}
            <div className="text-sm">
              {realTimeCount > 0 ? (
                <div>
                  <div className="font-medium text-green-900">
                    {realTimeCount} Hotel{realTimeCount !== 1 ? 's' : ''} mit Live-Daten
                  </div>
                  {demoCount > 0 && (
                    <div className="text-green-700">
                      + {demoCount} Demo-Hotel{demoCount !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div className="font-medium text-gray-900">Demo-Daten</div>
                  <div className="text-gray-700">Realistische Preise & Verfügbarkeit</div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {realTimeCount > 0 && (
              <Badge variant="outline" className="text-green-700 border-green-300">
                <Clock size={12} className="mr-1" />
                Live
              </Badge>
            )}
            <Badge variant="outline" className="text-gray-700 border-gray-300">
              {hotels.length} Hotel{hotels.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}