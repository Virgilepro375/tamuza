
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import { RestaurantFormSidebar } from '@/components/RestaurantFormSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
  description: string | null;
}

const CreateRestaurant = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('basic');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    address: '',
    phone: '',
    email: '',
    description: '',
    image_url: '',
    delivery_fee: '2.50',
    minimum_order: '15.00',
    delivery_time: '30',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Erreur lors du chargement des catégories');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Vous devez être connecté pour créer un restaurant');
      return;
    }

    setLoading(true);
    try {
      const restaurantData = {
        ...formData,
        owner_id: user.id,
        delivery_fee: parseFloat(formData.delivery_fee),
        minimum_order: parseFloat(formData.minimum_order),
        delivery_time: parseInt(formData.delivery_time),
        is_open: true
      };

      const { data, error } = await supabase
        .from('restaurants')
        .insert([restaurantData])
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Restaurant created successfully:', data);
      toast.success('Restaurant créé avec succès !');
      navigate(`/restaurant-dashboard/${data.id}`);
    } catch (error) {
      console.error('Error creating restaurant:', error);
      toast.error('Erreur lors de la création du restaurant. Vérifiez que tous les champs requis sont remplis.');
    } finally {
      setLoading(false);
    }
  };

  const renderBasicInfo = () => (
    <Card>
      <CardHeader>
        <CardTitle>Informations de base</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="name">Nom du restaurant *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Mon Restaurant"
            required
          />
        </div>
        
        <div>
          <Label htmlFor="category">Catégorie *</Label>
          <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Choisir une catégorie" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="address">Adresse *</Label>
          <Input
            id="address"
            value={formData.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            placeholder="123 Rue de la Paix, Yaoundé"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="+237 6XX XXX XXX"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="contact@monrestaurant.com"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Décrivez votre restaurant..."
            rows={3}
          />
        </div>

        <div>
          <Label htmlFor="image_url">URL de l'image</Label>
          <Input
            id="image_url"
            value={formData.image_url}
            onChange={(e) => handleInputChange('image_url', e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label htmlFor="delivery_fee">Frais de livraison (FCFA)</Label>
            <Input
              id="delivery_fee"
              type="number"
              step="0.01"
              value={formData.delivery_fee}
              onChange={(e) => handleInputChange('delivery_fee', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="minimum_order">Commande minimum (FCFA)</Label>
            <Input
              id="minimum_order"
              type="number"
              step="0.01"
              value={formData.minimum_order}
              onChange={(e) => handleInputChange('minimum_order', e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="delivery_time">Temps de livraison (min)</Label>
            <Input
              id="delivery_time"
              type="number"
              value={formData.delivery_time}
              onChange={(e) => handleInputChange('delivery_time', e.target.value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'basic':
        return renderBasicInfo();
      case 'menu':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Menu</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Configuration du menu (à implémenter)</p>
            </CardContent>
          </Card>
        );
      default:
        return renderBasicInfo();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarProvider>
        <div className="flex w-full">
          <RestaurantFormSidebar 
            activeSection={activeSection}
            onSectionChange={setActiveSection}
          />
          
          <main className="flex-1 p-6">
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <h1 className="text-3xl font-bold">Créer votre restaurant</h1>
                <p className="text-gray-600">Configurez votre restaurant pour commencer à recevoir des commandes</p>
              </div>

              <form onSubmit={handleSubmit}>
                {renderContent()}
                
                <div className="mt-6 flex justify-end space-x-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/')}
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || !formData.name || !formData.address || !formData.category_id}
                    className="bg-delivery-orange hover:bg-delivery-orange-hover"
                  >
                    {loading ? 'Création...' : 'Créer le restaurant'}
                  </Button>
                </div>
              </form>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default CreateRestaurant;
