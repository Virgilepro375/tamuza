import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'es' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  es: {
    // Navigation
    'nav.home': 'Inicio',
    'nav.restaurants': 'Restaurantes',
    'nav.orders': 'Pedidos',
    'nav.account': 'Mi Cuenta',
    'nav.profile': 'Mi Perfil',
    'nav.login': 'Iniciar Sesión',
    'nav.register': 'Registrarse',
    'nav.logout': 'Cerrar Sesión',
    'nav.admin': 'Admin',
    'nav.myOrders': 'Mis Pedidos',
    'nav.settings': 'Configuración',
    'nav.cart': 'Carrito',
    'nav.myAccount': 'Mi Cuenta',

    // Footer
    'footer.description': 'Tu plataforma de entrega de comida favorita en Yaoundé. Pide tus platos favoritos y recíbelos rápidamente.',
    'footer.quickLinks': 'Enlaces rápidos',
    'footer.restaurants': 'Restaurantes',
    'footer.login': 'Iniciar Sesión',
    'footer.register': 'Registrarse',
    'footer.information': 'Información',
    'footer.about': 'Acerca de',
    'footer.contact': 'Contacto',
    'footer.terms': 'Términos de uso',
    'footer.privacy': 'Política de privacidad',
    'footer.rights': 'Todos los derechos reservados.',

    // Restaurant status
    'restaurant.open': 'Abierto',
    'restaurant.closed': 'Cerrado',
    
    // Auth
    'auth.login': 'Iniciar Sesión',
    'auth.register': 'Registrarse',
    'auth.username': 'Nombre de Usuario',
    'auth.password': 'Contraseña',
    'auth.confirmPassword': 'Confirmar Contraseña',
    'auth.firstName': 'Nombre',
    'auth.lastName': 'Apellido',
    'auth.loginDesc': 'Conéctate a tu cuenta FoodDelivery',
    'auth.registerDesc': 'Crea tu cuenta FoodDelivery',
    'auth.backToHome': 'Volver',
    'auth.noAccount': '¿No tienes cuenta?',
    'auth.hasAccount': '¿Ya tienes cuenta?',
    'auth.loginSuccess': 'Conexión exitosa',
    'auth.registerSuccess': 'Registro exitoso',
    'auth.loginError': 'Error de conexión',
    'auth.registerError': 'Error de registro',
    'auth.invalidCredentials': 'Credenciales inválidas',
    'auth.testCredentials': 'Para probar: admin / admin123',

    // Restaurant Dashboard
    'restaurant.dashboard': 'Dashboard Restaurant',
    'restaurant.manage': 'Gestionar',
    'restaurant.realTime': 'en tiempo real',
    'restaurant.status': 'Estado',
    'restaurant.backToHome': 'Volver al inicio',
    'restaurant.overview': 'Vista general',
    'restaurant.menu': 'Menú',
    'restaurant.orders': 'Pedidos',
    'restaurant.reviews': 'Reseñas',
    'restaurant.profile': 'Perfil',
    'restaurant.totalRevenue': 'Ingresos totales',
    'restaurant.todayRevenue': 'Ingresos del día',
    'restaurant.totalOrders': 'Pedidos totales',
    'restaurant.pendingOrders': 'En espera',
    'restaurant.averageBasket': 'Canasta promedio',
    'restaurant.activeClients': 'Clientes activos',
    'restaurant.uniqueClients': 'Clientes únicos',
    'restaurant.weekRevenue': 'Ingresos de la semana',
    'restaurant.ordersByHour': 'Pedidos por hora',
    'restaurant.recentOrders': 'Pedidos recientes',
    'restaurant.recentReviews': 'Reseñas recientes',
    'restaurant.performance': 'Rendimiento',
    'restaurant.currentOrders': 'Pedidos en curso',
    'restaurant.noOrders': 'Sin pedidos por el momento',
    'restaurant.noReviews': 'Sin reseñas por el momento',
    'restaurant.loadingStats': 'Cargando estadísticas...',
    'restaurant.statsError': 'Error al cargar estadísticas',

    // Admin Dashboard
    'admin.dashboard': 'Panel de Control',
    'admin.restaurants': 'Restaurantes',
    'admin.orders': 'Pedidos',
    'admin.categories': 'Categorías',
    'admin.clients': 'Clientes',
    'admin.delivery': 'Entrega',
    'admin.ads': 'Anuncios',
    'admin.support': 'Soporte',
    'admin.planning': 'Planificación',
    'admin.stats': 'Estadísticas',
    'admin.totalOrders': 'Total de Pedidos',
    'admin.totalRevenue': 'Ingresos Totales',
    'admin.activeRestaurants': 'Restaurantes Activos',
    'admin.pendingOrders': 'Pedidos Pendientes',
    'admin.recentActivity': 'Actividad Reciente',
    'admin.settings': 'Configuración',
    'admin.newClients': 'Nuevos Clientes',
    'admin.registeredClients': 'Clientes registrados',
    'admin.revenue': 'Ingresos',
    'admin.totalSales': 'Total de ventas',

    // Settings
    'settings.general': 'General',
    'settings.siteName': 'Nombre del Sitio',
    'settings.siteDescription': 'Descripción del Sitio',
    'settings.adminEmail': 'Email del Administrador',
    'settings.supportPhone': 'Teléfono de Soporte',
    'settings.delivery': 'Entrega',
    'settings.deliveryFee': 'Tarifa de Entrega',
    'settings.minOrder': 'Pedido Mínimo',
    'settings.maxDistance': 'Distancia Máxima',
    'settings.notifications': 'Notificaciones',
    'settings.emailNotifications': 'Notificaciones por Email',
    'settings.smsNotifications': 'Notificaciones SMS',
    'settings.maintenance': 'Mantenimiento',
    'settings.maintenanceMode': 'Modo Mantenimiento',
    'settings.autoAcceptOrders': 'Aceptar Pedidos Automáticamente',
    'settings.language': 'Idioma',
    'settings.defaultLanguage': 'Idioma por Defecto',

    // Stats
    'stats.totalOrders': 'Total de pedidos',
    'stats.newClients': 'Nuevos clientes',
    'stats.activeRestaurants': 'Restaurantes activos',
    'stats.revenue': 'Ingresos',
    'stats.registeredClients': 'Clientes registrados',
    'stats.totalSales': 'Total de ventas',
    'stats.inActivity': 'En actividad',

    // Home page
    'home.title': 'Bienvenido a FoodDelivery',
    'home.subtitle': 'Deliciosa comida entregada a tu puerta',
    'home.cta': 'Pedir Ahora',
    'home.orderNow': 'Pedir Ahora',
    'home.featuredRestaurants': 'Restaurantes Destacados',
    'home.categories': 'Categorías',
    'home.popularDishes': 'Platos Populares',
    'home.howItWorks': 'Cómo Funciona',
    'home.step1': 'Elige tu restaurante',
    'home.step2': 'Selecciona tu comida',
    'home.step3': 'Paga y recibe',
    'home.testimonials': 'Testimonios',
    'home.contact': 'Contacto',
    'home.about': 'Acerca de',
    'home.browseCategories': 'Explorar Categorías',
    'home.popularRestaurants': 'Restaurantes Populares',
    'home.seeAllRestaurants': 'Ver Todos los Restaurantes',
    'home.whyChooseUs': '¿Por qué elegirnos?',
    'home.fastDelivery': 'Entrega Rápida',
    'home.fastDeliveryDesc': 'Entrega en menos de 30 minutos',
    'home.qualityGuaranteed': 'Calidad Garantizada',
    'home.qualityGuaranteedDesc': 'Solo los mejores restaurantes',
    'home.securePayment': 'Pago Seguro',
    'home.securePaymentDesc': 'Múltiples opciones de pago',

    // Restaurants page
    'restaurants.title': 'Restaurantes',
    'restaurants.backToHome': 'Volver al Inicio',
    'restaurants.filterByCategory': 'Filtrar por Categoría',
    'restaurants.all': 'Todos',
    'restaurants.noRestaurants': 'No hay restaurantes disponibles',
    'restaurants.noRestaurantsDesc': 'No se encontraron restaurantes en esta categoría',

    // Cart
    'cart.title': 'Carrito',
    'cart.empty': 'Tu carrito está vacío',
    'cart.emptyDescription': 'Explora nuestros restaurantes y agrega algunos platos deliciosos',
    'cart.browse': 'Explorar Restaurantes',
    'cart.backToRestaurants': 'Volver a Restaurantes',
    'cart.subtotal': 'Subtotal',
    'cart.deliveryFee': 'Tarifa de Entrega',
    'cart.total': 'Total',
    'cart.paymentMethod': 'Método de Pago',
    'cart.deliveryAddress': 'Dirección de Entrega',
    'cart.orderNotes': 'Notas del Pedido',
    'cart.orderNotesPlaceholder': 'Instrucciones especiales para el restaurante o repartidor...',
    'cart.placeOrder': 'Realizar Pedido',
    'cart.loginRequired': 'Debes iniciar sesión para realizar un pedido',
    'cart.differentRestaurant': 'Restaurante Diferente',
    'cart.differentRestaurantDesc': 'Intentas agregar un artículo de un restaurante diferente',
    'cart.multipleRestaurants': 'Solo puedes pedir de un restaurante a la vez.',
    'cart.keepCurrent': 'Mantener Actual',
    'cart.clearCart': 'Limpiar Carrito',

    // Payment methods
    'payment.cash': 'Efectivo',
    'payment.cashDesc': 'Pago en efectivo a la entrega',
    'payment.mobileMoney': 'Dinero Móvil',
    'payment.mobileMoneyDesc': 'Orange Money, MTN Money',
    'payment.card': 'Tarjeta Bancaria',
    'payment.cardDesc': 'Visa, Mastercard',

    // Profile
    'profile.title': 'Mi Perfil',
    'profile.personalInfo': 'Información Personal',
    'profile.username': 'Nombre de Usuario',
    'profile.firstName': 'Nombre',
    'profile.lastName': 'Apellido',
    'profile.phone': 'Teléfono',
    'profile.whatsapp': 'WhatsApp',
    'profile.editInfo': 'Editar Información',
    'profile.orderHistory': 'Historial de Pedidos',
    'profile.noOrders': 'No hay pedidos aún',
    'profile.noOrdersDesc': 'Una vez que realices un pedido, aparecerá aquí',
    'profile.startOrdering': 'Comenzar a Pedir',
    'profile.language': 'Idioma',
    'profile.languageDesc': 'Selecciona tu idioma preferido',
    'profile.backToHome': 'Volver al Inicio',
    'profile.adminDashboard': 'Panel de Administración',
    'profile.restaurantDashboard': 'Panel de Restaurante',

    // Common
    'button.save': 'Guardar',
    'button.cancel': 'Cancelar',
    'button.delete': 'Eliminar',
    'button.edit': 'Editar',
    'button.add': 'Agregar',
    'button.view': 'Ver',
    'button.update': 'Actualizar',
    'button.create': 'Crear',
    'button.confirm': 'Confirmar',
    'button.close': 'Cerrar',
    'button.back': 'Volver',
    'button.next': 'Siguiente',
    'button.previous': 'Anterior',
    'button.submit': 'Enviar',
    'button.reset': 'Restablecer',
    'button.search': 'Buscar',
    'button.filter': 'Filtrar',
    'button.clear': 'Limpiar',
    'button.refresh': 'Actualizar',

    // Messages
    'message.success': 'Éxito',
    'message.error': 'Error',
    'message.warning': 'Advertencia',
    'message.info': 'Información',
    'message.loading': 'Cargando...',
    'message.saving': 'Guardando...',
    'message.deleting': 'Eliminando...',
    'message.updating': 'Actualizando...',
    'message.creating': 'Creando...',
    'message.processing': 'Procesando...',
    'message.updated': 'Actualizado correctamente',
    'message.saved': 'Guardado correctamente',
    'message.deleted': 'Eliminado correctamente',
    'message.created': 'Creado correctamente',
    'message.required': 'Este campo es requerido',
    'message.invalid': 'Valor inválido',
    'message.email': 'Email inválido',
    'message.phone': 'Teléfono inválido',

    // Units
    'unit.fcfa': 'FCFA',
    'unit.minutes': 'minutos',
    'unit.hours': 'horas',
    'unit.days': 'días',
    'unit.km': 'km',
    'unit.order': 'pedido',
    'unit.orders': 'pedidos',
    'unit.restaurant': 'restaurante',
    'unit.restaurants': 'restaurantes',
    'unit.category': 'categoría',
    'unit.categories': 'categorías',
    'unit.client': 'cliente',
    'unit.clients': 'clientes',
  },
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.restaurants': 'Restaurants',
    'nav.orders': 'Commandes',
    'nav.account': 'Mon Compte',
    'nav.profile': 'Mon Profil',
    'nav.login': 'Se connecter',
    'nav.register': 'S\'inscrire',
    'nav.logout': 'Se déconnecter',
    'nav.admin': 'Admin',
    'nav.myOrders': 'Mes Commandes',
    'nav.settings': 'Paramètres',
    'nav.cart': 'Panier',
    'nav.myAccount': 'Mon Compte',

    // Footer
    'footer.description': 'Votre plateforme de livraison de nourriture préférée à Yaoundé. Commandez vos plats favoris et faites-vous livrer rapidement.',
    'footer.quickLinks': 'Liens rapides',
    'footer.restaurants': 'Restaurants',
    'footer.login': 'Se connecter',
    'footer.register': 'S\'inscrire',
    'footer.information': 'Informations',
    'footer.about': 'À propos',
    'footer.contact': 'Contact',
    'footer.terms': 'Conditions d\'utilisation',
    'footer.privacy': 'Politique de confidentialité',
    'footer.rights': 'Tous droits réservés.',

    // Restaurant status
    'restaurant.open': 'Ouvert',
    'restaurant.closed': 'Fermé',

    // Auth
    'auth.login': 'Se connecter',
    'auth.register': 'S\'inscrire',
    'auth.username': 'Nom d\'utilisateur',
    'auth.password': 'Mot de passe',
    'auth.confirmPassword': 'Confirmer le mot de passe',
    'auth.firstName': 'Prénom',
    'auth.lastName': 'Nom',
    'auth.loginDesc': 'Connectez-vous à votre compte FoodDelivery',
    'auth.registerDesc': 'Créez votre compte FoodDelivery',
    'auth.backToHome': 'Retour',
    'auth.noAccount': 'Pas encore de compte ?',
    'auth.hasAccount': 'Déjà un compte ?',
    'auth.loginSuccess': 'Connexion réussie',
    'auth.registerSuccess': 'Inscription réussie',
    'auth.loginError': 'Erreur de connexion',
    'auth.registerError': 'Erreur d\'inscription',
    'auth.invalidCredentials': 'Nom d\'utilisateur ou mot de passe incorrect',
    'auth.testCredentials': 'Pour tester: admin / admin123',

    // Restaurant Dashboard
    'restaurant.dashboard': 'Dashboard Restaurant',
    'restaurant.manage': 'Gérez',
    'restaurant.realTime': 'en temps réel',
    'restaurant.status': 'Statut',
    'restaurant.backToHome': 'Retour à l\'accueil',
    'restaurant.overview': 'Vue d\'ensemble',
    'restaurant.menu': 'Menu',
    'restaurant.orders': 'Commandes',
    'restaurant.reviews': 'Avis',
    'restaurant.profile': 'Profil',
    'restaurant.totalRevenue': 'Chiffre d\'affaires total',
    'restaurant.todayRevenue': 'Revenus du jour',
    'restaurant.totalOrders': 'Commandes totales',
    'restaurant.pendingOrders': 'en attente',
    'restaurant.averageBasket': 'Panier moyen',
    'restaurant.activeClients': 'Clients actifs',
    'restaurant.uniqueClients': 'Clients uniques',
    'restaurant.weekRevenue': 'Revenus de la semaine',
    'restaurant.ordersByHour': 'Commandes par heure',
    'restaurant.recentOrders': 'Commandes récentes',
    'restaurant.recentReviews': 'Avis récents',
    'restaurant.performance': 'Performance',
    'restaurant.currentOrders': 'Commandes en cours',
    'restaurant.noOrders': 'Aucune commande pour le moment',
    'restaurant.noReviews': 'Aucun avis pour le moment',
    'restaurant.loadingStats': 'Chargement des statistiques...',
    'restaurant.statsError': 'Erreur lors du chargement des statistiques',

    // Admin Dashboard
    'admin.dashboard': 'Tableau de Bord',
    'admin.restaurants': 'Restaurants',
    'admin.orders': 'Commandes',
    'admin.categories': 'Catégories',
    'admin.clients': 'Clients',
    'admin.delivery': 'Livraison',
    'admin.ads': 'Publicités',
    'admin.support': 'Support',
    'admin.planning': 'Planification',
    'admin.stats': 'Statistiques',
    'admin.totalOrders': 'Total des Commandes',
    'admin.totalRevenue': 'Chiffre d\'Affaires Total',
    'admin.activeRestaurants': 'Restaurants Actifs',
    'admin.pendingOrders': 'Commandes en Attente',
    'admin.recentActivity': 'Activité Récente',
    'admin.settings': 'Paramètres',
    'admin.newClients': 'Nouveaux Clients',
    'admin.registeredClients': 'Clients enregistrés',
    'admin.revenue': 'Chiffre d\'affaires',
    'admin.totalSales': 'Total des ventes',

    // Settings
    'settings.general': 'Général',
    'settings.siteName': 'Nom du Site',
    'settings.siteDescription': 'Description du Site',
    'settings.adminEmail': 'Email de l\'Administrateur',
    'settings.supportPhone': 'Téléphone de Support',
    'settings.delivery': 'Livraison',
    'settings.deliveryFee': 'Frais de Livraison',
    'settings.minOrder': 'Commande Minimale',
    'settings.maxDistance': 'Distance Maximale',
    'settings.notifications': 'Notifications',
    'settings.emailNotifications': 'Notifications par Email',
    'settings.smsNotifications': 'Notifications SMS',
    'settings.maintenance': 'Maintenance',
    'settings.maintenanceMode': 'Mode Maintenance',
    'settings.autoAcceptOrders': 'Accepter les Commandes Automatiquement',
    'settings.language': 'Langue',
    'settings.defaultLanguage': 'Langue par Défaut',

    // Stats
    'stats.totalOrders': 'Total de pedidos',
    'stats.newClients': 'Nouveaux clients',
    'stats.activeRestaurants': 'Restaurants actifs',
    'stats.revenue': 'Chiffre d\'affaires',
    'stats.registeredClients': 'Clients enregistrés',
    'stats.totalSales': 'Total des ventes',
    'stats.inActivity': 'En activité',

    // Home page
    'home.title': 'Bienvenue sur FoodDelivery',
    'home.subtitle': 'Délicieuse nourriture livrée à votre porte',
    'home.cta': 'Commander Maintenant',
    'home.orderNow': 'Commander Maintenant',
    'home.featuredRestaurants': 'Restaurants en Vedette',
    'home.categories': 'Catégories',
    'home.popularDishes': 'Plats Populaires',
    'home.howItWorks': 'Comment ça marche',
    'home.step1': 'Choisissez votre restaurant',
    'home.step2': 'Sélectionnez votre nourriture',
    'home.step3': 'Payez et recevez',
    'home.testimonials': 'Témoignages',
    'home.contact': 'Contact',
    'home.about': 'À propos',
    'home.browseCategories': 'Parcourir les Catégories',
    'home.popularRestaurants': 'Restaurants Populaires',
    'home.seeAllRestaurants': 'Voir Tous les Restaurants',
    'home.whyChooseUs': 'Pourquoi nous choisir ?',
    'home.fastDelivery': 'Livraison Rapide',
    'home.fastDeliveryDesc': 'Livraison en moins de 30 minutes',
    'home.qualityGuaranteed': 'Qualité Garantie',
    'home.qualityGuaranteedDesc': 'Seulement les meilleurs restaurants',
    'home.securePayment': 'Paiement Sécurisé',
    'home.securePaymentDesc': 'Plusieurs options de paiement',

    // Restaurants page
    'restaurants.title': 'Restaurants',
    'restaurants.backToHome': 'Retour à l\'Accueil',
    'restaurants.filterByCategory': 'Filtrer par Catégorie',
    'restaurants.all': 'Tous',
    'restaurants.noRestaurants': 'Aucun restaurant disponible',
    'restaurants.noRestaurantsDesc': 'Aucun restaurant trouvé dans cette catégorie',

    // Cart
    'cart.title': 'Panier',
    'cart.empty': 'Votre panier est vide',
    'cart.emptyDescription': 'Explorez nos restaurants et ajoutez quelques plats délicieux',
    'cart.browse': 'Parcourir les Restaurants',
    'cart.backToRestaurants': 'Retour aux Restaurants',
    'cart.subtotal': 'Sous-total',
    'cart.deliveryFee': 'Frais de Livraison',
    'cart.total': 'Total',
    'cart.paymentMethod': 'Méthode de Paiement',
    'cart.deliveryAddress': 'Adresse de Livraison',
    'cart.orderNotes': 'Notes de Commande',
    'cart.orderNotesPlaceholder': 'Instructions spéciales pour le restaurant ou le livreur...',
    'cart.placeOrder': 'Passer la Commande',
    'cart.loginRequired': 'Vous devez vous connecter pour passer une commande',
    'cart.differentRestaurant': 'Restaurant Différent',
    'cart.differentRestaurantDesc': 'Vous essayez d\'ajouter un article d\'un restaurant différent',
    'cart.multipleRestaurants': 'Vous ne pouvez commander que d\'un seul restaurant à la fois.',
    'cart.keepCurrent': 'Garder Actuel',
    'cart.clearCart': 'Vider le Panier',

    // Payment methods
    'payment.cash': 'Espèces',
    'payment.cashDesc': 'Paiement en espèces à la livraison',
    'payment.mobileMoney': 'Mobile Money',
    'payment.mobileMoneyDesc': 'Orange Money, MTN Money',
    'payment.card': 'Carte Bancaire',
    'payment.cardDesc': 'Visa, Mastercard',

    // Profile
    'profile.title': 'Mon Profil',
    'profile.personalInfo': 'Informations Personnelles',
    'profile.username': 'Nom d\'utilisateur',
    'profile.firstName': 'Prénom',
    'profile.lastName': 'Nom',
    'profile.phone': 'Téléphone',
    'profile.whatsapp': 'WhatsApp',
    'profile.editInfo': 'Modifier les Informations',
    'profile.orderHistory': 'Historique des Commandes',
    'profile.noOrders': 'Aucune commande pour le moment',
    'profile.noOrdersDesc': 'Une fois que vous aurez passé une commande, elle apparaîtra ici',
    'profile.startOrdering': 'Commencer à Commander',
    'profile.language': 'Langue',
    'profile.languageDesc': 'Sélectionnez votre langue préférée',
    'profile.backToHome': 'Retour à l\'Accueil',
    'profile.adminDashboard': 'Tableau de Bord Admin',
    'profile.restaurantDashboard': 'Tableau de Bord Restaurant',

    // Common
    'button.save': 'Sauvegarder',
    'button.cancel': 'Annuler',
    'button.delete': 'Supprimer',
    'button.edit': 'Modifier',
    'button.add': 'Ajouter',
    'button.view': 'Voir',
    'button.update': 'Mettre à jour',
    'button.create': 'Créer',
    'button.confirm': 'Confirmer',
    'button.close': 'Fermer',
    'button.back': 'Retour',
    'button.next': 'Suivant',
    'button.previous': 'Précédent',
    'button.submit': 'Soumettre',
    'button.reset': 'Réinitialiser',
    'button.search': 'Rechercher',
    'button.filter': 'Filtrer',
    'button.clear': 'Effacer',
    'button.refresh': 'Actualiser',

    // Messages
    'message.success': 'Succès',
    'message.error': 'Erreur',
    'message.warning': 'Avertissement',
    'message.info': 'Information',
    'message.loading': 'Chargement...',
    'message.saving': 'Sauvegarde...',
    'message.deleting': 'Suppression...',
    'message.updating': 'Mise à jour...',
    'message.creating': 'Création...',
    'message.processing': 'Traitement...',
    'message.updated': 'Mis à jour avec succès',
    'message.saved': 'Sauvegardé avec succès',
    'message.deleted': 'Supprimé avec succès',
    'message.created': 'Créé avec succès',
    'message.required': 'Ce champ est requis',
    'message.invalid': 'Valeur invalide',
    'message.email': 'Email invalide',
    'message.phone': 'Téléphone invalide',

    // Units
    'unit.fcfa': 'FCFA',
    'unit.minutes': 'minutes',
    'unit.hours': 'heures',
    'unit.days': 'jours',
    'unit.km': 'km',
    'unit.order': 'commande',
    'unit.orders': 'commandes',
    'unit.restaurant': 'restaurant',
    'unit.restaurants': 'restaurants',
    'unit.category': 'catégorie',
    'unit.categories': 'catégories',
    'unit.client': 'client',
    'unit.clients': 'clients',
  }
};

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>('es'); // Default to Spanish

  useEffect(() => {
    // Load language from localStorage on component mount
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
    const translation = translations[language][key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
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
