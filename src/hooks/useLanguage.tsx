import { createContext, useContext, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

type Language = 'fr' | 'es' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  fr: {
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.success': 'Succès',
    'common.cancel': 'Annuler',
    'common.save': 'Enregistrer',
    'common.delete': 'Supprimer',
    'common.edit': 'Modifier',
    'common.add': 'Ajouter',
    'common.search': 'Rechercher',
    'common.filter': 'Filtrer',
    'common.all': 'Tous',
    'common.confirm': 'Confirmer',

    // Navigation
    'nav.home': 'Accueil',
    'nav.restaurants': 'Restaurants',
    'nav.orders': 'Commandes',
    'nav.cart': 'Panier',
    'nav.profile': 'Profil',
    'nav.login': 'Connexion',
    'nav.register': 'Inscription',
    'nav.logout': 'Déconnexion',

    // Restaurant
    'restaurant.status': 'Statut',
    'restaurant.menu': 'Menu',
    'restaurants.all': 'Tous',

    // Menu management
    'menu.manage': 'Gestion du Menu',
    'menu.manageDesc': 'Gérez vos plats et catégories',
    'menu.addDish': 'Ajouter un plat',
    'menu.addFirstDish': 'Ajouter votre premier plat',
    'menu.editDish': 'Modifier le plat',
    'menu.searchDish': 'Rechercher un plat...',
    'menu.noDishes': 'Aucun plat trouvé',
    'menu.others': 'Autres',
    'menu.available': 'Disponible',
    'menu.unavailable': 'Indisponible',
    'menu.description': 'Description du plat',
    'menu.loading': 'Chargement du menu...',
    'menu.fillRequired': 'Veuillez remplir tous les champs requis',
    'menu.restaurantIdMissing': 'ID du restaurant manquant',
    'menu.dishAdded': 'Plat ajouté avec succès',
    'menu.dishUpdated': 'Plat mis à jour avec succès',
    'menu.dishDeleted': 'Plat supprimé avec succès',
    'menu.dishActivated': 'Plat activé avec succès',
    'menu.dishDeactivated': 'Plat désactivé avec succès',
    'menu.addError': 'Erreur lors de l\'ajout du plat',
    'menu.updateError': 'Erreur lors de la mise à jour du plat',
    'menu.deleteError': 'Erreur lors de la suppression du plat',
    'menu.availabilityError': 'Erreur lors du changement de disponibilité',
    'menu.deleteConfirm': 'Êtes-vous sûr de vouloir supprimer ce plat ?',
    'menu.enterCategoryName': 'Entrez le nom de la catégorie :',
    'menu.categoryAdded': 'Catégorie ajoutée avec succès',
    'menu.categoryAddError': 'Erreur lors de l\'ajout de la catégorie',

    // Sidebar
    'sidebar.manageMenu': 'Gestionar menú',
    'sidebar.quickActions': 'Actions rapides',
    'sidebar.addDish': 'Ajouter un plat',
    'sidebar.addCategory': 'Ajouter une catégorie',
    'sidebar.statistics': 'Statistiques',
    'sidebar.totalDishes': 'Total des plats',
    'sidebar.categories': 'Catégories',
    'sidebar.tips': 'Conseils',
    'sidebar.tip1': '• Ajoutez des images attrayantes à vos plats',
    'sidebar.tip2': '• Maintenez les prix à jour',
    'sidebar.tip3': '• Organisez votre menu par catégories',
    'sidebar.tip4': '• Désactivez les plats non disponibles'
  },
  es: {
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.delete': 'Eliminar',
    'common.edit': 'Editar',
    'common.add': 'Añadir',
    'common.search': 'Buscar',
    'common.filter': 'Filtrar',
    'common.all': 'Todos',
    'common.confirm': 'Confirmar',

    // Navigation
    'nav.home': 'Inicio',
    'nav.restaurants': 'Restaurantes',
    'nav.orders': 'Pedidos',
    'nav.cart': 'Carrito',
    'nav.profile': 'Perfil',
    'nav.login': 'Iniciar sesión',
    'nav.register': 'Registrarse',
    'nav.logout': 'Cerrar sesión',

    // Restaurant
    'restaurant.status': 'Estado',
    'restaurant.menu': 'Menú',
    'restaurants.all': 'Todos',

    // Menu management
    'menu.manage': 'Gestión del Menú',
    'menu.manageDesc': 'Gestiona tus platos y categorías',
    'menu.addDish': 'Añadir plato',
    'menu.addFirstDish': 'Añadir tu primer plato',
    'menu.editDish': 'Editar plato',
    'menu.searchDish': 'Buscar plato...',
    'menu.noDishes': 'No se encontraron platos',
    'menu.others': 'Otros',
    'menu.available': 'Disponible',
    'menu.unavailable': 'No disponible',
    'menu.description': 'Descripción del plato',
    'menu.loading': 'Cargando menú...',
    'menu.fillRequired': 'Por favor completa todos los campos requeridos',
    'menu.restaurantIdMissing': 'ID del restaurante faltante',
    'menu.dishAdded': 'Plato añadido con éxito',
    'menu.dishUpdated': 'Plato actualizado con éxito',
    'menu.dishDeleted': 'Plato eliminado con éxito',
    'menu.dishActivated': 'Plato activado con éxito',
    'menu.dishDeactivated': 'Plato desactivado con éxito',
    'menu.addError': 'Error al añadir el plato',
    'menu.updateError': 'Error al actualizar el plato',
    'menu.deleteError': 'Error al eliminar el plato',
    'menu.availabilityError': 'Error al cambiar la disponibilidad',
    'menu.deleteConfirm': '¿Estás seguro de que quieres eliminar este plato?',
    'menu.enterCategoryName': 'Ingresa el nombre de la categoría:',
    'menu.categoryAdded': 'Categoría añadida con éxito',
    'menu.categoryAddError': 'Error al añadir la categoría',

    // Sidebar
    'sidebar.manageMenu': 'Gestionar menú',
    'sidebar.quickActions': 'Acciones rápidas',
    'sidebar.addDish': 'Añadir plato',
    'sidebar.addCategory': 'Añadir categoría',
    'sidebar.statistics': 'Estadísticas',
    'sidebar.totalDishes': 'Total de platos',
    'sidebar.categories': 'Categorías',
    'sidebar.tips': 'Consejos',
    'sidebar.tip1': '• Añade imágenes atractivas a tus platos',
    'sidebar.tip2': '• Mantén los precios actualizados',
    'sidebar.tip3': '• Organiza tu menú por categorías',
    'sidebar.tip4': '• Desactiva platos no disponibles'
  },
  en: {
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.all': 'All',
    'common.confirm': 'Confirm',

    // Navigation
    'nav.home': 'Home',
    'nav.restaurants': 'Restaurants',
    'nav.orders': 'Orders',
    'nav.cart': 'Cart',
    'nav.profile': 'Profile',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.logout': 'Logout',

    // Restaurant
    'restaurant.status': 'Status',
    'restaurant.menu': 'Menu',
    'restaurants.all': 'All',

    // Menu management
    'menu.manage': 'Menu Management',
    'menu.manageDesc': 'Manage your dishes and categories',
    'menu.addDish': 'Add Dish',
    'menu.addFirstDish': 'Add your first dish',
    'menu.editDish': 'Edit Dish',
    'menu.searchDish': 'Search dish...',
    'menu.noDishes': 'No dishes found',
    'menu.others': 'Others',
    'menu.available': 'Available',
    'menu.unavailable': 'Unavailable',
    'menu.description': 'Dish description',
    'menu.loading': 'Loading menu...',
    'menu.fillRequired': 'Please fill in all required fields',
    'menu.restaurantIdMissing': 'Restaurant ID missing',
    'menu.dishAdded': 'Dish added successfully',
    'menu.dishUpdated': 'Dish updated successfully',
    'menu.dishDeleted': 'Dish deleted successfully',
    'menu.dishActivated': 'Dish activated successfully',
    'menu.dishDeactivated': 'Dish deactivated successfully',
    'menu.addError': 'Error adding dish',
    'menu.updateError': 'Error updating dish',
    'menu.deleteError': 'Error deleting dish',
    'menu.availabilityError': 'Error changing availability',
    'menu.deleteConfirm': 'Are you sure you want to delete this dish?',
    'menu.enterCategoryName': 'Enter category name:',
    'menu.categoryAdded': 'Category added successfully',
    'menu.categoryAddError': 'Error adding category',

    // Sidebar
    'sidebar.manageMenu': 'Manage Menu',
    'sidebar.quickActions': 'Quick Actions',
    'sidebar.addDish': 'Add Dish',
    'sidebar.addCategory': 'Add Category',
    'sidebar.statistics': 'Statistics',
    'sidebar.totalDishes': 'Total Dishes',
    'sidebar.categories': 'Categories',
    'sidebar.tips': 'Tips',
    'sidebar.tip1': '• Add attractive images to your dishes',
    'sidebar.tip2': '• Keep prices updated',
    'sidebar.tip3': '• Organize your menu by categories',
    'sidebar.tip4': '• Deactivate unavailable dishes'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>('fr');
  const { toast } = useToast();

  const t = (key: string): string => {
    const translation = translations[language][key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key} in language: ${language}`);
      return key;
    }
    return translation;
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    toast({
      title: t('common.success'),
      description: `Language changed to ${lang === 'fr' ? 'Français' : lang === 'es' ? 'Español' : 'English'}`,
    });
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
