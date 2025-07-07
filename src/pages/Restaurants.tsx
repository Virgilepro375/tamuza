
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Restaurants = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center mb-6">
          <Link to="/">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Tous les restaurants</h1>
        </div>
        
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold mb-4">Page des restaurants</h2>
          <p className="text-gray-600">Cette page listera tous les restaurants disponibles</p>
        </div>
      </div>
    </div>
  );
};

export default Restaurants;
