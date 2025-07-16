
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, MessageSquare, Send, User } from 'lucide-react';
import { useReviews } from '@/hooks/useReviews';
import { useParams } from 'react-router-dom';

export function RestaurantReviews() {
  const { id: restaurantId } = useParams();
  const { reviews, loading, submitResponse } = useReviews(restaurantId);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [submittingResponse, setSubmittingResponse] = useState<string | null>(null);

  const handleResponseChange = (reviewId: string, value: string) => {
    setResponses(prev => ({ ...prev, [reviewId]: value }));
  };

  const handleSubmitResponse = async (reviewId: string) => {
    const response = responses[reviewId];
    if (!response?.trim()) return;

    setSubmittingResponse(reviewId);
    try {
      await submitResponse(reviewId, response);
      setResponses(prev => ({ ...prev, [reviewId]: '' }));
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la réponse:', error);
    } finally {
      setSubmittingResponse(null);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-delivery-orange mx-auto"></div>
          <p className="mt-2 text-gray-600">Chargement des avis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header avec statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
            <Star className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAverageRating()}/5</div>
            <p className="text-xs text-muted-foreground">
              Basé sur {reviews.length} avis
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total avis</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reviews.length}</div>
            <p className="text-xs text-muted-foreground">
              Avis clients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Réponses</CardTitle>
            <Send className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reviews.filter(r => r.restaurant_response).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Réponses données
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Liste des avis */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Avis clients</h3>
        
        {reviews.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun avis pour le moment</h3>
              <p className="text-gray-600">
                Les avis de vos clients apparaîtront ici une fois qu'ils auront évalué votre restaurant.
              </p>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">
                        {review.profiles?.first_name && review.profiles?.last_name
                          ? `${review.profiles.first_name} ${review.profiles.last_name}`
                          : 'Client anonyme'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {new Date(review.created_at).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {renderStars(review.rating)}
                    <span className="ml-1">{review.rating}/5</span>
                  </Badge>
                </div>

                {review.comment && (
                  <div className="mb-4">
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                )}

                {/* Réponse du restaurant */}
                {review.restaurant_response ? (
                  <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mt-4">
                    <div className="flex items-start">
                      <div>
                        <h5 className="font-medium text-blue-900">Réponse du restaurant</h5>
                        <p className="text-blue-700 mt-1">{review.restaurant_response}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <h5 className="font-medium">Répondre à cet avis</h5>
                    <Textarea
                      placeholder="Rédigez votre réponse..."
                      value={responses[review.id] || ''}
                      onChange={(e) => handleResponseChange(review.id, e.target.value)}
                      rows={3}
                    />
                    <Button
                      onClick={() => handleSubmitResponse(review.id)}
                      disabled={!responses[review.id]?.trim() || submittingResponse === review.id}
                      size="sm"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {submittingResponse === review.id ? 'Envoi...' : 'Envoyer la réponse'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
