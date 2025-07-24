
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useCategories } from '@/hooks/useCategories';
import { RestaurantCard } from '@/components/RestaurantCard';
import { RestaurantFilters } from '@/components/RestaurantFilters';
import { useLanguage } from '@/hooks/useLanguage';

const Restaurants = () => {
  const { restaurants, loading } = useRestaurants();
  const { categories } = useCategories();
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const filteredRestaurants = selectedCategory
    ? restaurants.filter(restaurant => restaurant.category_id === selectedCategory)
    : restaurants;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('restaurants.backToHome')}
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('restaurants.title')}</h1>
            <p className="text-gray-600">Découvrez nos restaurants partenaires</p>
          </div>
        </div>

        {/* Filtres */}
        <div className="mb-8">
          <RestaurantFilters
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />
        </div>

        {/* Liste des restaurants */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredRestaurants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t('restaurants.noRestaurants')}
            </h3>
            <p className="text-gray-600 mb-4">{t('restaurants.noRestaurantsDesc')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Restaurants;
