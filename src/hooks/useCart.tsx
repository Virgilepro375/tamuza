
import { useState, useEffect } from 'react';
import { MenuItem } from '@/types';
import { toast } from 'sonner';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  restaurant: string;
  restaurantId: string;
  restaurantName: string;
  image: string;
}

export const useCart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    const savedCart = localStorage.getItem('foodDeliveryCart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Erreur lors du chargement du panier:', error);
        localStorage.removeItem('foodDeliveryCart');
      }
    }
  }, []);

  // Sauvegarder le panier dans localStorage à chaque modification
  useEffect(() => {
    localStorage.setItem('foodDeliveryCart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (item: MenuItem, restaurantName: string, restaurantId: string) => {
    setCartItems(prevItems => {
      // Vérifier si on essaie d'ajouter un item d'un restaurant différent
      if (prevItems.length > 0 && prevItems[0].restaurantId !== restaurantId) {
        toast.error('Vous ne pouvez commander que d\'un seul restaurant à la fois. Videz votre panier pour changer de restaurant.');
        return prevItems;
      }

      // Vérifier si l'article existe déjà
      const existingItemIndex = prevItems.findIndex(cartItem => cartItem.id === item.id);
      
      if (existingItemIndex >= 0) {
        // Augmenter la quantité si l'article existe
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += 1;
        return updatedItems;
      } else {
        // Ajouter un nouvel article
        const newCartItem: CartItem = {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          restaurant: restaurantName,
          restaurantId: restaurantId,
          restaurantName: restaurantName,
          image: item.image_url || '/lovable-uploads/d35d71ab-5b68-4039-b1da-f59660ebe5ec.png'
        };
        return [...prevItems, newCartItem];
      }
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(cartItem => cartItem.id === itemId);
      
      if (existingItemIndex >= 0) {
        const updatedItems = [...prevItems];
        if (updatedItems[existingItemIndex].quantity > 1) {
          updatedItems[existingItemIndex].quantity -= 1;
        } else {
          updatedItems.splice(existingItemIndex, 1);
        }
        return updatedItems;
      }
      return prevItems;
    });
  };

  const updateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
    } else {
      setCartItems(prevItems => 
        prevItems.map(item => 
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const removeItem = (itemId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('foodDeliveryCart');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalPrice = () => {
    const subtotal = getSubtotalPrice();
    const deliveryFee = 1000; // Fixed delivery fee
    return subtotal + deliveryFee;
  };

  const getSubtotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getItemQuantity = (itemId: string) => {
    const item = cartItems.find(cartItem => cartItem.id === itemId);
    return item ? item.quantity : 0;
  };

  return {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    removeItem,
    clearCart,
    getCartTotal,
    getTotalPrice,
    getSubtotalPrice,
    getCartItemsCount,
    getItemQuantity
  };
};
