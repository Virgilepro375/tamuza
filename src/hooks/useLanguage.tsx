import { useState, useContext, createContext, ReactNode } from 'react';

type Language = 'fr' | 'es' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  fr: {
    common: {
      loading: 'Chargement...',
      error: 'Erreur',
      success: 'Succès',
      cancel: 'Annuler',
      save: 'Enregistrer',
      delete: 'Supprimer',
      edit: 'Modifier',
      add: 'Ajouter',
      create: 'Créer',
      creating: 'Création...',
      update: 'Mettre à jour',
      close: 'Fermer',
      yes: 'Oui',
      no: 'Non',
      confirm: 'Confirmer',
      name: 'Nom',
      description: 'Description',
      price: 'Prix',
      category: 'Catégorie',
      status: 'Statut',
      actions: 'Actions',
      search: 'Rechercher',
      filter: 'Filtrer',
      all: 'Tout',
      active: 'Actif',
      inactive: 'Inactif',
      available: 'Disponible',
      unavailable: 'Indisponible'
    },
    auth: {
      login: 'Connexion',
      register: 'Inscription',
      logout: 'Déconnexion',
      email: 'Email',
      password: 'Mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      forgotPassword: 'Mot de passe oublié ?',
      dontHaveAccount: 'Vous n\'avez pas de compte ?',
      alreadyHaveAccount: 'Vous avez déjà un compte ?',
      loginSuccess: 'Connexion réussie',
      registerSuccess: 'Inscription réussie',
      loginError: 'Erreur de connexion',
      registerError: 'Erreur d\'inscription',
      logoutSuccess: 'Déconnexion réussie'
    },
    navigation: {
      home: 'Accueil',
      restaurants: 'Restaurants',
      orders: 'Commandes',
      profile: 'Profil',
      cart: 'Panier',
      admin: 'Administration',
      dashboard: 'Tableau de bord'
    },
    menu: {
      manage: 'Gérer le menu',
      manageDesc: 'Ajoutez, modifiez et organisez vos plats',
      manageMenu: 'Gérer le menu',
      quickActions: 'Actions rapides',
      statistics: 'Statistiques',
      tips: 'Conseils',
      totalDishes: 'Total des plats',
      categories: 'Catégories',
      tip1: 'Ajoutez des images attrayantes à vos plats',
      tip2: 'Maintenez les prix à jour',
      tip3: 'Organisez votre menu par catégories',
      tip4: 'Désactivez les plats non disponibles',
      addDish: 'Ajouter un plat',
      addCategory: 'Ajouter une catégorie',
      categoryName: 'Nom de la catégorie',
      categoryNamePlaceholder: 'Ex: Entrées, Plats principaux...',
      categoryDescription: 'Description de la catégorie',
      categoryDescriptionPlaceholder: 'Description optionnelle de la catégorie',
      categoryAdded: 'Catégorie ajoutée avec succès',
      categoryAddError: 'Erreur lors de l\'ajout de la catégorie',
      searchDish: 'Rechercher un plat...',
      addFirstDish: 'Ajouter votre premier plat',
      noDishes: 'Aucun plat trouvé',
      fillRequired: 'Veuillez remplir tous les champs obligatoires',
      restaurantIdMissing: 'ID du restaurant manquant',
      dishAdded: 'Plat ajouté avec succès',
      dishUpdated: 'Plat mis à jour avec succès',
      dishDeleted: 'Plat supprimé avec succès',
      dishActivated: 'Plat activé',
      dishDeactivated: 'Plat désactivé',
      addError: 'Erreur lors de l\'ajout du plat',
      updateError: 'Erreur lors de la mise à jour du plat',
      deleteError: 'Erreur lors de la suppression du plat',
      availabilityError: 'Erreur lors du changement de disponibilité',
      deleteConfirm: 'Êtes-vous sûr de vouloir supprimer ce plat ?',
      available: 'Disponible',
      unavailable: 'Indisponible',
      others: 'Autres',
      description: 'Description',
      loading: 'Chargement du menu...'
    },
    restaurant: {
      dashboard: 'Tableau de bord restaurant',
      manage: 'Gérer',
      realTime: 'en temps réel',
      status: 'Statut',
      open: 'Ouvert',
      closed: 'Fermé',
      backToHome: 'Retour à l\'accueil',
      overview: 'Aperçu',
      menu: 'Menu',
      orders: 'Commandes',
      reviews: 'Avis',
      reports: 'Rapports',
      profile: 'Profil'
    },
    restaurants: {
      all: 'Tous',
      search: 'Rechercher des restaurants...',
      noResults: 'Aucun restaurant trouvé',
      orderNow: 'Commander maintenant',
      viewMenu: 'Voir le menu',
      deliveryTime: 'Temps de livraison',
      deliveryFee: 'Frais de livraison',
      minimumOrder: 'Commande minimum',
      rating: 'Note',
      reviews: 'avis'
    },
    message: {
      loading: 'Chargement...',
      error: 'Une erreur est survenue',
      success: 'Opération réussie',
      noData: 'Aucune donnée disponible'
    }
  },
  es: {
    common: {
      loading: 'Cargando...',
      error: 'Error',
      success: 'Éxito',
      cancel: 'Cancelar',
      save: 'Guardar',
      delete: 'Eliminar',
      edit: 'Editar',
      add: 'Añadir',
      create: 'Crear',
      creating: 'Creando...',
      update: 'Actualizar',
      close: 'Cerrar',
      yes: 'Sí',
      no: 'No',
      confirm: 'Confirmar',
      name: 'Nombre',
      description: 'Descripción',
      price: 'Precio',
      category: 'Categoría',
      status: 'Estado',
      actions: 'Acciones',
      search: 'Buscar',
      filter: 'Filtrar',
      all: 'Todo',
      active: 'Activo',
      inactive: 'Inactivo',
      available: 'Disponible',
      unavailable: 'No disponible'
    },
    auth: {
      login: 'Iniciar sesión',
      register: 'Registrarse',
      logout: 'Cerrar sesión',
      email: 'Correo electrónico',
      password: 'Contraseña',
      confirmPassword: 'Confirmar contraseña',
      forgotPassword: '¿Olvidaste tu contraseña?',
      dontHaveAccount: '¿No tienes una cuenta?',
      alreadyHaveAccount: '¿Ya tienes una cuenta?',
      loginSuccess: 'Inicio de sesión exitoso',
      registerSuccess: 'Registro exitoso',
      loginError: 'Error de inicio de sesión',
      registerError: 'Error de registro',
      logoutSuccess: 'Cierre de sesión exitoso'
    },
    navigation: {
      home: 'Inicio',
      restaurants: 'Restaurantes',
      orders: 'Pedidos',
      profile: 'Perfil',
      cart: 'Carrito',
      admin: 'Administración',
      dashboard: 'Panel de control'
    },
    menu: {
      manage: 'Gestionar menú',
      manageDesc: 'Añade, edita y organiza tus platos',
      manageMenu: 'Gestionar menú',
      quickActions: 'Acciones rápidas',
      statistics: 'Estadísticas',
      tips: 'Consejos',
      totalDishes: 'Total de platos',
      categories: 'Categorías',
      tip1: 'Añade imágenes atractivas a tus platos',
      tip2: 'Mantén los precios actualizados',
      tip3: 'Organiza tu menú por categorías',
      tip4: 'Desactiva platos no disponibles',
      addDish: 'Añadir plato',
      addCategory: 'Añadir categoría',
      categoryName: 'Nombre de la categoría',
      categoryNamePlaceholder: 'Ej: Entrantes, Platos principales...',
      categoryDescription: 'Descripción de la categoría',
      categoryDescriptionPlaceholder: 'Descripción opcional de la categoría',
      categoryAdded: 'Categoría añadida con éxito',
      categoryAddError: 'Error al añadir la categoría',
      searchDish: 'Buscar plato...',
      addFirstDish: 'Añadir tu primer plato',
      noDishes: 'No se encontraron platos',
      fillRequired: 'Por favor, completa todos los campos obligatorios',
      restaurantIdMissing: 'ID del restaurante faltante',
      dishAdded: 'Plato añadido con éxito',
      dishUpdated: 'Plato actualizado con éxito',
      dishDeleted: 'Plato eliminado con éxito',
      dishActivated: 'Plato activado',
      dishDeactivated: 'Plato desactivado',
      addError: 'Error al añadir el plato',
      updateError: 'Error al actualizar el plato',
      deleteError: 'Error al eliminar el plato',
      availabilityError: 'Error al cambiar la disponibilidad',
      deleteConfirm: '¿Estás seguro de que quieres eliminar este plato?',
      available: 'Disponible',
      unavailable: 'No disponible',
      others: 'Otros',
      description: 'Descripción',
      loading: 'Cargando menú...'
    },
    restaurant: {
      dashboard: 'Panel del restaurante',
      manage: 'Gestionar',
      realTime: 'en tiempo real',
      status: 'Estado',
      open: 'Abierto',
      closed: 'Cerrado',
      backToHome: 'Volver al inicio',
      overview: 'Resumen',
      menu: 'Menú',
      orders: 'Pedidos',
      reviews: 'Reseñas',
      reports: 'Informes',
      profile: 'Perfil'
    },
    restaurants: {
      all: 'Todos',
      search: 'Buscar restaurantes...',
      noResults: 'No se encontraron restaurantes',
      orderNow: 'Pedir ahora',
      viewMenu: 'Ver menú',
      deliveryTime: 'Tiempo de entrega',
      deliveryFee: 'Costo de entrega',
      minimumOrder: 'Pedido mínimo',
      rating: 'Calificación',
      reviews: 'reseñas'
    },
    message: {
      loading: 'Cargando...',
      error: 'Ocurrió un error',
      success: 'Operación exitosa',
      noData: 'No hay datos disponibles'
    }
  },
  en: {
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      create: 'Create',
      creating: 'Creating...',
      update: 'Update',
      close: 'Close',
      yes: 'Yes',
      no: 'No',
      confirm: 'Confirm',
      name: 'Name',
      description: 'Description',
      price: 'Price',
      category: 'Category',
      status: 'Status',
      actions: 'Actions',
      search: 'Search',
      filter: 'Filter',
      all: 'All',
      active: 'Active',
      inactive: 'Inactive',
      available: 'Available',
      unavailable: 'Unavailable'
    },
    auth: {
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      forgotPassword: 'Forgot Password?',
      dontHaveAccount: 'Don\'t have an account?',
      alreadyHaveAccount: 'Already have an account?',
      loginSuccess: 'Login successful',
      registerSuccess: 'Registration successful',
      loginError: 'Login error',
      registerError: 'Registration error',
      logoutSuccess: 'Logout successful'
    },
    navigation: {
      home: 'Home',
      restaurants: 'Restaurants',
      orders: 'Orders',
      profile: 'Profile',
      cart: 'Cart',
      admin: 'Admin',
      dashboard: 'Dashboard'
    },
    menu: {
      manage: 'Manage Menu',
      manageDesc: 'Add, edit and organize your dishes',
      manageMenu: 'Manage Menu',
      quickActions: 'Quick Actions',
      statistics: 'Statistics',
      tips: 'Tips',
      totalDishes: 'Total Dishes',
      categories: 'Categories',
      tip1: 'Add attractive images to your dishes',
      tip2: 'Keep prices updated',
      tip3: 'Organize your menu by categories',
      tip4: 'Disable unavailable dishes',
      addDish: 'Add Dish',
      addCategory: 'Add Category',
      categoryName: 'Category Name',
      categoryNamePlaceholder: 'Ex: Starters, Main Courses...',
      categoryDescription: 'Category Description',
      categoryDescriptionPlaceholder: 'Optional category description',
      categoryAdded: 'Category added successfully',
      categoryAddError: 'Error adding category',
      searchDish: 'Search dish...',
      addFirstDish: 'Add your first dish',
      noDishes: 'No dishes found',
      fillRequired: 'Please fill in all required fields',
      restaurantIdMissing: 'Restaurant ID missing',
      dishAdded: 'Dish added successfully',
      dishUpdated: 'Dish updated successfully',
      dishDeleted: 'Dish deleted successfully',
      dishActivated: 'Dish activated',
      dishDeactivated: 'Dish deactivated',
      addError: 'Error adding dish',
      updateError: 'Error updating dish',
      deleteError: 'Error deleting dish',
      availabilityError: 'Error changing availability',
      deleteConfirm: 'Are you sure you want to delete this dish?',
      available: 'Available',
      unavailable: 'Unavailable',
      others: 'Others',
      description: 'Description',
      loading: 'Loading menu...'
    },
    restaurant: {
      dashboard: 'Restaurant Dashboard',
      manage: 'Manage',
      realTime: 'in real time',
      status: 'Status',
      open: 'Open',
      closed: 'Closed',
      backToHome: 'Back to Home',
      overview: 'Overview',
      menu: 'Menu',
      orders: 'Orders',
      reviews: 'Reviews',
      reports: 'Reports',
      profile: 'Profile'
    },
    restaurants: {
      all: 'All',
      search: 'Search restaurants...',
      noResults: 'No restaurants found',
      orderNow: 'Order now',
      viewMenu: 'View menu',
      deliveryTime: 'Delivery time',
      deliveryFee: 'Delivery fee',
      minimumOrder: 'Minimum order',
      rating: 'Rating',
      reviews: 'reviews'
    },
    message: {
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Operation successful',
      noData: 'No data available'
    }
  }
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('fr');

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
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
