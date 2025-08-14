import React, { createContext, useContext, useState, useEffect } from 'react';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  fr: {
    translation: {
      navigation: {
        home: 'Accueil',
        restaurants: 'Restaurants',
        orders: 'Mes Commandes',
        cart: 'Panier',
        login: 'Connexion',
        register: 'Inscription',
        profile: 'Profil',
        logout: 'Déconnexion',
        admin: 'Administration',
        dashboard: 'Tableau de bord'
      },
      common: {
        loading: 'Chargement...',
        error: 'Erreur',
        success: 'Succès',
        cancel: 'Annuler',
        confirm: 'Confirmer',
        save: 'Enregistrer',
        delete: 'Supprimer',
        edit: 'Modifier',
        add: 'Ajouter',
        search: 'Rechercher',
        filter: 'Filtrer',
        close: 'Fermer',
        yes: 'Oui',
        no: 'Non',
        back: 'Retour',
        next: 'Suivant',
        previous: 'Précédent',
        submit: 'Soumettre',
        refresh: 'Actualiser'
      },
      auth: {
        login: 'Connexion',
        register: 'Inscription',
        logout: 'Déconnexion',
        email: 'Email',
        password: 'Mot de passe',
        confirmPassword: 'Confirmer le mot de passe',
        firstName: 'Prénom',
        lastName: 'Nom',
        phone: 'Téléphone',
        address: 'Adresse',
        loginButton: 'Se connecter',
        registerButton: 'S\'inscrire',
        forgotPassword: 'Mot de passe oublié ?',
        noAccount: 'Pas de compte ?',
        hasAccount: 'Déjà un compte ?',
        invalidCredentials: 'Identifiants invalides',
        registrationSuccess: 'Inscription réussie',
        loginSuccess: 'Connexion réussie',
        logoutSuccess: 'Déconnexion réussie'
      },
      hero: {
        title: 'Votre repas préféré, livré en un clic',
        subtitle: 'Découvrez les meilleurs restaurants de votre ville et faites-vous livrer rapidement',
        cta: 'Commander maintenant'
      },
      home: {
        featuredRestaurants: 'Restaurants en vedette',
        featuredSubtitle: 'Découvrez nos restaurants partenaires les plus populaires',
        noRestaurants: 'Aucun restaurant disponible pour le moment',
        whyChooseUs: 'Pourquoi nous choisir ?',
        whyChooseUsSubtitle: 'Nous nous engageons à vous offrir la meilleure expérience de livraison',
        feature1Title: 'Livraison rapide',
        feature1Desc: 'Recevez vos plats chauds en moins de 30 minutes',
        feature2Title: 'Restaurants de qualité',
        feature2Desc: 'Nos partenaires sont sélectionnés pour leur excellence',
        feature3Title: 'Service 24/7',
        feature3Desc: 'Commandez à tout moment, nous sommes toujours là'
      },
      restaurant: {
        open: 'Ouvert',
        closed: 'Fermé',
        noDescription: 'Aucune description disponible',
        addToCart: 'Ajouter au panier',
        viewMenu: 'Voir le menu',
        deliveryTime: 'Temps de livraison',
        deliveryFee: 'Frais de livraison',
        minimumOrder: 'Commande minimum',
        rating: 'Note',
        reviews: 'avis',
        noReviews: 'Aucun avis',
        categories: 'Catégories',
        menu: 'Menu',
        about: 'À propos',
        info: 'Informations',
        dashboard: 'Tableau de bord restaurant',
        manage: 'Gérez votre restaurant',
        realTime: 'en temps réel',
        status: 'Statut',
        backToHome: 'Retour à l\'accueil',
        overview: 'Aperçu',
        orders: 'Commandes',
        reviews: 'Avis',
        reports: 'Rapports',
        profile: 'Profil'
      },
      menu: {
        category: 'Catégorie',
        categories: 'Catégories',
        addCategory: 'Ajouter une catégorie',
        editCategory: 'Modifier la catégorie',
        deleteCategory: 'Supprimer la catégorie',
        categoryName: 'Nom de la catégorie',
        categoryDescription: 'Description de la catégorie',
        addItem: 'Ajouter un plat',
        addDish: 'Ajouter un plat',
        editItem: 'Modifier le plat',
        deleteItem: 'Supprimer le plat',
        itemName: 'Nom du plat',
        name: 'Nom',
        itemDescription: 'Description du plat',
        descriptionLabel: 'Description',
        itemPrice: 'Prix',
        price: 'Prix',
        itemImage: 'Image du plat',
        dishImage: 'Image du plat',
        available: 'Disponible',
        unavailable: 'Indisponible',
        managementTitle: 'Gestion du Menu',
        managementSubtitle: 'Gérez vos catégories et plats',
        useCategoriesTab: 'Utilisez l\'onglet Catégories pour gérer vos catégories de menu'
      },
      cart: {
        title: 'Mon panier',
        empty: 'Votre panier est vide',
        subtotal: 'Sous-total',
        deliveryFee: 'Frais de livraison',
        total: 'Total',
        checkout: 'Commander',
        removeItem: 'Retirer du panier',
        updateQuantity: 'Modifier la quantité',
        continueShopping: 'Continuer mes achats'
      },
      order: {
        myOrders: 'Mes commandes',
        orderHistory: 'Historique des commandes',
        orderNumber: 'Commande n°',
        orderDate: 'Date de commande',
        orderStatus: 'Statut',
        orderTotal: 'Total',
        orderDetails: 'Détails de la commande',
        trackOrder: 'Suivre la commande',
        reorder: 'Recommander',
        cancelOrder: 'Annuler la commande',
        pending: 'En attente',
        confirmed: 'Confirmée',
        preparing: 'En préparation',
        ready: 'Prête',
        onWay: 'En livraison',
        delivered: 'Livrée',
        cancelled: 'Annulée'
      },
      profile: {
        title: 'Mon profil',
        personalInfo: 'Informations personnelles',
        contactInfo: 'Informations de contact',
        addresses: 'Adresses',
        preferences: 'Préférences',
        security: 'Sécurité',
        updateProfile: 'Mettre à jour le profil',
        changePassword: 'Changer le mot de passe',
        deleteAccount: 'Supprimer le compte'
      },
      admin: {
        dashboard: 'Tableau de bord admin',
        restaurants: 'Restaurants',
        users: 'Utilisateurs',
        orders: 'Commandes',
        analytics: 'Analytiques',
        settings: 'Paramètres',
        manageRestaurants: 'Gérer les restaurants',
        manageUsers: 'Gérer les utilisateurs',
        viewOrders: 'Voir les commandes',
        platformSettings: 'Paramètres de la plateforme'
      },
      message: {
        loading: 'Chargement...',
        error: 'Une erreur est survenue',
        success: 'Opération réussie',
        noData: 'Aucune donnée disponible',
        confirmDelete: 'Êtes-vous sûr de vouloir supprimer cet élément ?',
        unsavedChanges: 'Vous avez des modifications non enregistrées',
        networkError: 'Erreur de connexion réseau',
        unauthorized: 'Accès non autorisé',
        forbidden: 'Action interdite',
        notFound: 'Élément non trouvé',
        validationError: 'Erreur de validation',
        serverError: 'Erreur serveur'
      }
    }
  },
  es: {
    translation: {
      navigation: {
        home: 'Inicio',
        restaurants: 'Restaurantes',
        orders: 'Mis Pedidos',
        cart: 'Carrito',
        login: 'Iniciar Sesión',
        register: 'Registrarse',
        profile: 'Perfil',
        logout: 'Cerrar Sesión',
        admin: 'Administración',
        dashboard: 'Panel de Control'
      },
      common: {
        loading: 'Cargando...',
        error: 'Error',
        success: 'Éxito',
        cancel: 'Cancelar',
        confirm: 'Confirmar',
        save: 'Guardar',
        delete: 'Eliminar',
        edit: 'Editar',
        add: 'Agregar',
        search: 'Buscar',
        filter: 'Filtrar',
        close: 'Cerrar',
        yes: 'Sí',
        no: 'No',
        back: 'Atrás',
        next: 'Siguiente',
        previous: 'Anterior',
        submit: 'Enviar',
        refresh: 'Actualizar'
      },
      auth: {
        login: 'Iniciar Sesión',
        register: 'Registrarse',
        logout: 'Cerrar Sesión',
        email: 'Correo',
        password: 'Contraseña',
        confirmPassword: 'Confirmar Contraseña',
        firstName: 'Nombre',
        lastName: 'Apellido',
        phone: 'Teléfono',
        address: 'Dirección',
        loginButton: 'Iniciar Sesión',
        registerButton: 'Registrarse',
        forgotPassword: '¿Olvidaste tu contraseña?',
        noAccount: '¿No tienes cuenta?',
        hasAccount: '¿Ya tienes cuenta?',
        invalidCredentials: 'Credenciales inválidas',
        registrationSuccess: 'Registro exitoso',
        loginSuccess: 'Inicio de sesión exitoso',
        logoutSuccess: 'Sesión cerrada exitosamente'
      },
      hero: {
        title: 'Tu comida favorita, entregada en un clic',
        subtitle: 'Descubre los mejores restaurantes de tu ciudad y recibe entregas rápidas',
        cta: 'Pedir ahora'
      },
      home: {
        featuredRestaurants: 'Restaurantes destacados',
        featuredSubtitle: 'Descubre nuestros restaurantes asociados más populares',
        noRestaurants: 'No hay restaurantes disponibles en este momento',
        whyChooseUs: '¿Por qué elegirnos?',
        whyChooseUsSubtitle: 'Nos comprometemos a ofrecerte la mejor experiencia de entrega',
        feature1Title: 'Entrega rápida',
        feature1Desc: 'Recibe tus platos calientes en menos de 30 minutos',
        feature2Title: 'Restaurantes de calidad',
        feature2Desc: 'Nuestros socios son seleccionados por su excelencia',
        feature3Title: 'Servicio 24/7',
        feature3Desc: 'Pide en cualquier momento, siempre estamos aquí'
      },
      restaurant: {
        open: 'Abierto',
        closed: 'Cerrado',
        noDescription: 'Sin descripción disponible',
        addToCart: 'Agregar al carrito',
        viewMenu: 'Ver menú',
        deliveryTime: 'Tiempo de entrega',
        deliveryFee: 'Costo de entrega',
        minimumOrder: 'Pedido mínimo',
        rating: 'Calificación',
        reviews: 'reseñas',
        noReviews: 'Sin reseñas',
        categories: 'Categorías',
        menu: 'Menú',
        about: 'Acerca de',
        info: 'Información',
        dashboard: 'Panel del restaurante',
        manage: 'Gestiona tu restaurante',
        realTime: 'en tiempo real',
        status: 'Estado',
        backToHome: 'Volver al inicio',
        overview: 'Resumen',
        orders: 'Pedidos',
        reports: 'Reportes',
        profile: 'Perfil'
      },
      menu: {
        category: 'Categoría',
        categories: 'Categorías',
        addCategory: 'Agregar categoría',
        editCategory: 'Editar categoría',
        deleteCategory: 'Eliminar categoría',
        categoryName: 'Nombre de la categoría',
        categoryDescription: 'Descripción de la categoría',
        addItem: 'Agregar plato',
        addDish: 'Agregar plato',
        editItem: 'Editar plato',
        deleteItem: 'Eliminar plato',
        itemName: 'Nombre del plato',
        name: 'Nombre',
        itemDescription: 'Descripción del plato',
        descriptionLabel: 'Descripción',
        itemPrice: 'Precio',
        price: 'Precio',
        itemImage: 'Imagen del plato',
        dishImage: 'Imagen del plato',
        available: 'Disponible',
        unavailable: 'No disponible',
        managementTitle: 'Gestión del Menú',
        managementSubtitle: 'Gestiona tus categorías y platos',
        useCategoriesTab: 'Usa la pestaña Categorías para gestionar las categorías de tu menú'
      },
      cart: {
        title: 'Mi carrito',
        empty: 'Tu carrito está vacío',
        subtotal: 'Subtotal',
        deliveryFee: 'Costo de entrega',
        total: 'Total',
        checkout: 'Pedir',
        removeItem: 'Quitar del carrito',
        updateQuantity: 'Cambiar cantidad',
        continueShopping: 'Seguir comprando'
      },
      order: {
        myOrders: 'Mis pedidos',
        orderHistory: 'Historial de pedidos',
        orderNumber: 'Pedido nº',
        orderDate: 'Fecha del pedido',
        orderStatus: 'Estado',
        orderTotal: 'Total',
        orderDetails: 'Detalles del pedido',
        trackOrder: 'Rastrear pedido',
        reorder: 'Volver a pedir',
        cancelOrder: 'Cancelar pedido',
        pending: 'Pendiente',
        confirmed: 'Confirmado',
        preparing: 'En preparación',
        ready: 'Listo',
        onWay: 'En camino',
        delivered: 'Entregado',
        cancelled: 'Cancelado'
      },
      profile: {
        title: 'Mi perfil',
        personalInfo: 'Información personal',
        contactInfo: 'Información de contacto',
        addresses: 'Direcciones',
        preferences: 'Preferencias',
        security: 'Seguridad',
        updateProfile: 'Actualizar perfil',
        changePassword: 'Cambiar contraseña',
        deleteAccount: 'Eliminar cuenta'
      },
      admin: {
        dashboard: 'Panel de administración',
        restaurants: 'Restaurantes',
        users: 'Usuarios',
        orders: 'Pedidos',
        analytics: 'Analíticas',
        settings: 'Configuración',
        manageRestaurants: 'Gestionar restaurantes',
        manageUsers: 'Gestionar usuarios',
        viewOrders: 'Ver pedidos',
        platformSettings: 'Configuración de la plataforma'
      },
      message: {
        loading: 'Cargando...',
        error: 'Ha ocurrido un error',
        success: 'Operación exitosa',
        noData: 'No hay datos disponibles',
        confirmDelete: '¿Estás seguro de que quieres eliminar este elemento?',
        unsavedChanges: 'Tienes cambios sin guardar',
        networkError: 'Error de conexión de red',
        unauthorized: 'Acceso no autorizado',
        forbidden: 'Acción prohibida',
        notFound: 'Elemento no encontrado',
        validationError: 'Error de validación',
        serverError: 'Error del servidor'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr',
    debug: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState(i18n.language);

  useEffect(() => {
    const handleLanguageChange = (lng: string) => {
      setLanguage(lng);
    };

    i18n.on('languageChanged', handleLanguageChange);
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, []);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setLanguage(lang);
  };

  const t = (key: string) => {
    return i18n.t(key);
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
