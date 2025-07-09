
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const restaurantSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  category_id: z.string().min(1, 'La catégorie est requise'),
  address: z.string().min(5, 'L\'adresse est requise'),
  phone: z.string().optional(),
  email: z.string().email('Email invalide').optional(),
  description: z.string().optional(),
  delivery_fee: z.string().min(1, 'Les frais de livraison sont requis'),
  minimum_order: z.string().min(1, 'La commande minimum est requise'),
  delivery_time: z.string().min(1, 'Le temps de livraison est requis'),
  image_url: z.string().optional(),
});

type RestaurantFormData = z.infer<typeof restaurantSchema>;

interface Category {
  id: string;
  name: string;
}

interface RestaurantFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  restaurant?: any;
  isEditing?: boolean;
}

export const RestaurantForm = ({ 
  open, 
  onClose, 
  onSubmit, 
  restaurant, 
  isEditing = false 
}: RestaurantFormProps) => {
  const { user } = useAuth();
  const [imagePreview, setImagePreview] = useState<string>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const form = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantSchema),
    defaultValues: {
      name: restaurant?.name || '',
      category_id: restaurant?.category_id || '',
      address: restaurant?.address || '',
      phone: restaurant?.phone || '',
      email: restaurant?.email || '',
      description: restaurant?.description || '',
      delivery_fee: restaurant?.delivery_fee?.toString() || '2.50',
      minimum_order: restaurant?.minimum_order?.toString() || '15.00',
      delivery_time: restaurant?.delivery_time?.toString() || '30',
      image_url: restaurant?.image_url || '',
    },
  });

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  useEffect(() => {
    if (restaurant?.image_url) {
      setImagePreview(restaurant.image_url);
    }
  }, [restaurant]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Erreur lors du chargement des catégories');
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
        form.setValue('image_url', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (data: RestaurantFormData) => {
    if (!user) {
      toast.error('Vous devez être connecté');
      return;
    }

    setLoading(true);
    try {
      const restaurantData = {
        name: data.name,
        category_id: data.category_id,
        address: data.address,
        phone: data.phone || null,
        email: data.email || null,
        description: data.description || null,
        delivery_fee: parseFloat(data.delivery_fee),
        minimum_order: parseFloat(data.minimum_order),
        delivery_time: parseInt(data.delivery_time),
        image_url: data.image_url || null,
        owner_id: user.id,
        is_open: true
      };

      if (isEditing && restaurant?.id) {
        const { error } = await supabase
          .from('restaurants')
          .update(restaurantData)
          .eq('id', restaurant.id);
        
        if (error) throw error;
        toast.success('Restaurant mis à jour avec succès');
      } else {
        const { error } = await supabase
          .from('restaurants')
          .insert([restaurantData]);
        
        if (error) throw error;
        toast.success('Restaurant créé avec succès');
      }

      onSubmit(restaurantData);
      form.reset();
      setImagePreview('');
      onClose();
    } catch (error) {
      console.error('Error saving restaurant:', error);
      toast.error('Erreur lors de la sauvegarde du restaurant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Modifier le restaurant' : 'Ajouter un restaurant'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du restaurant</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom du restaurant" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Catégorie</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choisir une catégorie" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adresse</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Rue de la Paix, Paris" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Téléphone</FormLabel>
                    <FormControl>
                      <Input placeholder="+237 6XX XXX XXX" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contact@restaurant.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="Description du restaurant" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="delivery_fee"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frais de livraison</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="2.50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minimum_order"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Commande minimum</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="15.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="delivery_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temps de livraison (min)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="30" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="image_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo du restaurant</FormLabel>
                  <FormControl>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          id="restaurant-image"
                        />
                        <label
                          htmlFor="restaurant-image"
                          className="flex items-center gap-2 px-3 py-2 border border-input rounded-md cursor-pointer hover:bg-accent"
                        >
                          <Upload className="h-4 w-4" />
                          Choisir une image
                        </label>
                      </div>
                      {imagePreview && (
                        <div className="relative w-20 h-20">
                          <img
                            src={imagePreview}
                            alt="Aperçu"
                            className="w-full h-full object-cover rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setImagePreview('');
                              form.setValue('image_url', '');
                            }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
                className="bg-delivery-orange hover:bg-delivery-orange-hover"
              >
                {loading ? 'Sauvegarde...' : (isEditing ? 'Modifier' : 'Ajouter')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
