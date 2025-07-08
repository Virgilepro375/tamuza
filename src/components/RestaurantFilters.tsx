
import React from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter } from 'lucide-react';

interface RestaurantFiltersProps {
  onFiltersChange: (filters: {
    categories: string[];
    status: string[];
  }) => void;
}

export const RestaurantFilters = ({ onFiltersChange }: RestaurantFiltersProps) => {
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = React.useState<string[]>([]);

  const categories = ['Italien', 'Japonais', 'Fast Food', 'Français', 'Indien', 'Chinois'];
  const statusOptions = [
    { value: 'active', label: 'Actif' },
    { value: 'pending', label: 'En attente' },
    { value: 'inactive', label: 'Inactif' }
  ];

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked
      ? [...selectedCategories, category]
      : selectedCategories.filter(c => c !== category);
    
    setSelectedCategories(newCategories);
    onFiltersChange({
      categories: newCategories,
      status: selectedStatus
    });
  };

  const handleStatusChange = (status: string, checked: boolean) => {
    const newStatus = checked
      ? [...selectedStatus, status]
      : selectedStatus.filter(s => s !== status);
    
    setSelectedStatus(newStatus);
    onFiltersChange({
      categories: selectedCategories,
      status: newStatus
    });
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedStatus([]);
    onFiltersChange({
      categories: [],
      status: []
    });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filtres
          {(selectedCategories.length > 0 || selectedStatus.length > 0) && (
            <span className="ml-2 bg-delivery-orange text-white text-xs px-2 py-1 rounded-full">
              {selectedCategories.length + selectedStatus.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Filtres</h4>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Effacer tout
            </Button>
          </div>

          <div className="space-y-3">
            <div>
              <h5 className="text-sm font-medium mb-2">Catégories</h5>
              <div className="space-y-2">
                {categories.map((category) => (
                  <div key={category} className="flex items-center space-x-2">
                    <Checkbox
                      id={`category-${category}`}
                      checked={selectedCategories.includes(category)}
                      onCheckedChange={(checked) => 
                        handleCategoryChange(category, checked as boolean)
                      }
                    />
                    <label 
                      htmlFor={`category-${category}`}
                      className="text-sm cursor-pointer"
                    >
                      {category}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h5 className="text-sm font-medium mb-2">Statut</h5>
              <div className="space-y-2">
                {statusOptions.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`status-${option.value}`}
                      checked={selectedStatus.includes(option.value)}
                      onCheckedChange={(checked) => 
                        handleStatusChange(option.value, checked as boolean)
                      }
                    />
                    <label 
                      htmlFor={`status-${option.value}`}
                      className="text-sm cursor-pointer"
                    >
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
