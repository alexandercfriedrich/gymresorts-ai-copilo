import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Globe, TrendUp } from '@phosphor-icons/react'
import { getTodaysCountry, getUpcomingCountries, formatCountryDisplay } from '@/utils/countryRotation'

export function CountryRotationInfo() {
  const todaysCountry = getTodaysCountry()
  const upcomingCountries = getUpcomingCountries(7)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe size={20} className="text-primary" />
          Tägliche Länder-Rotation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Today's Country */}
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
          <div className="flex items-center gap-3 mb-2">
            <Calendar size={16} className="text-primary" />
            <span className="text-sm font-medium text-primary">Heute vorgestellt</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-4xl">{todaysCountry.flag}</div>
            <div>
              <h3 className="font-semibold text-xl">{todaysCountry.name}</h3>
              <p className="text-sm text-muted-foreground">
                Booking.com Destination ID: {todaysCountry.destId}
              </p>
            </div>
          </div>
        </div>

        {/* Weekly Preview */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendUp size={16} className="text-muted-foreground" />
            <h4 className="font-medium text-sm">Kommende Woche</h4>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {upcomingCountries.map((country, index) => (
              <div 
                key={country.destId}
                className="flex items-center gap-2 p-2 bg-muted/50 rounded border"
              >
                <Badge variant="outline" className="text-xs">
                  {index + 1}d
                </Badge>
                <span className="text-lg">{country.flag}</span>
                <span className="text-sm font-medium">{country.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Hotels werden täglich aus verschiedenen europäischen Ländern vorgestellt</p>
          <p>• Rotation basiert auf Booking.com Destination IDs für präzise Suche</p>
          <p>• Jedes Land wird alle {20} Tage erneut vorgestellt</p>
        </div>
      </CardContent>
    </Card>
  )
}