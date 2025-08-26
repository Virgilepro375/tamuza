
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/ImageUpload';
import { useLanguage } from '@/hooks/useLanguage';
import { MenuItem } from '@/types';

interface MenuItemEditFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (updates: Partial<MenuItem>) => void;
  item: MenuItem | null;
  categories: Array<{
    id: string;
    name: string;
  }>;
  isSubmitting?: boolean;
}

export function MenuItemEditForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  item,
  categories,
  isSubmitting = false 
}: MenuItemEditFormProps) {
  const { t } = useLanguage();
  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    price: '',
    restaurant_category_id: '',
    image_url: ''
  });

  React.useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || '',
        description: item.description || '',
        price: item.price?.toString() || '',
        restaurant_category_id: item.restaurant_category_id || '',
        image_url: item.image_url || ''
      });
    }
  }, [item]);

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.price) {
      return;
    }

    const updates: Partial<MenuItem> = {
      name: formData.name,
      description: formData.description || undefined,
      price: parseFloat(formData.price),
      restaurant_category_id: formData.restaurant_category_id || undefined,
      image_url: formData.image_url || undefined
    };

    onSubmit(updates);
  };

  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le plat</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="editItemName">{t('menu.name')} *</Label>
            <Input 
              id="editItemName" 
              placeholder="Ex: Pizza Margherita"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <Label htmlFor="editItemDescription">{t('menu.descriptionLabel')}</Label>
            <Textarea 
              id="editItemDescription" 
              placeholder={t('menu.descriptionLabel') + '...'}
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <Label htmlFor="editItemPrice">{t('menu.price')} (FCFA) *</Label>
            <Input 
              id="editItemPrice" 
              type="number" 
              step="0.01" 
              placeholder="2500"
              value={formData.price}
              onChange={(e) => handleFormChange('price', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <Label htmlFor="editItemCategory">{t('menu.category')}</Label>
            <Select 
              value={formData.restaurant_category_id} 
              onValueChange={(value) => handleFormChange('restaurant_category_id', value)}
              disabled={isSubmitting}
            >
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent className="bg-white border shadow-lg z-50">
                {categories.length === 0 ? (
                  <div className="p-2 text-sm text-gray-500">
                    Aucune catégorie disponible
                  </div>
                ) : (
                  categories.map((category) => (
                    <SelectItem 
                      key={category.id} 
                      value={category.id}
                      className="hover:bg-gray-100"
                    >
                      {category.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label>{t('menu.dishImage')}</Label>
            <ImageUpload
              value={formData.image_url}
              onChange={(url) => handleFormChange('image_url', url)}
              bucketName="restaurant-images"
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              variant="outline" 
              onClick={onClose}
              disabled={isSubmitting}
            >
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.name || !formData.price}
            >
              {isSubmitting ? 'Mise à jour...' : 'Modifier'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
