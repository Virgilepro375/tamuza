import { Hero } from '@/components/Hero';
import { RestaurantFilters } from '@/components/RestaurantFilters';
import { RestaurantCard } from '@/components/RestaurantCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/Footer';

export default function Index() {
  const navigate = useNavigate();
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean | null>(null);
  
  const { restaurants, isLoading } = useRestaurants({
    categoryId: categoryFilter === 'all' ? undefined : categoryFilter,
    searchTerm: searchTerm || undefined,
    isOpen: isOpen,
    limit: 3
  });

  const handleSeeAllRestaurants = () => {
    navigate('/restaurants');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Hero />
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Hero />
      
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Restaurants en vedette
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Découvrez nos restaurants partenaires les plus populaires
            </p>
          </div>

          <RestaurantFilters
            onCategoryChange={setCategoryFilter}
            onSearchChange={setSearchTerm}
            onOpenStatusChange={setIsOpen}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>

          {restaurants.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                Aucun restaurant ne correspond à vos critères
              </p>
            </div>
          )}

          <div className="text-center">
            <Button 
              onClick={handleSeeAllRestaurants}
              variant="outline"
              size="lg"
            >
              Voir tous les restaurants
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Pourquoi nous choisir ?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Nous nous engageons à vous offrir la meilleure expérience de livraison
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Livraison rapide</h3>
              <p className="text-gray-600">
                Recevez vos plats chauds en moins de 30 minutes
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Restaurants de qualité</h3>
              <p className="text-gray-600">
                Nos partenaires sont sélectionnés pour leur excellence
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-delivery-orange rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Service 24/7</h3>
              <p className="text-gray-600">
                Commandez à tout moment, nous sommes toujours là
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
