
import { useState, useEffect, createContext, useContext } from 'react';

type Language = 'es' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  es: {
    // Navegación
    'nav.home': 'Inicio',
    'nav.restaurants': 'Restaurantes',
    'nav.cart': 'Carrito',
    'nav.login': 'Iniciar Sesión',
    'nav.register': 'Registrarse',
    'nav.profile': 'Perfil',
    'nav.dashboard': 'Panel',
    'nav.myAccount': 'Mi cuenta',
    'nav.myOrders': 'Mis pedidos',
    'nav.logout': 'Cerrar sesión',
    
    // Page d'accueil
    'home.title': 'Entrega rápida a domicilio',
    'home.subtitle': 'Descubre los mejores restaurantes de tu ciudad y pide con solo unos clics',
    'home.orderNow': 'Pedir ahora',
    'home.promotions': 'Promociones en curso',
    'home.browseCategories': 'Navegar por categoría',
    'home.popularRestaurants': 'Restaurantes populares',
    'home.seeAllRestaurants': 'Ver todos los restaurantes',
    'home.whyChooseUs': '¿Por qué elegirnos?',
    'home.fastDelivery': 'Entrega rápida',
    'home.fastDeliveryDesc': 'Recibe tus pedidos en menos de 30 minutos en toda la ciudad',
    'home.qualityGuaranteed': 'Calidad garantizada',
    'home.qualityGuaranteedDesc': 'Todos nuestros restaurantes socios son seleccionados por su calidad',
    'home.securePayment': 'Pago seguro',
    'home.securePaymentDesc': 'Tus transacciones están protegidas por nuestros sistemas de seguridad avanzados',
    'home.noCategory': 'Ninguna categoría disponible por el momento',
    'home.noRestaurant': 'Ningún restaurante disponible por el momento',
    'home.discoverOthers': 'Descubrir otros restaurantes',
    
    // Cart
    'cart.title': 'Mi carrito',
    'cart.backToRestaurants': 'Volver a restaurantes',
    'cart.empty': 'Tu carrito está vacío',
    'cart.emptyDescription': 'Agrega productos de tus restaurantes favoritos para comenzar',
    'cart.browse': 'Navegar restaurantes',
    'cart.item': 'Artículo',
    'cart.quantity': 'Cantidad',
    'cart.price': 'Precio',
    'cart.remove': 'Eliminar',
    'cart.subtotal': 'Subtotal',
    'cart.deliveryFee': 'Gastos de envío',
    'cart.total': 'Total',
    'cart.paymentMethod': 'Método de pago',
    'cart.deliveryAddress': 'Dirección de entrega',
    'cart.orderNotes': 'Notas del pedido',
    'cart.orderNotesPlaceholder': 'Instrucciones especiales para tu pedido...',
    'cart.placeOrder': 'Realizar pedido',
    'cart.loginRequired': 'Debes iniciar sesión para realizar un pedido',
    'cart.multipleRestaurants': 'No puedes pedir de múltiples restaurantes al mismo tiempo',
    'cart.clearCart': 'Vaciar carrito',
    'cart.keepCurrent': 'Mantener actual',
    'cart.switchRestaurant': 'Cambiar restaurante',
    'cart.differentRestaurant': 'Diferentes restaurantes',
    'cart.differentRestaurantDesc': 'Tienes productos de un restaurante diferente en tu carrito',
    
    // Profile
    'profile.title': 'Mi perfil',
    'profile.personalInfo': 'Información personal',
    'profile.username': 'Nombre de usuario',
    'profile.firstName': 'Nombre',
    'profile.lastName': 'Apellido',
    'profile.phone': 'Teléfono',
    'profile.whatsapp': 'WhatsApp',
    'profile.editInfo': 'Modificar mi información',
    'profile.orderHistory': 'Historial de pedidos',
    'profile.noOrders': 'No tienes pedidos aún',
    'profile.noOrdersDesc': 'Tus pedidos aparecerán aquí una vez que hagas tu primera orden',
    'profile.startOrdering': 'Comenzar a pedir',
    
    // Admin Dashboard
    'admin.dashboard': 'Panel de Administración',
    'admin.restaurants': 'Restaurantes',
    'admin.categories': 'Categorías',
    'admin.ads': 'Publicidad',
    'admin.clients': 'Clientes',
    'admin.delivery': 'Repartidores',
    'admin.orders': 'Pedidos',
    'admin.support': 'Soporte',
    'admin.planning': 'Planificación',
    'admin.settings': 'Configuración',
    
    // Estadísticas
    'stats.totalOrders': 'Pedidos totales',
    'stats.newClients': 'Nuevos clientes',
    'stats.activeRestaurants': 'Restaurantes activos',
    'stats.revenue': 'Facturación',
    'stats.recentOrders': 'Pedidos recientes',
    'stats.quickActions': 'Acciones rápidas',
    
    // Configuración
    'settings.general': 'Configuración general',
    'settings.siteName': 'Nombre de la plataforma',
    'settings.siteDescription': 'Descripción',
    'settings.adminEmail': 'Email de soporte',
    'settings.supportPhone': 'Teléfono de soporte',
    'settings.delivery': 'Entrega',
    'settings.deliveryFee': 'Tarifa de entrega por defecto',
    'settings.minOrder': 'Monto mínimo de pedido',
    'settings.maxDistance': 'Distancia máxima de entrega',
    'settings.notifications': 'Notificaciones',
    'settings.emailNotifications': 'Notificaciones por email',
    'settings.smsNotifications': 'Notificaciones SMS',
    'settings.maintenance': 'Mantenimiento',
    'settings.maintenanceMode': 'Modo mantenimiento',
    'settings.autoAcceptOrders': 'Aceptación automática de pedidos',
    'settings.language': 'Idioma',
    'settings.defaultLanguage': 'Idioma por defecto',
    
    // Restaurants
    'restaurants.title': 'Todos los restaurantes',
    'restaurants.backToHome': 'Volver al inicio',
    'restaurants.filterByCategory': 'Filtrar por categoría',
    'restaurants.all': 'Todos',
    'restaurants.open': 'Abierto',
    'restaurants.closed': 'Cerrado',
    'restaurants.loading': 'Cargando',
    'restaurants.error': 'Error de carga',
    'restaurants.noRestaurants': 'Ningún restaurante disponible',
    'restaurants.noRestaurantsDesc': 'Los restaurantes aparecerán aquí una vez que sean agregados a la plataforma',
    'restaurants.minOrder': 'Pedido mínimo',
    
    // Botones
    'button.save': 'Guardar',
    'button.cancel': 'Cancelar',
    'button.edit': 'Editar',
    'button.delete': 'Eliminar',
    'button.add': 'Agregar',
    'button.viewAll': 'Ver todos',
    'button.close': 'Cerrar',
    'button.confirm': 'Confirmar',
    
    // Mensajes
    'message.success': 'Éxito',
    'message.error': 'Error',
    'message.saved': 'Guardado exitosamente',
    'message.deleted': 'Eliminado exitosamente',
    'message.updated': 'Actualizado exitosamente',
    
    // Temps et unités
    'time.minutes': 'min',
    'unit.fcfa': 'FCFA',
  },
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.restaurants': 'Restaurants',
    'nav.cart': 'Panier',
    'nav.login': 'Connexion',
    'nav.register': 'Inscription',
    'nav.profile': 'Profil',
    'nav.dashboard': 'Tableau de bord',
    'nav.myAccount': 'Mon compte',
    'nav.myOrders': 'Mes commandes',
    'nav.logout': 'Se déconnecter',
    
    // Page d'accueil
    'home.title': 'Livraison rapide à domicile',
    'home.subtitle': 'Découvrez les meilleurs restaurants de votre ville et commandez en quelques clics',
    'home.orderNow': 'Commander maintenant',
    'home.promotions': 'Promotions en cours',
    'home.browseCategories': 'Parcourir par catégorie',
    'home.popularRestaurants': 'Restaurants populaires',
    'home.seeAllRestaurants': 'Voir tous les restaurants',
    'home.whyChooseUs': 'Pourquoi nous choisir ?',
    'home.fastDelivery': 'Livraison rapide',
    'home.fastDeliveryDesc': 'Recevez vos commandes en moins de 30 minutes partout en ville',
    'home.qualityGuaranteed': 'Qualité garantie',
    'home.qualityGuaranteedDesc': 'Tous nos restaurants partenaires sont sélectionnés pour leur qualité',
    'home.securePayment': 'Paiement sécurisé',
    'home.securePaymentDesc': 'Vos transactions sont protégées par nos systèmes de sécurité avancés',
    'home.noCategory': 'Aucune catégorie disponible pour le moment',
    'home.noRestaurant': 'Aucun restaurant disponible pour le moment',
    'home.discoverOthers': 'Découvrir d\'autres restaurants',
    
    // Cart
    'cart.title': 'Mon panier',
    'cart.backToRestaurants': 'Retour aux restaurants',
    'cart.empty': 'Votre panier est vide',
    'cart.emptyDescription': 'Ajoutez des produits de vos restaurants favoris pour commencer',
    'cart.browse': 'Parcourir les restaurants',
    'cart.item': 'Article',
    'cart.quantity': 'Quantité',
    'cart.price': 'Prix',
    'cart.remove': 'Supprimer',
    'cart.subtotal': 'Sous-total',
    'cart.deliveryFee': 'Frais de livraison',
    'cart.total': 'Total',
    'cart.paymentMethod': 'Méthode de paiement',
    'cart.deliveryAddress': 'Adresse de livraison',
    'cart.orderNotes': 'Notes de commande',
    'cart.orderNotesPlaceholder': 'Instructions spéciales pour votre commande...',
    'cart.placeOrder': 'Passer commande',
    'cart.loginRequired': 'Vous devez vous connecter pour passer une commande',
    'cart.multipleRestaurants': 'Vous ne pouvez pas commander de plusieurs restaurants en même temps',
    'cart.clearCart': 'Vider le panier',
    'cart.keepCurrent': 'Garder actuel',
    'cart.switchRestaurant': 'Changer de restaurant',
    'cart.differentRestaurant': 'Restaurants différents',
    'cart.differentRestaurantDesc': 'Vous avez des produits d\'un restaurant différent dans votre panier',
    
    // Profile
    'profile.title': 'Mon profil',
    'profile.personalInfo': 'Informations personnelles',
    'profile.username': 'Nom d\'utilisateur',
    'profile.firstName': 'Prénom',
    'profile.lastName': 'Nom',
    'profile.phone': 'Téléphone',
    'profile.whatsapp': 'WhatsApp',
    'profile.editInfo': 'Modifier mes informations',
    'profile.orderHistory': 'Historique des commandes',
    'profile.noOrders': 'Vous n\'avez pas encore de commandes',
    'profile.noOrdersDesc': 'Vos commandes apparaîtront ici une fois que vous aurez passé votre première commande',
    'profile.startOrdering': 'Commencer à commander',
    
    // Admin Dashboard
    'admin.dashboard': 'Tableau de bord administrateur',
    'admin.restaurants': 'Restaurants',
    'admin.categories': 'Catégories',
    'admin.ads': 'Publicités',
    'admin.clients': 'Clients',
    'admin.delivery': 'Livreurs',
    'admin.orders': 'Commandes',
    'admin.support': 'Support',
    'admin.planning': 'Planning',
    'admin.settings': 'Paramètres',
    
    // Statistiques
    'stats.totalOrders': 'Commandes totales',
    'stats.newClients': 'Nouveaux clients',
    'stats.activeRestaurants': 'Restaurants actifs',
    'stats.revenue': 'Chiffre d\'affaires',
    'stats.recentOrders': 'Commandes récentes',
    'stats.quickActions': 'Actions rapides',
    
    // Paramètres
    'settings.general': 'Paramètres généraux',
    'settings.siteName': 'Nom de la plateforme',
    'settings.siteDescription': 'Description',
    'settings.adminEmail': 'Email de support',
    'settings.supportPhone': 'Téléphone de support',
    'settings.delivery': 'Livraison',
    'settings.deliveryFee': 'Frais de livraison par défaut',
    'settings.minOrder': 'Montant minimum de commande',
    'settings.maxDistance': 'Distance maximale de livraison',
    'settings.notifications': 'Notifications',
    'settings.emailNotifications': 'Notifications Email',
    'settings.smsNotifications': 'Notifications SMS',
    'settings.maintenance': 'Maintenance',
    'settings.maintenanceMode': 'Mode maintenance',
    'settings.autoAcceptOrders': 'Acceptation automatique des commandes',
    'settings.language': 'Langue',
    'settings.defaultLanguage': 'Langue par défaut',
    
    // Restaurants
    'restaurants.title': 'Tous les restaurants',
    'restaurants.backToHome': 'Retour à l\'accueil',
    'restaurants.filterByCategory': 'Filtrer par catégorie',
    'restaurants.all': 'Tous',
    'restaurants.open': 'Ouvert',
    'restaurants.closed': 'Fermé',
    'restaurants.loading': 'Chargement',
    'restaurants.error': 'Erreur de chargement',
    'restaurants.noRestaurants': 'Aucun restaurant disponible',
    'restaurants.noRestaurantsDesc': 'Les restaurants apparaîtront ici une fois qu\'ils seront ajoutés à la plateforme',
    'restaurants.minOrder': 'Commande minimum',
    
    // Boutons
    'button.save': 'Enregistrer',
    'button.cancel': 'Annuler',
    'button.edit': 'Modifier',
    'button.delete': 'Supprimer',
    'button.add': 'Ajouter',
    'button.viewAll': 'Voir tout',
    'button.close': 'Fermer',
    'button.confirm': 'Confirmer',
    
    // Messages
    'message.success': 'Succès',
    'message.error': 'Erreur',
    'message.saved': 'Enregistré avec succès',
    'message.deleted': 'Supprimé avec succès',
    'message.updated': 'Mis à jour avec succès',
    
    // Temps et unités
    'time.minutes': 'min',
    'unit.fcfa': 'FCFA',
  },
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>('es'); // Espagnol par défaut

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'es' || savedLanguage === 'fr')) {
      setLanguage(savedLanguage);
    }
  }, []);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
