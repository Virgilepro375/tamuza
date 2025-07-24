
import React from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Filter } from 'lucide-react';
import { Category } from '@/types';

interface RestaurantFiltersProps {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export const RestaurantFilters = ({ 
  categories, 
  selectedCategory, 
  onCategoryChange 
}: RestaurantFiltersProps) => {
  const [selectedStatus, setSelectedStatus] = React.useState<string[]>([]);

  const statusOptions = [
    { value: 'open', label: 'Ouvert' },
    { value: 'closed', label: 'Fermé' }
  ];

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    if (checked) {
      onCategoryChange(categoryId);
    } else {
      onCategoryChange('');
    }
  };

  const handleStatusChange = (status: string, checked: boolean) => {
    const newStatus = checked
      ? [...selectedStatus, status]
      : selectedStatus.filter(s => s !== status);
    
    setSelectedStatus(newStatus);
  };

  const clearFilters = () => {
    onCategoryChange('');
    setSelectedStatus([]);
  };

  const hasActiveFilters = selectedCategory || selectedStatus.length > 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          Filtres
          {hasActiveFilters && (
            <span className="ml-2 bg-delivery-orange text-white text-xs px-2 py-1 rounded-full">
              {(selectedCategory ? 1 : 0) + selectedStatus.length}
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
                  <div key={category.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`category-${category.id}`}
                      checked={selectedCategory === category.id}
                      onCheckedChange={(checked) => 
                        handleCategoryChange(category.id, checked as boolean)
                      }
                    />
                    <label 
                      htmlFor={`category-${category.id}`}
                      className="text-sm cursor-pointer"
                    >
                      {category.name}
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
