import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Airplane, MapPin } from '@phosphor-icons/react'
import { getTodaysCountry, getUpcomingCountries, formatCountryDisplay } from '@/utils/countryRotation'

interface DailyCountryBannerProps {
  onCountrySearch?: (destId: number, countryName: string) => void
  className?: string
}

export function DailyCountryBanner({ onCountrySearch, className = '' }: DailyCountryBannerProps) {
  const todaysCountry = getTodaysCountry()
  const upcomingCountries = getUpcomingCountries(3)

  const handleTodaysCountryClick = () => {
    if (onCountrySearch) {
      onCountrySearch(todaysCountry.destId, todaysCountry.name)
    }
  }

  return (
    <Card className={`bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20 ${className}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          {/* Today's Featured Country */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar size={20} className="text-primary" />
              <span className="text-sm font-medium text-muted-foreground">Heute vorgestellt:</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{todaysCountry.flag}</div>
              <div>
                <h3 className="font-semibold text-lg">{todaysCountry.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Entdecke Premium Hotels mit außergewöhnlichen Gyms
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <Button 
            onClick={handleTodaysCountryClick}
            className="gap-2"
          >
            <Airplane size={16} />
            Hotels entdecken
          </Button>
        </div>

        {/* Upcoming Countries Preview */}
        <div className="mt-4 pt-4 border-t border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <MapPin size={16} />
              <span>Demnächst vorgestellt:</span>
            </div>
            
            <div className="flex items-center space-x-2">
              {upcomingCountries.map((country, index) => (
                <Badge 
                  key={country.destId}
                  variant="outline" 
                  className="text-xs"
                >
                  {country.flag} {country.name}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}