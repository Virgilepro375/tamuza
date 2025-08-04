import { createContext, useContext } from 'react';
import { useState, useEffect } from 'react';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Define the structure of your translations
interface Translation {
  [key: string]: string | Translation;
}

// Define the structure of your translation resources
interface Resources {
  fr: Translation;
  es: Translation;
  en: Translation;
}

const translations = {
  fr: {
    auth: {
      login: 'Se connecter',
      register: 'S\'inscrire',
      logout: 'Déconnexion',
      username: 'Nom d\'utilisateur',
      password: 'Mot de passe',
      firstName: 'Prénom',
      lastName: 'Nom',
      email: 'Email',
      phone: 'Téléphone',
      whatsapp: 'WhatsApp',
      address: 'Adresse',
      city: 'Ville',
      country: 'Pays',
      rememberMe: 'Se souvenir de moi',
      forgotPassword: 'Mot de passe oublié ?',
      invalidEmail: 'Veuillez entrer une adresse email valide',
      passwordMismatch: 'Les mots de passe ne correspondent pas',
    },
    restaurants: {
      title: 'Restaurants',
      search: 'Rechercher un restaurant...',
      noRestaurants: 'Aucun restaurant trouvé',
    },
    restaurant: {
      dashboard: 'Tableau de bord Restaurant',
      menu: 'Menu',
      orders: 'Commandes',
      settings: 'Paramètres',
    },
    products: {
      addToCart: 'Ajouter au panier',
      removeFromCart: 'Retirer du panier',
      quantity: 'Quantité',
      description: 'Description',
    },
    cart: {
      title: 'Panier',
      empty: 'Votre panier est vide',
      total: 'Total',
      delivery: 'Livraison',
      pickup: 'À emporter',
      deliveryFees: 'Frais de livraison',
      orderTotal: 'Total de la commande',
      checkout: 'Passer à la caisse',
      address: 'Adresse de livraison',
      payment: 'Paiement',
      paymentMethods: 'Méthodes de paiement',
      creditCard: 'Carte de crédit',
      paypal: 'PayPal',
      cashOnDelivery: 'Paiement à la livraison',
      placeOrder: 'Passer la commande',
      success: 'Commande passée avec succès !',
      error: 'Erreur lors de la commande',
      deliveryType: 'Type de commande',
      deliveryAddress: 'Adresse de livraison',
      billingAddress: 'Adresse de facturation',
      editCart: 'Modifier le panier',
    },
    orderConfirmation: {
      title: 'Confirmation de commande',
      orderNumber: 'Numéro de commande',
      orderDate: 'Date de commande',
      orderTotal: 'Total de la commande',
      deliveryAddress: 'Adresse de livraison',
      billingAddress: 'Adresse de facturation',
      thankYou: 'Merci pour votre commande !',
      trackOrder: 'Suivre ma commande',
      order: 'Commande',
    },
    profile: {
      myProfile: 'Mon profil',
      personalInformation: 'Informations personnelles',
      fullName: 'Nom complet',
      username: 'Nom d\'utilisateur',
      email: 'Email',
      phone: 'Téléphone',
      whatsapp: 'WhatsApp',
      address: 'Adresse',
      edit: 'Modifier',
      save: 'Enregistrer',
      cancel: 'Annuler',
      logout: 'Déconnexion',
      back: 'Retour',
      myOrders: 'Mes commandes',
      viewAllOrders: 'Voir toutes les commandes',
      noOrders: 'Aucune commande pour le moment',
      startOrdering: 'Commencer à commander',
      restaurantDashboard: 'Tableau de bord Restaurant',
      firstName: 'Prénom',
      lastName: 'Nom',
      language: 'Langue',
    },
    orderStatus: {
      pending: 'En attente',
      confirmed: 'Confirmée',
      preparing: 'En préparation',
      ready: 'Prête',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    },
    message: {
      loading: 'Chargement...',
      saving: 'Enregistrement...',
      updated: 'Mis à jour avec succès',
      error: 'Erreur',
      passwordChanged: 'Mot de passe modifié avec succès',
      passwordChangeError: 'Erreur lors de la modification du mot de passe',
      emailChanged: 'Email modifié avec succès. Vérifiez votre nouvelle adresse email pour confirmer le changement.',
      emailChangeError: 'Erreur lors de la modification de l\'email',
      updating: 'Modification...',
      welcome: 'Bienvenue'
    },
    button: {
      save: 'Enregistrer',
      cancel: 'Annuler',
      update: 'Modifier',
    },
    unit: {
      fcfa: 'FCFA',
    },
    delivery: {
      types: {
        delivery: 'Livraison',
        pickup: 'À emporter',
      }
    },
    credentials: {
      title: 'Gestion des Identifiants',
      changeCredentials: 'Modifier les identifiants',
      changePassword: 'Changer le mot de passe',
      changeEmail: 'Changer l\'email',
      currentPassword: 'Mot de passe actuel',
      newPassword: 'Nouveau mot de passe',
      confirmPassword: 'Confirmer le nouveau mot de passe',
      passwordRequirement: 'Le mot de passe doit contenir au moins 6 caractères',
      newEmail: 'Nouvelle adresse email',
      emailConfirmation: 'Un email de confirmation sera envoyé à votre nouvelle adresse.'
    },
  },
  es: {
    auth: {
      login: 'Iniciar sesión',
      register: 'Registrarse',
      logout: 'Cerrar sesión',
      username: 'Nombre de usuario',
      password: 'Contraseña',
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      whatsapp: 'WhatsApp',
      address: 'Dirección',
      city: 'Ciudad',
      country: 'País',
      rememberMe: 'Recordarme',
      forgotPassword: '¿Olvidaste tu contraseña?',
      invalidEmail: 'Por favor, introduce una dirección de correo electrónico válida',
      passwordMismatch: 'Las contraseñas no coinciden',
    },
    restaurants: {
      title: 'Restaurantes',
      search: 'Buscar un restaurante...',
      noRestaurants: 'No se encontraron restaurantes',
    },
    restaurant: {
      dashboard: 'Panel de control del restaurante',
      menu: 'Menú',
      orders: 'Pedidos',
      settings: 'Ajustes',
    },
    products: {
      addToCart: 'Añadir al carrito',
      removeFromCart: 'Eliminar del carrito',
      quantity: 'Cantidad',
      description: 'Descripción',
    },
    cart: {
      title: 'Carrito',
      empty: 'Tu carrito está vacío',
      total: 'Total',
      delivery: 'Entrega',
      pickup: 'Recoger',
      deliveryFees: 'Gastos de envío',
      orderTotal: 'Total del pedido',
      checkout: 'Finalizar compra',
      address: 'Dirección de entrega',
      payment: 'Pago',
      paymentMethods: 'Métodos de pago',
      creditCard: 'Tarjeta de crédito',
      paypal: 'PayPal',
      cashOnDelivery: 'Pago contra entrega',
      placeOrder: 'Realizar pedido',
      success: '¡Pedido realizado con éxito!',
      error: 'Error al realizar el pedido',
      deliveryType: 'Tipo de entrega',
      deliveryAddress: 'Dirección de entrega',
      billingAddress: 'Dirección de facturación',
      editCart: 'Editar el carrito',
    },
    orderConfirmation: {
      title: 'Confirmación de pedido',
      orderNumber: 'Número de pedido',
      orderDate: 'Fecha del pedido',
      orderTotal: 'Total del pedido',
      deliveryAddress: 'Dirección de entrega',
      billingAddress: 'Dirección de facturación',
      thankYou: '¡Gracias por tu pedido!',
      trackOrder: 'Rastrear mi pedido',
      order: 'Pedido',
    },
    profile: {
      myProfile: 'Mi perfil',
      personalInformation: 'Información personal',
      fullName: 'Nombre completo',
      username: 'Nombre de usuario',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      whatsapp: 'WhatsApp',
      address: 'Dirección',
      edit: 'Editar',
      save: 'Guardar',
      cancel: 'Cancelar',
      logout: 'Cerrar sesión',
      back: 'Volver',
      myOrders: 'Mis pedidos',
      viewAllOrders: 'Ver todos los pedidos',
      noOrders: 'No hay pedidos por el momento',
      startOrdering: 'Empezar a pedir',
      restaurantDashboard: 'Panel de control del restaurante',
      firstName: 'Nombre',
      lastName: 'Apellido',
      language: 'Idioma',
    },
    orderStatus: {
      pending: 'Pendiente',
      confirmed: 'Confirmado',
      preparing: 'Preparando',
      ready: 'Listo',
      delivered: 'Entregado',
      cancelled: 'Cancelado',
    },
    message: {
      loading: 'Cargando...',
      saving: 'Guardando...',
      updated: 'Actualizado con éxito',
      error: 'Error',
      passwordChanged: 'Contraseña cambiada con éxito',
      passwordChangeError: 'Error al cambiar la contraseña',
      emailChanged: 'Email cambiado con éxito. Verifica tu nueva dirección de email para confirmar el cambio.',
      emailChangeError: 'Error al cambiar el email',
      updating: 'Actualizando...',
      welcome: 'Bienvenido'
    },
    button: {
      save: 'Guardar',
      cancel: 'Cancelar',
      update: 'Modificar',
    },
    unit: {
      fcfa: 'FCFA',
    },
    delivery: {
      types: {
        delivery: 'Entrega',
        pickup: 'Recoger',
      }
    },
    credentials: {
      title: 'Gestión de Credenciales',
      changeCredentials: 'Cambiar credenciales',
      changePassword: 'Cambiar contraseña',
      changeEmail: 'Cambiar email',
      currentPassword: 'Contraseña actual',
      newPassword: 'Nueva contraseña',
      confirmPassword: 'Confirmar nueva contraseña',
      passwordRequirement: 'La contraseña debe contener al menos 6 caracteres',
      newEmail: 'Nueva dirección de email',
      emailConfirmation: 'Se enviará un email de confirmación a tu nueva dirección.'
    },
  },
  en: {
    auth: {
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      username: 'Username',
      password: 'Password',
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      phone: 'Phone',
      whatsapp: 'WhatsApp',
      address: 'Address',
      city: 'City',
      country: 'Country',
      rememberMe: 'Remember Me',
      forgotPassword: 'Forgot Password?',
      invalidEmail: 'Please enter a valid email address',
      passwordMismatch: 'Passwords do not match',
    },
    restaurants: {
      title: 'Restaurants',
      search: 'Search for a restaurant...',
      noRestaurants: 'No restaurants found',
    },
    restaurant: {
      dashboard: 'Restaurant Dashboard',
      menu: 'Menu',
      orders: 'Orders',
      settings: 'Settings',
    },
    products: {
      addToCart: 'Add to cart',
      removeFromCart: 'Remove from cart',
      quantity: 'Quantity',
      description: 'Description',
    },
    cart: {
      title: 'Cart',
      empty: 'Your cart is empty',
      total: 'Total',
      delivery: 'Delivery',
      pickup: 'Pickup',
      deliveryFees: 'Delivery Fees',
      orderTotal: 'Order Total',
      checkout: 'Checkout',
      address: 'Delivery Address',
      payment: 'Payment',
      paymentMethods: 'Payment Methods',
      creditCard: 'Credit Card',
      paypal: 'PayPal',
      cashOnDelivery: 'Cash on Delivery',
      placeOrder: 'Place Order',
      success: 'Order placed successfully!',
      error: 'Error placing order',
      deliveryType: 'Delivery Type',
      deliveryAddress: 'Delivery Address',
      billingAddress: 'Billing Address',
      editCart: 'Edit Cart',
    },
    orderConfirmation: {
      title: 'Order Confirmation',
      orderNumber: 'Order Number',
      orderDate: 'Order Date',
      orderTotal: 'Order Total',
      deliveryAddress: 'Delivery Address',
      billingAddress: 'Billing Address',
      thankYou: 'Thank you for your order!',
      trackOrder: 'Track my order',
      order: 'Order',
    },
    profile: {
      myProfile: 'My Profile',
      personalInformation: 'Personal Information',
      fullName: 'Full Name',
      username: 'Username',
      email: 'Email',
      phone: 'Phone',
      whatsapp: 'WhatsApp',
      address: 'Address',
      edit: 'Edit',
      save: 'Save',
      cancel: 'Cancel',
      logout: 'Logout',
      back: 'Back',
      myOrders: 'My Orders',
      viewAllOrders: 'View All Orders',
      noOrders: 'No orders yet',
      startOrdering: 'Start Ordering',
      restaurantDashboard: 'Restaurant Dashboard',
      firstName: 'First Name',
      lastName: 'Last Name',
      language: 'Language',
    },
    orderStatus: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      preparing: 'Preparing',
      ready: 'Ready',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
    message: {
      loading: 'Loading...',
      saving: 'Saving...',
      updated: 'Updated successfully',
      error: 'Error',
      passwordChanged: 'Password changed successfully',
      passwordChangeError: 'Error changing password',
      emailChanged: 'Email changed successfully. Check your new email address to confirm the change.',
      emailChangeError: 'Error changing email',
      updating: 'Updating...',
      welcome: 'Welcome'
    },
    button: {
      save: 'Save',
      cancel: 'Cancel',
      update: 'Update',
    },
    unit: {
      fcfa: 'FCFA',
    },
    delivery: {
      types: {
        delivery: 'Delivery',
        pickup: 'Pickup',
      }
    },
    credentials: {
      title: 'Credentials Management',
      changeCredentials: 'Change credentials',
      changePassword: 'Change password',
      changeEmail: 'Change email',
      currentPassword: 'Current password',
      newPassword: 'New password',
      confirmPassword: 'Confirm new password',
      passwordRequirement: 'Password must contain at least 6 characters',
      newEmail: 'New email address',
      emailConfirmation: 'A confirmation email will be sent to your new address.'
    },
  }
};

i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: translations.fr },
      es: { translation: translations.es },
      en: { translation: translations.en },
    },
    fallbackLng: 'fr',
    detection: {
      order: ['localStorage', 'cookie', 'htmlTag', 'navigator', 'path', 'subdomain'],
      caches: ['localStorage', 'cookie'],
    },
    interpolation: {
      escapeValue: false,
    },
  });

interface LanguageContextType {
  t: (key: string, options?: any) => string;
  language: string;
  setLanguage: (lang: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState(i18next.language);

  useEffect(() => {
    i18next.on('languageChanged', (lng) => {
      setLanguage(lng);
    });

    return () => {
      i18next.off('languageChanged');
    };
  }, []);

  const handleChangeLanguage = (lang: string) => {
    i18next.changeLanguage(lang);
  };

  const t = (key: string, options?: any) => {
    return i18next.t(key, options);
  };

  const value: LanguageContextType = {
    t,
    language,
    setLanguage: handleChangeLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
