import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Trophy, 
  Star, 
  Medal,
  Target,
  Users,
  Crown,
  Flame,
  CheckCircle,
  Calendar,
  MapPin,
  TrendUp,
  Certificate as Award,
  Gift
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  points: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  unlocked: boolean
  unlockedAt?: string
}

interface Challenge {
  id: string
  title: string
  description: string
  type: 'daily' | 'weekly' | 'monthly'
  progress: number
  target: number
  points: number
  expiresAt: string
  completed: boolean
}

interface LeaderboardUser {
  id: string
  username: string
  avatar: string
  points: number
  level: number
  hotelsVisited: number
  reviewsCount: number
  rank: number
}

export function GamificationDashboard() {
  const [userPoints, setUserPoints] = useKV<number>('user-points', 0)
  const [achievements, setAchievements] = useKV<Achievement[]>('user-achievements', [])
  const [challenges, setChallenges] = useKV<Challenge[]>('active-challenges', [])
  const [leaderboard, setLeaderboard] = useKV<LeaderboardUser[]>('leaderboard', [])

  // Initialize achievements and challenges
  useEffect(() => {
    if ((achievements || []).length === 0) {
      const defaultAchievements: Achievement[] = [
        {
          id: 'first-review',
          name: 'Erste Bewertung',
          description: 'Schreibe deine erste Hotel-Gym Review',
          icon: '✍️',
          points: 50,
          rarity: 'common',
          unlocked: false
        },
        {
          id: 'gym-explorer',
          name: 'Gym Explorer',
          description: 'Besuche 5 verschiedene Hotel-Gyms',
          icon: '🗺️',
          points: 200,
          rarity: 'rare',
          unlocked: false
        },
        {
          id: 'review-master',
          name: 'Review Master',
          description: 'Sammle 100 Likes auf deine Reviews',
          icon: '👑',
          points: 500,
          rarity: 'epic',
          unlocked: false
        },
        {
          id: 'fitness-legend',
          name: 'Fitness Legende',
          description: 'Erreiche 10.000 GymPoints',
          icon: '🏆',
          points: 1000,
          rarity: 'legendary',
          unlocked: false
        },
        {
          id: 'ar-pioneer',
          name: 'AR Pioneer',
          description: 'Nutze den AR Scanner 10 mal',
          icon: '🔍',
          points: 150,
          rarity: 'rare',
          unlocked: false
        },
        {
          id: 'social-butterfly',
          name: 'Social Butterfly',
          description: 'Teile 20 Hotels in sozialen Medien',
          icon: '🦋',
          points: 300,
          rarity: 'epic',
          unlocked: false
        }
      ]
      setAchievements(defaultAchievements)
    }
  }, [achievements, setAchievements])

  useEffect(() => {
    if ((challenges || []).length === 0) {
      const today = new Date()
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      const nextWeek = new Date(today)
      nextWeek.setDate(nextWeek.getDate() + 7)
      
      const nextMonth = new Date(today)
      nextMonth.setMonth(nextMonth.getMonth() + 1)

      const defaultChallenges: Challenge[] = [
        {
          id: 'daily-search',
          title: 'Täglich Entdecken',
          description: 'Führe 3 Hotel-Suchen durch',
          type: 'daily',
          progress: 1,
          target: 3,
          points: 25,
          expiresAt: tomorrow.toISOString(),
          completed: false
        },
        {
          id: 'weekly-reviews',
          title: 'Wöchentlicher Reviewer',
          description: 'Schreibe 2 Reviews diese Woche',
          type: 'weekly',
          progress: 0,
          target: 2,
          points: 100,
          expiresAt: nextWeek.toISOString(),
          completed: false
        },
        {
          id: 'monthly-explorer',
          title: 'Monatlicher Explorer',
          description: 'Besuche 5 verschiedene Städte',
          type: 'monthly',
          progress: 2,
          target: 5,
          points: 500,
          expiresAt: nextMonth.toISOString(),
          completed: false
        }
      ]
      setChallenges(defaultChallenges)
    }
  }, [challenges, setChallenges])

  useEffect(() => {
    if ((leaderboard || []).length === 0) {
      const mockLeaderboard: LeaderboardUser[] = [
        {
          id: 'user1',
          username: 'GymMasterPro',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
          points: 12450,
          level: 24,
          hotelsVisited: 47,
          reviewsCount: 89,
          rank: 1
        },
        {
          id: 'user2',
          username: 'FitnessNomad',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b7c3?w=100&h=100&fit=crop&crop=face',
          points: 9870,
          level: 19,
          hotelsVisited: 32,
          reviewsCount: 56,
          rank: 2
        },
        {
          id: 'current',
          username: 'FitnessExplorer',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
          points: userPoints || 0,
          level: Math.floor((userPoints || 0) / 100) + 1,
          hotelsVisited: 12,
          reviewsCount: 8,
          rank: 3
        },
        {
          id: 'user4',
          username: 'WellnessTraveler',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
          points: 6250,
          level: 12,
          hotelsVisited: 18,
          reviewsCount: 23,
          rank: 4
        },
        {
          id: 'user5',
          username: 'CrossFitExplorer',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
          points: 4890,
          level: 9,
          hotelsVisited: 15,
          reviewsCount: 19,
          rank: 5
        }
      ]
      setLeaderboard(mockLeaderboard)
    }
  }, [leaderboard, setLeaderboard, userPoints])

  const currentLevel = Math.floor((userPoints || 0) / 100) + 1
  const pointsForNextLevel = currentLevel * 100
  const progressToNextLevel = ((userPoints || 0) % 100)

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-500'
      case 'rare': return 'text-blue-500'
      case 'epic': return 'text-purple-500'
      case 'legendary': return 'text-yellow-500'
      default: return 'text-gray-500'
    }
  }

  const getRarityBadgeVariant = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'secondary'
      case 'rare': return 'default'
      case 'epic': return 'destructive'
      case 'legendary': return 'default'
      default: return 'secondary'
    }
  }

  const claimDailyBonus = () => {
    setUserPoints((prev) => (prev || 0) + 20)
    toast.success('🎁 +20 Punkte Daily Bonus!')
  }

  const completeChallenge = (challengeId: string) => {
    setChallenges((prev) => 
      (prev || []).map(challenge => 
        challenge.id === challengeId 
          ? { ...challenge, completed: true, progress: challenge.target }
          : challenge
      )
    )
    
    const challenge = (challenges || []).find(c => c.id === challengeId)
    if (challenge) {
      setUserPoints((prev) => (prev || 0) + challenge.points)
      toast.success(`🎯 Challenge abgeschlossen! +${challenge.points} Punkte`)
    }
  }

  const formatTimeRemaining = (expiresAt: string) => {
    const now = new Date()
    const expires = new Date(expiresAt)
    const diff = expires.getTime() - now.getTime()
    
    if (diff <= 0) return 'Abgelaufen'
    
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 24) {
      const days = Math.floor(hours / 24)
      return `${days}d ${hours % 24}h`
    }
    
    return `${hours}h ${minutes}m`
  }

  return (
    <div className="space-y-6">
      {/* User Stats Header */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face" />
                <AvatarFallback>FE</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">FitnessExplorer</h2>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Trophy size={14} />
                    {userPoints || 0} Punkte
                  </div>
                  <div className="flex items-center gap-1">
                    <Crown size={14} />
                    Level {currentLevel}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={14} />
                    Rang #3
                  </div>
                </div>
              </div>
            </div>
            <Button onClick={claimDailyBonus} className="gap-2">
              <Gift size={16} />
              Daily Bonus
            </Button>
          </div>
          
          {/* Level Progress */}
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Level {currentLevel}</span>
              <span>{progressToNextLevel}/100 XP</span>
              <span>Level {currentLevel + 1}</span>
            </div>
            <Progress value={progressToNextLevel} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="challenges" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="challenges" className="gap-2">
            <Target size={16} />
            Challenges
          </TabsTrigger>
          <TabsTrigger value="achievements" className="gap-2">
            <Award size={16} />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="gap-2">
            <Users size={16} />
            Leaderboard
          </TabsTrigger>
        </TabsList>

        <TabsContent value="challenges" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(challenges || []).map((challenge) => (
              <Card key={challenge.id} className={`${challenge.completed ? 'bg-green-50 border-green-200' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={challenge.type === 'daily' ? 'default' : challenge.type === 'weekly' ? 'secondary' : 'outline'}>
                      {challenge.type === 'daily' ? '📅' : challenge.type === 'weekly' ? '📊' : '🗓️'} {challenge.type}
                    </Badge>
                    <div className="text-right text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatTimeRemaining(challenge.expiresAt)}
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-lg">{challenge.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{challenge.description}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Fortschritt</span>
                      <span>{challenge.progress}/{challenge.target}</span>
                    </div>
                    <Progress value={(challenge.progress / challenge.target) * 100} className="h-2" />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-sm font-medium text-primary">
                      <Trophy size={14} />
                      {challenge.points} Punkte
                    </div>
                    {challenge.completed ? (
                      <Badge variant="default" className="gap-1">
                        <CheckCircle size={12} />
                        Abgeschlossen
                      </Badge>
                    ) : challenge.progress >= challenge.target ? (
                      <Button size="sm" onClick={() => completeChallenge(challenge.id)}>
                        Einlösen
                      </Button>
                    ) : (
                      <Badge variant="outline">
                        {Math.round((challenge.progress / challenge.target) * 100)}%
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(achievements || []).map((achievement) => (
              <Card key={achievement.id} className={`${achievement.unlocked ? 'bg-yellow-50 border-yellow-200' : 'opacity-75'}`}>
                <CardContent className="p-6">
                  <div className="text-center space-y-3">
                    <div className="text-4xl">{achievement.icon}</div>
                    <div>
                      <h3 className="font-semibold">{achievement.name}</h3>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Badge variant={getRarityBadgeVariant(achievement.rarity)} className={getRarityColor(achievement.rarity)}>
                        {achievement.rarity}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <Trophy size={14} className="text-primary" />
                        {achievement.points}
                      </div>
                    </div>
                    {achievement.unlocked && (
                      <Badge variant="default" className="gap-1">
                        <Medal size={12} />
                        Freigeschaltet
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <div className="space-y-4">
            {(leaderboard || []).map((user, index) => (
              <Card key={user.id} className={`${user.id === 'current' ? 'ring-2 ring-primary' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          user.rank === 1 ? 'bg-yellow-500 text-white' :
                          user.rank === 2 ? 'bg-gray-400 text-white' :
                          user.rank === 3 ? 'bg-orange-600 text-white' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {user.rank === 1 ? '🥇' : user.rank === 2 ? '🥈' : user.rank === 3 ? '🥉' : user.rank}
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} alt={user.username} />
                          <AvatarFallback>{user.username[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium flex items-center gap-2">
                            {user.username}
                            {user.id === 'current' && <Badge variant="outline">Du</Badge>}
                          </h4>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Crown size={12} />
                              Level {user.level}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin size={12} />
                              {user.hotelsVisited} Hotels
                            </div>
                            <div className="flex items-center gap-1">
                              <Star size={12} />
                              {user.reviewsCount} Reviews
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 font-bold">
                        <Trophy size={16} className="text-primary" />
                        {user.points.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">Punkte</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}