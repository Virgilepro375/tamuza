
import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from './ImageUpload';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
}

interface SimpleRestaurantFormProps {
  categories: Category[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const SimpleRestaurantForm = ({ 
  categories, 
  onSuccess, 
  onCancel 
}: SimpleRestaurantFormProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    address: '',
    phone: '',
    email: '',
    description: '',
    image_url: '',
    delivery_fee: '2500',
    minimum_order: '15000',
    delivery_time: '30',
  });

  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleImageChange = useCallback((imageUrl: string) => {
    console.log('Image URL changed:', imageUrl);
    setFormData(prev => ({ ...prev, image_url: imageUrl }));
  }, []);

  const validateForm = () => {
    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push('Le nom du restaurant est requis');
    }

    if (!formData.address.trim()) {
      errors.push('L\'adresse est requise');
    }

    if (!formData.category_id) {
      errors.push('Veuillez sélectionner une catégorie');
    }

    // Validation des champs numériques
    const deliveryFee = parseFloat(formData.delivery_fee);
    if (isNaN(deliveryFee) || deliveryFee < 0) {
      errors.push('Les frais de livraison doivent être un nombre positif');
    }

    const minimumOrder = parseFloat(formData.minimum_order);
    if (isNaN(minimumOrder) || minimumOrder < 0) {
      errors.push('La commande minimum doit être un nombre positif');
    }

    const deliveryTime = parseInt(formData.delivery_time);
    if (isNaN(deliveryTime) || deliveryTime < 0) {
      errors.push('Le temps de livraison doit être un nombre positif');
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== SIMPLE FORM SUBMISSION START ===');
    console.log('Form data:', formData);

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      console.log('Validation failed:', validationErrors);
      toast.error(validationErrors.join(', '));
      return;
    }

    setLoading(true);

    try {
      // Insertion directe dans la table restaurants
      const { data, error } = await supabase
        .from('restaurants')
        .insert({
          name: formData.name.trim(),
          category_id: formData.category_id || null,
          address: formData.address.trim(),
          phone: formData.phone.trim() || null,
          email: formData.email.trim() || null,
          description: formData.description.trim() || null,
          image_url: formData.image_url || null,
          delivery_fee: parseFloat(formData.delivery_fee),
          minimum_order: parseFloat(formData.minimum_order),
          delivery_time: parseInt(formData.delivery_time),
          is_open: true,
        })
        .select();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      console.log('Restaurant created successfully:', data);
      
      toast.success('Restaurant créé avec succès !');
      onSuccess?.();
      
    } catch (error: any) {
      console.error('=== SIMPLE FORM SUBMISSION ERROR ===');
      console.error('Error details:', error);
      
      toast.error(error.message || 'Erreur lors de la création du restaurant');
    } finally {
      setLoading(false);
      console.log('=== SIMPLE FORM SUBMISSION END ===');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Créer un nouveau restaurant</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Nom du restaurant *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Ex: Pizza Palace"
              required
            />
          </div>

          <div>
            <Label htmlFor="address">Adresse *</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Ex: 123 Rue de la Paix, Libreville"
              required
            />
          </div>

          <div>
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Ex: +241 01 23 45 67"
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Ex: contact@pizzapalace.ga"
            />
          </div>

          <div>
            <Label htmlFor="category">Catégorie *</Label>
            <Select value={formData.category_id} onValueChange={(value) => handleInputChange('category_id', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <Label>Image du restaurant</Label>
            <ImageUpload
              value={formData.image_url}
              onChange={handleImageChange}
              placeholder="Téléchargez une image du restaurant"
              bucketName="restaurant-images"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="delivery_fee">Frais de livraison (FCFA)</Label>
              <Input
                id="delivery_fee"
                type="number"
                value={formData.delivery_fee}
                onChange={(e) => handleInputChange('delivery_fee', e.target.value)}
                min="0"
                step="100"
                placeholder="2500"
                required
              />
            </div>
            <div>
              <Label htmlFor="minimum_order">Commande min (FCFA)</Label>
              <Input
                id="minimum_order"
                type="number"
                value={formData.minimum_order}
                onChange={(e) => handleInputChange('minimum_order', e.target.value)}
                min="0"
                step="100"
                placeholder="15000"
                required
              />
            </div>
            <div>
              <Label htmlFor="delivery_time">Temps livraison (min)</Label>
              <Input
                id="delivery_time"
                type="number"
                value={formData.delivery_time}
                onChange={(e) => handleInputChange('delivery_time', e.target.value)}
                min="0"
                step="5"
                placeholder="30"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
        )}
        <Button 
          type="submit" 
          disabled={loading} 
          className="bg-delivery-orange hover:bg-delivery-orange-hover"
        >
          {loading ? 'Création...' : 'Créer le restaurant'}
        </Button>
      </div>
    </form>
  );
};
