import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      welcome: "Welcome",
      login: "Login",
      register: "Register",
      logout: "Logout",
      profile: "Profile",
      restaurants: "Restaurants",
      orders: "Orders",
      cart: "Cart",
      dashboard: "Dashboard",
      settings: "Settings",
      menu: "Menu",
      categories: "Categories",
      items: "Items",
      search: "Search",
      add: "Add",
      edit: "Edit",
      delete: "Delete",
      save: "Save",
      cancel: "Cancel",
      submit: "Submit",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      name: "Name",
      email: "Email",
      password: "Password",
      phone: "Phone",
      address: "Address"
    }
  },
  fr: {
    translation: {
      welcome: "Bienvenue",
      login: "Connexion",
      register: "S'inscrire",
      logout: "Déconnexion",
      profile: "Profil",
      restaurants: "Restaurants",
      orders: "Commandes",
      cart: "Panier",
      dashboard: "Tableau de bord",
      settings: "Paramètres",
      menu: "Menu",
      categories: "Catégories",
      items: "Articles",
      search: "Rechercher",
      add: "Ajouter",
      edit: "Modifier",
      delete: "Supprimer",
      save: "Enregistrer",
      cancel: "Annuler",
      submit: "Soumettre",
      loading: "Chargement...",
      error: "Erreur",
      success: "Succès",
      name: "Nom",
      email: "Email",
      password: "Mot de passe",
      phone: "Téléphone",
      address: "Adresse"
    }
  },
  es: {
    translation: {
      welcome: "Bienvenido",
      login: "Iniciar sesión",
      register: "Registrarse",
      logout: "Cerrar sesión",
      profile: "Perfil",
      restaurants: "Restaurantes",
      orders: "Pedidos",
      cart: "Carrito",
      dashboard: "Panel de control",
      settings: "Configuración",
      menu: "Menú",
      categories: "Categorías",
      items: "Artículos",
      search: "Buscar",
      add: "Agregar",
      edit: "Editar",
      delete: "Eliminar",
      save: "Guardar",
      cancel: "Cancelar",
      submit: "Enviar",
      loading: "Cargando...",
      error: "Error",
      success: "Éxito",
      name: "Nombre",
      email: "Email",
      password: "Contraseña",
      phone: "Teléfono",
      address: "Dirección"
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
  });

export default i18n;