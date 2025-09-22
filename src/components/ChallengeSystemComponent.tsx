import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Trophy, Target, Calendar, Clock, Star, CheckCircle, Fire, Users } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Challenge {
  id: string
  title: string
  description: string
  type: 'daily' | 'weekly' | 'monthly' | 'special'
  category: 'exploration' | 'social' | 'fitness' | 'community'
  pointsReward: number
  progress: number
  maxProgress: number
  timeRemaining: string
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary'
  isCompleted: boolean
  isActive: boolean
  requirements: string[]
  icon: string
}

interface UserChallengeProgress {
  challengeId: string
  progress: number
  completedAt?: string
  claimed: boolean
}

export function ChallengeSystemComponent() {
  const [activeChallenges, setActiveChallenges] = useKV<Challenge[]>('active-challenges', [])
  const [completedChallenges, setCompletedChallenges] = useKV<Challenge[]>('completed-challenges', [])
  const [userProgress, setUserProgress] = useKV<UserChallengeProgress[]>('challenge-progress', [])
  const [selectedTab, setSelectedTab] = useState('active')

  // Initialize challenges on first load
  useEffect(() => {
    if ((activeChallenges || []).length === 0) {
      initializeChallenges()
    }
  }, [])

  const initializeChallenges = () => {
    const initialChallenges: Challenge[] = [
      // Daily Challenges
      {
        id: 'daily-hotel-search',
        title: 'Hotel-Explorer',
        description: 'Führe 3 Hotel-Suchen heute durch',
        type: 'daily',
        category: 'exploration',
        pointsReward: 25,
        progress: 0,
        maxProgress: 3,
        timeRemaining: '18h 24m',
        difficulty: 'easy',
        isCompleted: false,
        isActive: true,
        requirements: ['Nutze die KI-Suche', 'Erkunde verschiedene Städte', 'Bewerte mindestens ein Hotel'],
        icon: '🔍'
      },
      {
        id: 'daily-ar-scan',
        title: 'AR-Entdecker',
        description: 'Scanne 5 Gym-Geräte mit AR heute',
        type: 'daily',
        category: 'fitness',
        pointsReward: 30,
        progress: 0,
        maxProgress: 5,
        timeRemaining: '18h 24m',
        difficulty: 'easy',
        isCompleted: false,
        isActive: true,
        requirements: ['Verwende AR-Scanner', 'Erkunde Equipment-Details', 'Lerne neue Übungen'],
        icon: '📱'
      },

      // Weekly Challenges
      {
        id: 'weekly-review-master',
        title: 'Review-Meister',
        description: 'Schreibe 10 detaillierte Hotel-Reviews diese Woche',
        type: 'weekly',
        category: 'community',
        pointsReward: 150,
        progress: 0,
        maxProgress: 10,
        timeRemaining: '4d 12h',
        difficulty: 'medium',
        isCompleted: false,
        isActive: true,
        requirements: ['Mindestens 100 Wörter pro Review', 'Bewerte alle Gym-Aspekte', 'Lade mindestens 2 Fotos hoch'],
        icon: '✍️'
      },
      {
        id: 'weekly-social-influencer',
        title: 'Social Media Influencer',
        description: 'Teile 15 Hotel-Entdeckungen auf Social Media',
        type: 'weekly',
        category: 'social',
        pointsReward: 200,
        progress: 0,
        maxProgress: 15,
        timeRemaining: '4d 12h',
        difficulty: 'medium',
        isCompleted: false,
        isActive: true,
        requirements: ['Nutze verschiedene Plattformen', 'Verwende offizielle Hashtags', 'Generiere Engagement'],
        icon: '📢'
      },

      // Monthly Challenges  
      {
        id: 'monthly-globe-trotter',
        title: 'Globetrotter',
        description: 'Entdecke Hotels in 20 verschiedenen Städten',
        type: 'monthly',
        category: 'exploration',
        pointsReward: 500,
        progress: 0,
        maxProgress: 20,
        timeRemaining: '18d 6h',
        difficulty: 'hard',
        isCompleted: false,
        isActive: true,
        requirements: ['Mindestens 3 Hotels pro Stadt', 'Bewerte Gym-Qualität', 'Teile Top-Entdeckungen'],
        icon: '🌍'
      },
      {
        id: 'monthly-equipment-expert',
        title: 'Equipment-Experte',
        description: 'Entdecke und bewerte 50 verschiedene Gym-Geräte',
        type: 'monthly',
        category: 'fitness',
        pointsReward: 400,
        progress: 0,
        maxProgress: 50,
        timeRemaining: '18d 6h',
        difficulty: 'hard',
        isCompleted: false,
        isActive: true,
        requirements: ['Alle Equipment-Kategorien abdecken', 'Detaillierte Bewertungen schreiben', 'Übungsanleitungen testen'],
        icon: '🏋️'
      },

      // Special Challenges
      {
        id: 'special-luxury-connoisseur',
        title: 'Luxury Gym Connoisseur',
        description: 'Bewerte 5 Luxury Hotels mit 5-Sterne Gyms',
        type: 'special',
        category: 'exploration',
        pointsReward: 1000,
        progress: 0,
        maxProgress: 5,
        timeRemaining: '30d',
        difficulty: 'legendary',
        isCompleted: false,
        isActive: true,
        requirements: ['Nur 5-Sterne Hotels', 'Gym-Score mindestens 4.8', 'Exklusive Review-Inhalte'],
        icon: '👑'
      },
      {
        id: 'special-community-leader',
        title: 'Community Leader',
        description: 'Erreiche 1000 Likes auf deinen Reviews und Shares',
        type: 'special',
        category: 'community',
        pointsReward: 800,
        progress: 0,
        maxProgress: 1000,
        timeRemaining: '45d',
        difficulty: 'legendary',
        isCompleted: false,
        isActive: true,
        requirements: ['Viral-Content erstellen', 'Community engagieren', 'Influencer-Status erreichen'],
        icon: '🌟'
      }
    ]

    setActiveChallenges(initialChallenges)
  }

  const updateChallengeProgress = (challengeId: string, progressIncrement: number = 1) => {
    setActiveChallenges(prev => 
      (prev || []).map(challenge => {
        if (challenge.id === challengeId && !challenge.isCompleted) {
          const newProgress = Math.min(challenge.progress + progressIncrement, challenge.maxProgress)
          const isNowCompleted = newProgress >= challenge.maxProgress
          
          if (isNowCompleted && !challenge.isCompleted) {
            toast.success(`🎉 Challenge "${challenge.title}" abgeschlossen! +${challenge.pointsReward} Punkte!`)
            
            // Move to completed challenges
            setTimeout(() => {
              setCompletedChallenges(prevCompleted => [...(prevCompleted || []), { ...challenge, progress: newProgress, isCompleted: true }])
              setActiveChallenges(prevActive => (prevActive || []).filter(c => c.id !== challengeId))
            }, 2000)
          }
          
          return {
            ...challenge,
            progress: newProgress,
            isCompleted: isNowCompleted
          }
        }
        return challenge
      })
    )
  }

  const claimChallengeReward = (challenge: Challenge) => {
    if (challenge.isCompleted) {
      toast.success(`🎁 ${challenge.pointsReward} Punkte eingesammelt!`)
      
      // Update user progress
      setUserProgress(prev => [
        ...(prev || []).filter(p => p.challengeId !== challenge.id),
        {
          challengeId: challenge.id,
          progress: challenge.maxProgress,
          completedAt: new Date().toISOString(),
          claimed: true
        }
      ])
    }
  }

  const getDifficultyColor = (difficulty: Challenge['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500'
      case 'medium': return 'bg-yellow-500' 
      case 'hard': return 'bg-orange-500'
      case 'legendary': return 'bg-purple-500'
      default: return 'bg-gray-500'
    }
  }

  const getDifficultyLabel = (difficulty: Challenge['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'Einfach'
      case 'medium': return 'Mittel'
      case 'hard': return 'Schwer'
      case 'legendary': return 'Legendär'
      default: return 'Unbekannt'
    }
  }

  const getCategoryIcon = (category: Challenge['category']) => {
    switch (category) {
      case 'exploration': return <Target size={16} />
      case 'social': return <Users size={16} />
      case 'fitness': return <Trophy size={16} />
      case 'community': return <Star size={16} />
      default: return <Target size={16} />
    }
  }

  const simulateChallengeProgress = (challengeId: string) => {
    // Simulate user action that progresses challenge
    updateChallengeProgress(challengeId, 1)
    toast.info('Challenge-Fortschritt aktualisiert! 📈')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Trophy size={28} className="text-primary" />
          <h2 className="text-3xl font-bold">GymQuest Challenges</h2>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Meistere täglich neue Herausforderungen, sammle Punkte und werde zum ultimativen Gym-Resort Explorer
        </p>
      </div>

      {/* Challenge Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Target size={20} className="text-blue-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(activeChallenges || []).length}</div>
                <div className="text-xs text-muted-foreground">Aktive Challenges</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                <CheckCircle size={20} className="text-green-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(completedChallenges || []).length}</div>
                <div className="text-xs text-muted-foreground">Abgeschlossen</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Star size={20} className="text-purple-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {(completedChallenges || []).reduce((sum, c) => sum + c.pointsReward, 0)}
                </div>
                <div className="text-xs text-muted-foreground">Gesammelte Punkte</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
                <Fire size={20} className="text-orange-500" />
              </div>
              <div>
                <div className="text-2xl font-bold">7</div>
                <div className="text-xs text-muted-foreground">Tage Streak</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Challenge Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active" className="gap-2">
            <Target size={16} />
            Aktiv ({(activeChallenges || []).length})
          </TabsTrigger>
          <TabsTrigger value="daily" className="gap-2">
            <Calendar size={16} />
            Täglich
          </TabsTrigger>
          <TabsTrigger value="weekly" className="gap-2">
            <Clock size={16} />
            Wöchentlich  
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            <CheckCircle size={16} />
            Abgeschlossen ({(completedChallenges || []).length})
          </TabsTrigger>
        </TabsList>

        {/* Active Challenges */}
        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(activeChallenges || []).map(challenge => (
              <Card key={challenge.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{challenge.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{challenge.title}</CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {getCategoryIcon(challenge.category)}
                              <span className="ml-1 capitalize">{challenge.category}</span>
                            </Badge>
                            <Badge className={`text-xs text-white ${getDifficultyColor(challenge.difficulty)}`}>
                              {getDifficultyLabel(challenge.difficulty)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">+{challenge.pointsReward}</div>
                      <div className="text-xs text-muted-foreground">Punkte</div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{challenge.description}</p>
                  
                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Fortschritt</span>
                      <span className="font-medium">{challenge.progress}/{challenge.maxProgress}</span>
                    </div>
                    <Progress 
                      value={(challenge.progress / challenge.maxProgress) * 100} 
                      className="h-2"
                    />
                  </div>
                  
                  {/* Time Remaining */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      {challenge.timeRemaining} verbleibend
                    </div>
                    <div className="flex items-center gap-1">
                      <Target size={12} />
                      {challenge.type}
                    </div>
                  </div>
                  
                  {/* Requirements */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Anforderungen
                    </h5>
                    <div className="space-y-1">
                      {challenge.requirements.map((req, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs">
                          <div className="w-1 h-1 bg-muted-foreground rounded-full" />
                          {req}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    {challenge.isCompleted ? (
                      <Button 
                        className="flex-1 gap-1"
                        onClick={() => claimChallengeReward(challenge)}
                      >
                        <Trophy size={14} />
                        Belohnung einsammeln
                      </Button>
                    ) : (
                      <Button 
                        variant="outline" 
                        className="flex-1 gap-1"
                        onClick={() => simulateChallengeProgress(challenge.id)}
                      >
                        <Target size={14} />
                        Fortschritt simulieren
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Daily Challenges */}
        <TabsContent value="daily" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(activeChallenges || []).filter(c => c.type === 'daily').map(challenge => (
              <Card key={challenge.id} className="overflow-hidden">
                {/* Same card structure as above */}
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{challenge.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{challenge.title}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            Täglich • {challenge.timeRemaining}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">+{challenge.pointsReward}</div>
                      <div className="text-xs text-muted-foreground">Punkte</div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{challenge.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Fortschritt</span>
                      <span className="font-medium">{challenge.progress}/{challenge.maxProgress}</span>
                    </div>
                    <Progress 
                      value={(challenge.progress / challenge.maxProgress) * 100} 
                      className="h-2"
                    />
                  </div>
                  
                  <Button 
                    variant="outline" 
                    className="w-full gap-1"
                    onClick={() => simulateChallengeProgress(challenge.id)}
                  >
                    <Target size={14} />
                    Fortschritt machen
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Weekly Challenges */}
        <TabsContent value="weekly" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(activeChallenges || []).filter(c => c.type === 'weekly').map(challenge => (
              <Card key={challenge.id} className="overflow-hidden">
                {/* Same structure for weekly challenges */}
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{challenge.icon}</span>
                        <div>
                          <CardTitle className="text-lg">{challenge.title}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            Wöchentlich • {challenge.timeRemaining}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">+{challenge.pointsReward}</div>
                      <div className="text-xs text-muted-foreground">Punkte</div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{challenge.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Fortschritt</span>
                      <span className="font-medium">{challenge.progress}/{challenge.maxProgress}</span>
                    </div>
                    <Progress 
                      value={(challenge.progress / challenge.maxProgress) * 100} 
                      className="h-2"
                    />
                  </div>
                  
                  <Button 
                    variant="outline" 
                    className="w-full gap-1"
                    onClick={() => simulateChallengeProgress(challenge.id)}
                  >
                    <Target size={14} />
                    Fortschritt machen
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Completed Challenges */}
        <TabsContent value="completed" className="space-y-4">
          {(completedChallenges || []).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(completedChallenges || []).map(challenge => (
                <Card key={challenge.id} className="overflow-hidden border-green-200 bg-green-50/30">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{challenge.icon}</span>
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {challenge.title}
                            <CheckCircle size={16} className="text-green-500" />
                          </CardTitle>
                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                            Abgeschlossen
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">+{challenge.pointsReward}</div>
                        <div className="text-xs text-green-600">Eingesammelt</div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{challenge.description}</p>
                    <div className="mt-3 text-xs text-green-600 font-medium">
                      ✅ Challenge erfolgreich abgeschlossen
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Trophy size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Noch keine abgeschlossenen Challenges</h3>
              <p className="text-muted-foreground">
                Beginne mit den aktiven Challenges und sammle deine ersten Erfolge!
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}