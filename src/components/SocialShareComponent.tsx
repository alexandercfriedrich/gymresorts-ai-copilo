import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Share, 
  InstagramLogo,
  TwitterLogo,
  FacebookLogo,
  LinkedinLogo,
  Copy,
  Camera,
  Image as ImageIcon,
  Video,
  Sparkle,
  Heart,
  ChatCircle,
  PaperPlaneTilt as Send,
  CheckCircle,
  Trophy,
  MapPin,
  Star
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Hotel {
  id: string
  name: string
  location: string
  gymScore: number
  starRating: number
  description: string
  priceRange: string
  imageUrl: string
  equipment: string[]
  amenities: string[]
}

interface SocialPost {
  id: string
  hotelId: string
  platform: string
  content: string
  imageUrl?: string
  hashtags: string[]
  engagement: {
    likes: number
    shares: number
    comments: number
  }
  createdAt: string
}

interface SocialShareProps {
  hotel: Hotel
  onClose?: () => void
}

export function SocialShareComponent({ hotel, onClose }: SocialShareProps) {
  const [userPoints, setUserPoints] = useKV<number>('user-points', 0)
  const [socialPosts, setSocialPosts] = useKV<SocialPost[]>('social-posts', [])
  const [customContent, setCustomContent] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [showAdvanced, setShowAdvanced] = useState(false)

  const platforms = {
    instagram: {
      name: 'Instagram',
      icon: InstagramLogo,
      color: 'text-pink-500',
      maxLength: 2200,
      template: `Amazing gym at ${hotel.name} in ${hotel.location}! 🏋️‍♀️\n\nGym Score: ${hotel.gymScore}/5 ⭐\nEquipment: ${hotel.equipment.slice(0, 2).join(', ')}\n\n#GymResorts #HotelGym #FitnessTravel #${hotel.location.split(',')[0].replace(/\s+/g, '')} #Workout #FitnessMotivation`,
      hashtags: ['#GymResorts', '#HotelGym', '#FitnessTravel', '#Workout', '#FitnessMotivation']
    },
    twitter: {
      name: 'Twitter/X',
      icon: TwitterLogo,
      color: 'text-black',
      maxLength: 280,
      template: `🏋️‍♀️ Amazing gym at ${hotel.name}! Gym Score: ${hotel.gymScore}/5 ⭐ Perfect for fitness travelers! #GymResorts #FitnessTravel`,
      hashtags: ['#GymResorts', '#FitnessTravel', '#HotelGym']
    },
    facebook: {
      name: 'Facebook',
      icon: FacebookLogo,
      color: 'text-blue-600',
      maxLength: 63206,
      template: `🏨 Found an incredible hotel gym at ${hotel.name} in ${hotel.location}!\n\n✨ Gym Score: ${hotel.gymScore}/5 stars\n💪 Equipment: ${hotel.equipment.join(', ')}\n🏊‍♀️ Amenities: ${hotel.amenities.join(', ')}\n\nPerfect for maintaining your fitness routine while traveling! Check out more fitness-focused hotels on GymResorts.`,
      hashtags: ['#GymResorts', '#FitnessTravel', '#HotelGym', '#Travel']
    },
    linkedin: {
      name: 'LinkedIn',
      icon: LinkedinLogo,
      color: 'text-blue-700',
      maxLength: 3000,
      template: `Business travel doesn't mean compromising on fitness! 💼✈️\n\nJust discovered ${hotel.name} in ${hotel.location} - their gym scored ${hotel.gymScore}/5 on GymResorts. With equipment like ${hotel.equipment.slice(0, 3).join(', ')}, it's perfect for maintaining workout routines during business trips.\n\n#BusinessTravel #CorporateWellness #FitnessTravel #WorkLifeBalance`,
      hashtags: ['#BusinessTravel', '#CorporateWellness', '#FitnessTravel']
    }
  }

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform) 
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    )
  }

  const getShareContent = (platform: string) => {
    if (customContent.trim()) {
      return customContent
    }
    return platforms[platform as keyof typeof platforms]?.template || ''
  }

  const handleShare = async (platform: string) => {
    const content = getShareContent(platform)
    const platformInfo = platforms[platform as keyof typeof platforms]
    
    if (!content.trim()) {
      toast.error('Content ist erforderlich')
      return
    }

    // Simulate sharing process
    toast.info(`Teile auf ${platformInfo.name}...`)
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Create social post record
      const newPost: SocialPost = {
        id: Date.now().toString(),
        hotelId: hotel.id,
        platform: platform,
        content: content,
        imageUrl: hotel.imageUrl,
        hashtags: platformInfo.hashtags,
        engagement: {
          likes: Math.floor(Math.random() * 50) + 10,
          shares: Math.floor(Math.random() * 20) + 2,
          comments: Math.floor(Math.random() * 15) + 1
        },
        createdAt: new Date().toISOString()
      }
      
      setSocialPosts((prev) => [newPost, ...(prev || [])])
      
      // Award points based on platform
      const platformPoints = {
        instagram: 15,
        twitter: 10,
        facebook: 12,
        linkedin: 20
      }
      
      const points = platformPoints[platform as keyof typeof platformPoints] || 10
      setUserPoints((prev) => (prev || 0) + points)
      
      toast.success(`🎉 Erfolgreich auf ${platformInfo.name} geteilt! +${points} Punkte`)
      
      // Bonus for first time sharing on platform
      const isFirstTimeOnPlatform = !(socialPosts || []).some(post => post.platform === platform)
      if (isFirstTimeOnPlatform) {
        setTimeout(() => {
          setUserPoints((prev) => (prev || 0) + 25)
          toast.success(`🌟 First time ${platformInfo.name} share bonus! +25 Punkte`)
        }, 1000)
      }
      
    } catch (error) {
      toast.error(`Fehler beim Teilen auf ${platformInfo.name}`)
    }
  }

  const handleBulkShare = async () => {
    if (selectedPlatforms.length === 0) {
      toast.error('Wähle mindestens eine Plattform aus')
      return
    }

    toast.info(`Teile auf ${selectedPlatforms.length} Plattformen...`)
    
    for (const platform of selectedPlatforms) {
      await handleShare(platform)
      // Small delay between shares
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    
    // Bonus for multi-platform sharing
    if (selectedPlatforms.length >= 3) {
      setTimeout(() => {
        setUserPoints((prev) => (prev || 0) + 50)
        toast.success('🚀 Multi-Platform Share Bonus! +50 Punkte')
      }, 2000)
    }
  }

  const copyToClipboard = (platform: string) => {
    const content = getShareContent(platform)
    navigator.clipboard.writeText(content)
    toast.success('Content in Zwischenablage kopiert!')
  }

  const generateAIContent = async () => {
    toast.info('🤖 KI generiert Social Media Content...')
    
    try {
      // Simulate AI content generation
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const aiPrompts = [
        `🏋️‍♀️ Just discovered this hidden gem at ${hotel.name}! The gym exceeded all my expectations with a ${hotel.gymScore}/5 score. Perfect blend of ${hotel.equipment.slice(0, 2).join(' & ')} - exactly what every fitness traveler needs! ✨`,
        `Travel days = gym days! 💪 ${hotel.name} in ${hotel.location} proves you don't have to skip workouts while traveling. Their ${hotel.gymScore}/5 rated gym has everything: ${hotel.equipment.slice(0, 3).join(', ')}. Game changer! 🔥`,
        `Found my new favorite hotel gym! 🎯 ${hotel.name} scored ${hotel.gymScore}/5 on GymResorts and now I know why. The ${hotel.equipment[0]} setup is incredible and the ${hotel.amenities[0]} is pure luxury. Fitness travel goals! ⚡`
      ]
      
      const randomContent = aiPrompts[Math.floor(Math.random() * aiPrompts.length)]
      setCustomContent(randomContent)
      
      toast.success('✨ KI Content generiert!')
    } catch (error) {
      toast.error('KI Content Generation fehlgeschlagen')
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Hotel Preview */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <img 
              src={hotel.imageUrl} 
              alt={hotel.name}
              className="w-20 h-20 object-cover rounded-lg filter grayscale"
            />
            <div className="flex-1">
              <h3 className="font-semibold">{hotel.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin size={14} />
                {hotel.location}
                <span>•</span>
                <Star size={14} className="fill-primary text-primary" />
                {hotel.gymScore}
              </div>
              <div className="flex gap-1 mt-2">
                {hotel.equipment.slice(0, 3).map((equipment) => (
                  <Badge key={equipment} variant="outline" className="text-xs">
                    {equipment}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="quick" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="quick">Quick Share</TabsTrigger>
          <TabsTrigger value="custom">Custom Content</TabsTrigger>
          <TabsTrigger value="history">Share History</TabsTrigger>
        </TabsList>

        <TabsContent value="quick" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(platforms).map(([key, platform]) => {
              const Icon = platform.icon
              return (
                <Card key={key} className="hover:shadow-md transition-all cursor-pointer">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon size={20} className={platform.color} />
                          <span className="font-medium">{platform.name}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          +{key === 'linkedin' ? '20' : key === 'instagram' ? '15' : key === 'facebook' ? '12' : '10'} Punkte
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg max-h-20 overflow-hidden">
                        {platform.template.length > 100 
                          ? `${platform.template.substring(0, 100)}...` 
                          : platform.template
                        }
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleShare(key)}
                          className="flex-1"
                        >
                          <Share size={14} className="mr-1" />
                          Teilen
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => copyToClipboard(key)}
                        >
                          <Copy size={14} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="custom" className="space-y-6">
          {/* AI Content Generator */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkle size={20} className="text-primary" />
                KI Content Generator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Button onClick={generateAIContent} className="gap-2">
                  <Sparkle size={16} />
                  Content generieren
                </Button>
                <p className="text-sm text-muted-foreground flex items-center">
                  Lass KI den perfekten Social Media Post für dieses Hotel erstellen
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Custom Content Editor */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Content erstellen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Dein Content</label>
                <Textarea
                  placeholder="Schreibe deinen eigenen Social Media Post..."
                  value={customContent}
                  onChange={(e) => setCustomContent(e.target.value)}
                  rows={6}
                  className="resize-none"
                />
                <div className="text-xs text-muted-foreground">
                  {customContent.length} Zeichen
                </div>
              </div>

              {/* Platform Selection */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Plattformen auswählen</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {Object.entries(platforms).map(([key, platform]) => {
                    const Icon = platform.icon
                    const isSelected = selectedPlatforms.includes(key)
                    return (
                      <Button
                        key={key}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePlatformToggle(key)}
                        className="gap-2"
                      >
                        <Icon size={14} />
                        {platform.name}
                      </Button>
                    )
                  })}
                </div>
              </div>

              {/* Share Actions */}
              <div className="flex gap-3 pt-4">
                <Button 
                  onClick={handleBulkShare}
                  disabled={selectedPlatforms.length === 0 || !customContent.trim()}
                  className="flex-1 gap-2"
                >
                  <Send size={16} />
                  Auf {selectedPlatforms.length || 0} Plattformen teilen
                </Button>
                {selectedPlatforms.length >= 3 && (
                  <Badge variant="secondary" className="gap-1 px-3 py-1">
                    <Trophy size={12} />
                    +50 Bonus
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="space-y-4">
            {(socialPosts || []).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Share size={48} className="mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Noch keine Posts geteilt</h3>
                  <p className="text-muted-foreground">
                    Teile deine ersten Hotel-Entdeckungen und sammle Punkte!
                  </p>
                </CardContent>
              </Card>
            ) : (
              (socialPosts || []).map((post) => {
                const platform = platforms[post.platform as keyof typeof platforms]
                const Icon = platform?.icon || Share
                return (
                  <Card key={post.id}>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Icon size={16} className={platform?.color || 'text-muted-foreground'} />
                            <span className="font-medium">{platform?.name || post.platform}</span>
                            <Badge variant="outline" className="text-xs">
                              {new Date(post.createdAt).toLocaleDateString('de-DE')}
                            </Badge>
                          </div>
                          <CheckCircle size={16} className="text-green-500" />
                        </div>
                        
                        <p className="text-sm bg-muted/50 p-3 rounded-lg">
                          {post.content.length > 200 
                            ? `${post.content.substring(0, 200)}...`
                            : post.content
                          }
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex gap-4">
                            <div className="flex items-center gap-1">
                              <Heart size={12} />
                              {post.engagement.likes}
                            </div>
                            <div className="flex items-center gap-1">
                              <Share size={12} />
                              {post.engagement.shares}
                            </div>
                            <div className="flex items-center gap-1">
                              <ChatCircle size={12} />
                              {post.engagement.comments}
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {post.hashtags.slice(0, 3).map((hashtag) => (
                              <span key={hashtag} className="text-primary">
                                {hashtag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}