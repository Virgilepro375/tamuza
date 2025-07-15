
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Star, MessageCircle, ThumbsUp, Filter } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useReviews } from '@/hooks/useReviews';

export function RestaurantReviews() {
  const { id } = useParams();
  const { reviews, loading, submitResponse } = useReviews(id);
  const [selectedReview, setSelectedReview] = useState<typeof reviews[0] | null>(null);
  const [filterRating, setFilterRating] = useState('all');
  const [responseText, setResponseText] = useState('');

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des avis...</p>
        </div>
      </div>
    );
  }

  const filteredReviews = reviews.filter(review => 
    filterRating === 'all' || review.rating.toString() === filterRating
  );

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
    rating,
    count: reviews.filter(review => review.rating === rating).length,
    percentage: reviews.length > 0 
      ? (reviews.filter(review => review.rating === rating).length / reviews.length) * 100 
      : 0
  }));

  const handleSubmitResponse = async (reviewId: string) => {
    if (!responseText.trim()) return;
    
    await submitResponse(reviewId, responseText);
    setResponseText('');
    setSelectedReview(null);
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

      {reviews.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Aucun avis pour le moment</p>
        </div>
      ) : (
        <>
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
                      <h3 className="font-semibold">
                        {review.profiles?.first_name || 'Client'} {review.profiles?.last_name || ''}
                      </h3>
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
                          {new Date(review.created_at).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    </div>
                    {!review.restaurant_response && (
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
                                {review.profiles?.first_name || 'Client'} • {new Date(review.created_at).toLocaleDateString('fr-FR')}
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
                              <Button variant="outline" onClick={() => setSelectedReview(null)}>
                                Annuler
                              </Button>
                              <Button onClick={() => handleSubmitResponse(review.id)}>
                                Envoyer
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>

                  {review.comment && (
                    <p className="text-gray-700 mb-4">{review.comment}</p>
                  )}

                  {review.restaurant_response && (
                    <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                      <h4 className="font-semibold text-blue-800 mb-2">Réponse du restaurant :</h4>
                      <p className="text-blue-700">{review.restaurant_response}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
