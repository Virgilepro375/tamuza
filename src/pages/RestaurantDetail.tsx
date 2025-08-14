import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, Clock, MapPin, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { Restaurant, MenuItem } from '@/types';
import { useCart } from '@/hooks/useCart';
import { usePublicMenuItems } from '@/hooks/usePublicMenuItems';
import { useLanguage } from '@/hooks/useLanguage';
import { toast } from 'sonner';

const RestaurantDetail = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const { 
    addToCart, 
    removeFromCart, 
    getCartItemsCount, 
    getCartTotal, 
    getItemQuantity 
  } = useCart();
  
  const [selectedCategory, setSelectedCategory] = useState('');
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categoryById, setCategoryById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const { menuItems, loading: menuLoading, error: menuError } = usePublicMenuItems(id || '');

  useEffect(() => {
    if (id) {
      fetchRestaurantData();
    }
  }, [id]);

  useEffect(() => {
    if (menuItems.length > 0) {
      fetchMenuCategories();
    }
  }, [menuItems]);

  const fetchRestaurantData = async () => {
    try {
      setLoading(true);
      
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants_public')
        .select('*')
        .eq('id', id)
        .single();

      if (restaurantError) {
        console.error('Error fetching restaurant:', restaurantError);
        return;
      }

      setRestaurant(restaurantData);
    } catch (error) {
      console.error('Error in fetchRestaurantData:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuCategories = async () => {
    try {
      console.log('Fetching menu categories for restaurant:', id);
      
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('restaurant_menu_categories')
        .select('*')
        .eq('restaurant_id', id)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (categoriesError) {
        console.error('Error fetching menu categories:', categoriesError);
        return;
      }

      const categoryMap: Record<string, string> = {};
      categoriesData?.forEach(category => {
        categoryMap[category.id] = category.name;
      });
      
      setCategoryById(categoryMap);
      console.log('Categories fetched:', categoriesData?.length || 0, 'categories');
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAddToCart = (item: MenuItem) => {
    if (!restaurant) return;
    
    addToCart(item, restaurant.name, restaurant.id);
    toast.success(`${item.name} ${t('restaurant.addedToCart')}`);
  };

  const handleRemoveFromCart = (item: MenuItem) => {
    removeFromCart(item.id);
    toast.success(`${item.name} ${t('restaurant.removedFromCart')}`);
  };

  const menuCategories = menuItems.reduce((acc, item) => {
    const categoryName = item.restaurant_category_id 
      ? categoryById[item.restaurant_category_id] ?? 'Autres' 
      : 'Autres';
    
    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }
    acc[categoryName].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  const categoryNames = Object.keys(menuCategories);

  useEffect(() => {
    if (categoryNames.length > 0) {
      const firstCategory = categoryNames[0];
      if (!selectedCategory || !categoryNames.includes(selectedCategory)) {
        setSelectedCategory(firstCategory);
        console.log('Setting default category:', firstCategory);
      }
    }
  }, [categoryNames, selectedCategory]);

  if (loading || menuLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">{t('common.loading')}</h2>
          <p className="text-gray-600">{t('restaurant.loadingInfo')}</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">{t('restaurant.notFound')}</h2>
          <p className="text-gray-600 mb-4">{t('restaurant.notFoundDesc')}</p>
          <Link to="/">
            <Button>{t('restaurant.backToHome')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (menuError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">{t('common.error')}</h2>
          <p className="text-gray-600 mb-4">{menuError}</p>
          <Link to="/">
            <Button>{t('restaurant.backToHome')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link to="/">
                <Button variant="outline" className="mr-4">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('common.back')}
                </Button>
              </Link>
            </div>
            {getCartItemsCount() > 0 && (
              <Link to="/cart">
                <Button className="bg-delivery-orange hover:bg-delivery-orange-hover">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {t('common.cart')} ({getCartItemsCount()}) - {getCartTotal().toLocaleString()} {t('common.fcfa')}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Restaurant Image - Full Width */}
      <div className="bg-white">
        <div className="w-full h-64 lg:h-80">
          <img 
            src={restaurant.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'} 
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
              <p className="text-gray-600 mb-4">{restaurant.description || t('restaurant.qualityRestaurant')}</p>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                  <span>4.5</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-gray-400 mr-1" />
                  <span>{restaurant.delivery_time || 30} {t('common.min')}</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                  <span className="text-sm">{restaurant.address}</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <Badge variant="secondary">
                  {t('restaurant.delivery')} {restaurant.delivery_fee?.toLocaleString()} {t('common.fcfa')}
                </Badge>
                <Badge variant="outline">
                  {t('restaurant.minOrder')} {restaurant.minimum_order?.toLocaleString()} {t('common.fcfa')}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {categoryNames.length > 0 ? (
          <Tabs 
            value={selectedCategory} 
            onValueChange={setSelectedCategory}
            className="w-full"
          >
            <TabsList className="grid w-full mb-8" style={{ gridTemplateColumns: `repeat(${categoryNames.length}, 1fr)` }}>
              {categoryNames.map((category) => (
                <TabsTrigger key={category} value={category}>
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>

            {categoryNames.map((category) => (
              <TabsContent key={category} value={category}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {menuCategories[category].map((item) => {
                    const quantity = getItemQuantity(item.id);
                    return (
                      <Card key={item.id} className="overflow-hidden">
                        <div className="h-48 bg-gray-200">
                          <img 
                            src={item.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                          <p className="text-gray-600 text-sm mb-3">{item.description || t('restaurant.deliciousDish')}</p>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-delivery-orange">
                              {item.price.toLocaleString()} {t('common.fcfa')}
                            </span>
                            <div className="flex items-center space-x-2">
                              {quantity > 0 && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleRemoveFromCart(item)}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </Button>
                                  <span className="font-medium">{quantity}</span>
                                </>
                              )}
                              <Button
                                size="sm"
                                className="bg-delivery-orange hover:bg-delivery-orange-hover"
                                onClick={() => handleAddToCart(item)}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          <div className="text-center py-20">
            <h2 className="text-2xl font-semibold mb-4">{t('restaurant.menuInPreparation')}</h2>
            <p className="text-gray-600">{t('restaurant.menuInPreparationDesc')}</p>
          </div>
        )}
      </div>

      {/* Floating Cart Summary */}
      {getCartItemsCount() > 0 && (
        <div className="fixed bottom-4 right-4">
          <Link to="/cart">
            <Button className="bg-delivery-orange hover:bg-delivery-orange-hover shadow-lg">
              <ShoppingCart className="h-4 w-4 mr-2" />
              {getCartItemsCount()} {t('common.articles')} - {getCartTotal().toLocaleString()} {t('common.fcfa')}
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
