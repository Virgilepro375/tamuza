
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
    
    // Botones
    'button.save': 'Guardar',
    'button.cancel': 'Cancelar',
    'button.edit': 'Editar',
    'button.delete': 'Eliminar',
    'button.add': 'Agregar',
    'button.viewAll': 'Ver todos',
    
    // Mensajes
    'message.success': 'Éxito',
    'message.error': 'Error',
    'message.saved': 'Guardado exitosamente',
    'message.deleted': 'Eliminado exitosamente',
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
    
    // Boutons
    'button.save': 'Enregistrer',
    'button.cancel': 'Annuler',
    'button.edit': 'Modifier',
    'button.delete': 'Supprimer',
    'button.add': 'Ajouter',
    'button.viewAll': 'Voir tout',
    
    // Messages
    'message.success': 'Succès',
    'message.error': 'Erreur',
    'message.saved': 'Enregistré avec succès',
    'message.deleted': 'Supprimé avec succès',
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
