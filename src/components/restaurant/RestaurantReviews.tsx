
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Star, MessageCircle, ThumbsUp, Filter } from 'lucide-react';

const reviews = [
  {
    id: 1,
    customer: 'Jean Dupont',
    rating: 5,
    comment: 'Excellent service et nourriture délicieuse ! Je recommande vivement ce restaurant.',
    date: '2024-01-15',
    order: '#1234',
    response: null,
    helpful: 12
  },
  {
    id: 2,
    customer: 'Marie Martin',
    rating: 4,
    comment: 'Très bon repas, livraison rapide. Seul petit bémol, la pizza était un peu froide à l\'arrivée.',
    date: '2024-01-14',
    order: '#1235',
    response: 'Merci pour votre retour ! Nous travaillons à améliorer notre service de livraison.',
    helpful: 8
  },
  {
    id: 3,
    customer: 'Pierre Durand',
    rating: 3,
    comment: 'Correct sans plus. Les portions pourraient être plus généreuses pour le prix.',
    date: '2024-01-13',
    order: '#1236',
    response: null,
    helpful: 5
  },
  {
    id: 4,
    customer: 'Sophie Leblanc',
    rating: 5,
    comment: 'Parfait ! Qualité au rendez-vous et service client excellent.',
    date: '2024-01-12',
    order: '#1237',
    response: 'Merci beaucoup pour ce retour positif !',
    helpful: 15
  }
];

const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
  rating,
  count: reviews.filter(review => review.rating === rating).length,
  percentage: (reviews.filter(review => review.rating === rating).length / reviews.length) * 100
}));

export function RestaurantReviews() {
  const [selectedReview, setSelectedReview] = useState<typeof reviews[0] | null>(null);
  const [filterRating, setFilterRating] = useState('all');
  const [responseText, setResponseText] = useState('');

  const filteredReviews = reviews.filter(review => 
    filterRating === 'all' || review.rating.toString() === filterRating
  );

  const handleSubmitResponse = (reviewId: number) => {
    // Handle response submission
    setResponseText('');
    setSelectedReview(null);
    console.log('Response submitted for review:', reviewId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Avis Clients</h2>
          <p className="text-gray-600">Gérez la réputation de votre restaurant</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <select 
            value={filterRating} 
            onChange={(e) => setFilterRating(e.target.value)}
            className="border rounded px-3 py-1"
          >
            <option value="all">Toutes les notes</option>
            <option value="5">5 étoiles</option>
            <option value="4">4 étoiles</option>
            <option value="3">3 étoiles</option>
            <option value="2">2 étoiles</option>
            <option value="1">1 étoile</option>
          </select>
        </div>
      </div>

      {/* Rating Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Note moyenne</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold">{averageRating.toFixed(1)}</div>
              <div>
                <div className="flex text-yellow-400 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-5 w-5 ${i < Math.floor(averageRating) ? 'fill-current' : ''}`} 
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-600">{reviews.length} avis</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Répartition des notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ratingDistribution.reverse().map((item) => (
                <div key={item.rating} className="flex items-center gap-2">
                  <span className="text-sm w-8">{item.rating}★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <span className="text-sm w-8">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <Card key={review.id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold">{review.customer}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < review.rating ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">
                      {review.date} • Commande {review.order}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    <ThumbsUp className="h-3 w-3 mr-1" />
                    {review.helpful}
                  </Badge>
                  {!review.response && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Répondre
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Répondre à l'avis</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-50 rounded">
                            <div className="flex text-yellow-400 mb-2">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-4 w-4 ${i < review.rating ? 'fill-current' : ''}`} 
                                />
                              ))}
                            </div>
                            <p className="text-sm">{review.comment}</p>
                            <p className="text-xs text-gray-600 mt-2">
                              {review.customer} • {review.date}
                            </p>
                          </div>
                          <div>
                            <Textarea
                              placeholder="Écrivez votre réponse..."
                              value={responseText}
                              onChange={(e) => setResponseText(e.target.value)}
                              rows={4}
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline">Annuler</Button>
                            <Button onClick={() => handleSubmitResponse(review.id)}>
                              Envoyer
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </div>

              <p className="text-gray-700 mb-4">{review.comment}</p>

              {review.response && (
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                  <h4 className="font-semibold text-blue-800 mb-2">Réponse du restaurant :</h4>
                  <p className="text-blue-700">{review.response}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
