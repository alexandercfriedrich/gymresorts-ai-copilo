import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { 
  Star, 
  Heart, 
  ChatCircle as MessageCircle, 
  Trophy,
  ThumbsUp,
  Camera,
  MapPin,
  Clock,
  Users,
  PencilSimple as Edit
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Review {
  id: string
  userId: string
  hotelId: string
  username: string
  userAvatar: string
  userLevel: number
  gymRating: number
  equipmentRating: number
  cleanlinessRating: number
  spaceRating: number
  title: string
  content: string
  workoutType: string
  equipmentUsed: string[]
  visitDate: string
  likes: number
  isVerified: boolean
  images: string[]
  createdAt: string
}

interface Hotel {
  id: string
  name: string
  location: string
  gymScore: number
  starRating: number
  description: string
}

export function HotelReviewsComponent({ hotel }: { hotel: Hotel }) {
  const [reviews, setReviews] = useKV<Review[]>(`reviews-${hotel.id}`, [])
  const [showAddReview, setShowAddReview] = useState(false)
  const [userPoints, setUserPoints] = useKV<number>('user-points', 0)
  const [newReview, setNewReview] = useState({
    title: '',
    content: '',
    gymRating: 5,
    equipmentRating: 5,
    cleanlinessRating: 5,
    spaceRating: 5,
    workoutType: '',
    equipmentUsed: [] as string[]
  })

  // Mock reviews if none exist
  useState(() => {
    if ((reviews || []).length === 0) {
      const mockReviews: Review[] = [
        {
          id: '1',
          userId: 'user1',
          hotelId: hotel.id,
          username: 'FitnessProMax',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
          userLevel: 12,
          gymRating: 4.8,
          equipmentRating: 4.9,
          cleanlinessRating: 4.7,
          spaceRating: 4.6,
          title: 'Außergewöhnliches Hotel-Gym!',
          content: 'Dieses Gym hat mich wirklich beeindruckt. Die Technogym-Geräte sind alle neueste Generation und perfekt gewartet. Besonders die freien Gewichte und die funktionale Trainingszone sind top. Das Personal ist sehr hilfsbereit und das Gym war nie überfüllt.',
          workoutType: 'Krafttraining',
          equipmentUsed: ['Technogym', 'Free Weights', 'Functional Zone'],
          visitDate: '2024-01-15',
          likes: 23,
          isVerified: true,
          images: ['https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=300&h=200&fit=crop'],
          createdAt: '2024-01-16'
        },
        {
          id: '2',
          userId: 'user2',
          hotelId: hotel.id,
          username: 'YogaMaster_Berlin',
          userAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b7c3?w=100&h=100&fit=crop&crop=face',
          userLevel: 8,
          gymRating: 4.4,
          equipmentRating: 4.2,
          cleanlinessRating: 4.8,
          spaceRating: 4.3,
          title: 'Perfekt für Yoga und Stretching',
          content: 'Das Yoga-Studio mit Blick über die Stadt ist traumhaft. Ausreichend Matten und Props verfügbar. Die Morning-Yoga-Klassen sind sehr zu empfehlen. Einziger Minuspunkt: könnte etwas größer sein.',
          workoutType: 'Yoga',
          equipmentUsed: ['Yoga Studio', 'Mats', 'Props'],
          visitDate: '2024-01-10',
          likes: 15,
          isVerified: false,
          images: [],
          createdAt: '2024-01-11'
        },
        {
          id: '3',
          userId: 'user3',
          hotelId: hotel.id,
          username: 'BusinessTraveler2024',
          userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
          userLevel: 5,
          gymRating: 4.6,
          equipmentRating: 4.5,
          cleanlinessRating: 4.9,
          spaceRating: 4.4,
          title: 'Ideal für Geschäftsreisende',
          content: 'Als häufiger Geschäftsreisender schätze ich den 24/7 Zugang enorm. Kompakt aber vollständig ausgestattet. Cardio-Geräte mit Entertainment-System und schnellem WLAN. Handtücher und Wasser inklusive.',
          workoutType: 'Cardio',
          equipmentUsed: ['Cardio Zone', 'Treadmill', 'Entertainment System'],
          visitDate: '2024-01-08',
          likes: 8,
          isVerified: true,
          images: [],
          createdAt: '2024-01-09'
        }
      ]
      setReviews(mockReviews)
    }
  })

  const handleAddReview = () => {
    if (!newReview.title || !newReview.content) {
      toast.error('Titel und Bewertung sind erforderlich')
      return
    }

    const review: Review = {
      id: Date.now().toString(),
      userId: 'current-user',
      hotelId: hotel.id,
      username: 'FitnessExplorer',
      userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
      userLevel: 3,
      gymRating: newReview.gymRating,
      equipmentRating: newReview.equipmentRating,
      cleanlinessRating: newReview.cleanlinessRating,
      spaceRating: newReview.spaceRating,
      title: newReview.title,
      content: newReview.content,
      workoutType: newReview.workoutType,
      equipmentUsed: newReview.equipmentUsed,
      visitDate: new Date().toISOString().split('T')[0],
      likes: 0,
      isVerified: false,
      images: [],
      createdAt: new Date().toISOString().split('T')[0]
    }

    setReviews((prev) => [review, ...(prev || [])])
    
    // Award points for review
    setUserPoints((prev) => (prev || 0) + 50)
    toast.success('🎉 Review hinzugefügt! +50 Punkte')
    
    // Reset form
    setNewReview({
      title: '',
      content: '',
      gymRating: 5,
      equipmentRating: 5,
      cleanlinessRating: 5,
      spaceRating: 5,
      workoutType: '',
      equipmentUsed: []
    })
    setShowAddReview(false)
  }

  const handleLikeReview = (reviewId: string) => {
    setReviews((prev) => 
      (prev || []).map(review => 
        review.id === reviewId 
          ? { ...review, likes: review.likes + 1 }
          : review
      )
    )
    toast.success('👍 Review geliked!')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getOverallRating = (review: Review) => {
    return ((review.gymRating + review.equipmentRating + review.cleanlinessRating + review.spaceRating) / 4).toFixed(1)
  }

  const workoutTypes = ['Krafttraining', 'Cardio', 'Yoga', 'Pilates', 'CrossFit', 'HIIT', 'Functional Training', 'Boxing']

  return (
    <div className="space-y-6">
      {/* Reviews Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">Gym Reviews</h3>
          <p className="text-sm text-muted-foreground">
            {(reviews || []).length} Reviews • Durchschnitt: {hotel.gymScore}/5 ⭐
          </p>
        </div>
        
        <Dialog open={showAddReview} onOpenChange={setShowAddReview}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Edit size={16} />
              Review schreiben
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Review für {hotel.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Review Titel</label>
                  <input
                    type="text"
                    placeholder="z.B. 'Fantastisches Gym mit top Equipment'"
                    value={newReview.title}
                    onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Deine Bewertung</label>
                  <Textarea
                    placeholder="Beschreibe deine Erfahrung mit dem Hotel-Gym..."
                    value={newReview.content}
                    onChange={(e) => setNewReview(prev => ({ ...prev, content: e.target.value }))}
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Workout Art</label>
                    <select
                      value={newReview.workoutType}
                      onChange={(e) => setNewReview(prev => ({ ...prev, workoutType: e.target.value }))}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Wähle Workout Art</option>
                      {workoutTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Rating Sliders */}
                <div className="space-y-4">
                  <h4 className="font-medium">Detaillierte Bewertung</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm">Gym Gesamt</label>
                        <span className="text-sm font-medium">{newReview.gymRating}/5</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.1"
                        value={newReview.gymRating}
                        onChange={(e) => setNewReview(prev => ({ ...prev, gymRating: parseFloat(e.target.value) }))}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm">Equipment</label>
                        <span className="text-sm font-medium">{newReview.equipmentRating}/5</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.1"
                        value={newReview.equipmentRating}
                        onChange={(e) => setNewReview(prev => ({ ...prev, equipmentRating: parseFloat(e.target.value) }))}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm">Sauberkeit</label>
                        <span className="text-sm font-medium">{newReview.cleanlinessRating}/5</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.1"
                        value={newReview.cleanlinessRating}
                        onChange={(e) => setNewReview(prev => ({ ...prev, cleanlinessRating: parseFloat(e.target.value) }))}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <label className="text-sm">Platz & Layout</label>
                        <span className="text-sm font-medium">{newReview.spaceRating}/5</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.1"
                        value={newReview.spaceRating}
                        onChange={(e) => setNewReview(prev => ({ ...prev, spaceRating: parseFloat(e.target.value) }))}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button onClick={handleAddReview} className="flex-1">
                    Review veröffentlichen
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddReview(false)}>
                    Abbrechen
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Separator />

      {/* Reviews List */}
      <div className="space-y-6">
        {(reviews || []).map((review) => (
          <Card key={review.id} className="overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={review.userAvatar} alt={review.username} />
                    <AvatarFallback>{review.username[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{review.username}</h4>
                      {review.isVerified && (
                        <Badge variant="secondary" className="text-xs gap-1">
                          <Star size={10} className="fill-primary text-primary" />
                          Verifiziert
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs gap-1">
                        <Trophy size={10} />
                        Level {review.userLevel}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock size={12} />
                      {formatDate(review.createdAt)}
                      <span>•</span>
                      <MapPin size={12} />
                      Besuch: {formatDate(review.visitDate)}
                      {review.workoutType && (
                        <>
                          <span>•</span>
                          <Badge variant="outline" className="text-xs">
                            {review.workoutType}
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <Star size={16} className="fill-primary text-primary" />
                    <span className="font-semibold">{getOverallRating(review)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Gesamt</p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div>
                <h5 className="font-medium mb-2">{review.title}</h5>
                <p className="text-sm text-muted-foreground leading-relaxed">{review.content}</p>
              </div>

              {/* Detailed Ratings */}
              <div className="grid grid-cols-4 gap-4 py-3 px-4 bg-muted/30 rounded-lg">
                <div className="text-center">
                  <p className="text-lg font-semibold">{review.gymRating}</p>
                  <p className="text-xs text-muted-foreground">Gym</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold">{review.equipmentRating}</p>
                  <p className="text-xs text-muted-foreground">Equipment</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold">{review.cleanlinessRating}</p>
                  <p className="text-xs text-muted-foreground">Sauberkeit</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold">{review.spaceRating}</p>
                  <p className="text-xs text-muted-foreground">Platz</p>
                </div>
              </div>

              {/* Equipment Used */}
              {review.equipmentUsed.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Genutztes Equipment
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {review.equipmentUsed.map((equipment) => (
                      <Badge key={equipment} variant="outline" className="text-xs">
                        {equipment}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Images */}
              {review.images.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Fotos
                  </p>
                  <div className="flex gap-2">
                    {review.images.map((image, idx) => (
                      <img
                        key={idx}
                        src={image}
                        alt={`Review Foto ${idx + 1}`}
                        className="w-20 h-20 object-cover rounded-lg border filter grayscale"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLikeReview(review.id)}
                    className="gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <ThumbsUp size={14} />
                    {review.likes} Likes
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-muted-foreground hover:text-foreground"
                  >
                    <MessageCircle size={14} />
                    Antworten
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-muted-foreground hover:text-foreground"
                >
                  <Heart size={14} />
                  Speichern
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}