
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/ImageUpload';
import { useLanguage } from '@/hooks/useLanguage';

interface MenuItemFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  formData: {
    name: string;
    description: string;
    price: string;
    restaurant_category_id: string;
    image_url: string;
  };
  onFormChange: (field: string, value: string) => void;
  categories: Array<{
    id: string;
    name: string;
  }>;
  isSubmitting?: boolean;
}

export function MenuItemForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  formData, 
  onFormChange, 
  categories,
  isSubmitting = false 
}: MenuItemFormProps) {
  const { t } = useLanguage();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('menu.addDish')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="itemName">{t('menu.name')} *</Label>
            <Input 
              id="itemName" 
              placeholder="Ex: Pizza Margherita"
              value={formData.name}
              onChange={(e) => onFormChange('name', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <Label htmlFor="itemDescription">{t('menu.descriptionLabel')}</Label>
            <Textarea 
              id="itemDescription" 
              placeholder={t('menu.descriptionLabel') + '...'}
              value={formData.description}
              onChange={(e) => onFormChange('description', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <Label htmlFor="itemPrice">{t('menu.price')} (FCFA) *</Label>
            <Input 
              id="itemPrice" 
              type="number" 
              step="0.01" 
              placeholder="2500"
              value={formData.price}
              onChange={(e) => onFormChange('price', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <Label htmlFor="itemCategory">{t('menu.category')}</Label>
            <Select 
              value={formData.restaurant_category_id} 
              onValueChange={(value) => onFormChange('restaurant_category_id', value)}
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
              onChange={(url) => onFormChange('image_url', url)}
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
              onClick={onSubmit}
              disabled={isSubmitting || !formData.name || !formData.price}
            >
              {isSubmitting ? 'Ajout...' : t('menu.addDish')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
