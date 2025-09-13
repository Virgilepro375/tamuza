import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      welcome: "Welcome",
      register: "Register",
      logout: "Logout",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      name: "Name",
      email: "Email",
      phone: "Phone",
      address: "Address",
      description: "Description",
      price: "Price",
      image: "Image",
      status: "Status",
      active: "Active",
      inactive: "Inactive",
      search: "Search",
      add: "Add",
      edit: "Edit",
      delete: "Delete",
      save: "Save",
      cancel: "Cancel",
      submit: "Submit",
      back: "Back",
      items: "Items",
      
      auth: {
        login: "Login",
        register: "Register",
        logout: "Logout",
        backToHome: "Back to Home",
        usernamePlaceholder: "Enter your username",
        firstName: "First Name",
        lastName: "Last Name",
        password: "Password",
        confirmPassword: "Confirm Password",
        hasAccount: "Already have an account?",
        registerDesc: "Create your account to get started",
        registerError: "Registration failed",
        registerSuccess: "Registration successful",
        signOut: {
          button: 'Sign Out',
          success: 'Successfully signed out',
          error: 'Error signing out'
        }
      },
      
      login: {
        title: "Login",
        description: "Sign in to your account",
        password: "Password",
        noAccount: "Don't have an account?",
        register: "Register",
        submit: "Sign In",
        connecting: "Connecting...",
        successTitle: "Login successful",
        successMessage: "Welcome back!",
        invalidCredentials: "Invalid username or password",
        tooManyRequests: "Too many login attempts. Please try again later.",
        errorDefault: "Login failed. Please try again."
      },
      
      password: {
        minLength: "Minimum 6 characters",
        mismatch: "Passwords do not match"
      },
      
      time: {
        minutes: "minutes"
      },
      
      unit: {
        fcfa: "FCFA"
      },
      
      button: {
        save: "Save",
        cancel: "Cancel"
      },
      
      home: {
        title: "Order your favorite food",
        subtitle: "Fast delivery to your doorstep",
        orderNow: "Order Now",
        browseCategories: "Browse Categories",
        popularRestaurants: "Popular Restaurants",
        seeAllRestaurants: "See All Restaurants",
        whyChooseUs: "Why Choose Us",
        fastDelivery: "Fast Delivery",
        fastDeliveryDesc: "Get your food delivered in 30 minutes or less",
        qualityGuaranteed: "Quality Guaranteed",
        qualityGuaranteedDesc: "Only the best restaurants and fresh ingredients",
        securePayment: "Secure Payment",
        securePaymentDesc: "Safe and secure payment methods",
        promotions: "Promotions"
      },
      
      profile: {
        title: "My Profile",
        myProfile: "My Profile",
        username: "Username",
        fullName: "Full Name",
        firstName: "First Name",
        lastName: "Last Name",
        email: "Email",
        phone: "Phone",
        whatsapp: "WhatsApp",
        personalInformation: "Personal Information",
        myOrders: "My Orders",
        language: "Language",
        edit: "Edit Profile",
        back: "Back",
        logout: "Logout"
      },
      
      cart: {
        title: "Cart",
        back: "Back",
        empty: "Your cart is empty",
        orderSummary: "Order Summary",
        subtotal: "Subtotal",
        deliveryFee: "Delivery Fee",
        total: "Total",
        deliveryDetails: "Delivery Details",
        deliveryType: "Delivery Type",
        delivery: "Delivery",
        pickup: "Pickup",
        address: "Address",
        addressPlaceholder: "Enter your delivery address",
        phone: "Phone",
        clear: "Clear Cart",
        submitOrder: "Submit Order",
        notes: "Order Notes",
        notePlaceholder: "Add any special instructions...",
        notesPlaceholder: "Add any special instructions...",
        price: "Price",
        quantity: "Quantity",
        remove: "Remove"
      },
      
      restaurants: {
        title: "Restaurants",
        backToHome: "Back to Home",
        filterByCategory: "Filter by Category",
        all: "All",
        open: "Open",
        minOrder: "Min. Order",
        unit: {
          cfa: "FCFA",
          min: "min"
        },
        noRestaurants: "No restaurants found",
        noRestaurantsDesc: "No restaurants match your search criteria or selected category."
      },
      
      restaurant: {
        dashboard: "Restaurant Dashboard",
        delivery: "Delivery",
        minOrder: "Min. Order",
        addedToCart: "added to Cart",
        loadingInfo: "Loading restaurant information...",
        loadingStats: "Loading statistics...",
        averageBasket: "Average Basket",
        recentOrders: "Recent Orders",
        currentOrders: "Current Orders", 
        recentReviews: "Recent Reviews",
        noReviews: "No reviews available",
        performance: "Performance",
        menu: "Menu",
        configuration: "Configuration",
        configurationDesc: "Manage restaurant settings",
        owner: "Owner",
        hours: "Opening Hours",
        restaurantName: "Restaurant Name",
        phone: "Phone",
        description: "Description",
        fullAddress: "Full Address",
        email: "Email",
        deliveryFee: "Delivery Fee",
        minimumOrder: "Minimum Order",
        deliveryTime: "Delivery Time",
        restaurantOpen: "Restaurant Open",
        openDesc: "Toggle restaurant availability",
        openingHours: "Opening Hours",
        ownerInfo: "Owner Information",
        firstName: "First Name",
        lastName: "Last Name",
        sidebar: {
          overview: "Overview",
          menu: "Menu", 
          orders: "Orders",
          reviews: "Reviews",
          reports: "Reports",
          profile: "Profile"
        },
        manage: "Manage",
        realTime: "Real Time",
        status: "Status",
        open: "Open",
        closed: "Closed",
        backToHome: "Back to Home",
        totalRevenue: "Total Revenue",
        todayRevenue: "Today's Revenue",
        totalOrders: "Total Orders",
        averageOrder: "Average Order",
        activeClients: "Active Clients",
        uniqueClients: "Unique Clients",
        pendingOrders: "Pending Orders",
        weekRevenue: "Weekly Revenue",
        ordersByHour: "Orders by Hour",
        menuInPreparation: "Menu in Preparation",
        menuInPreparationDesc: "We are preparing an amazing menu for you. Come back soon!",
        noOrders: "No orders available",
        information: "Information"
      },
      
      message: {
        loading: "Loading...",
        error: "Error",
        created: "Created successfully"
      },
      
      menu: {
        loading: "Loading menu...",
        manage: "Manage",
        manageDesc: "Manage your menu items",
        addDish: "Add Dish",
        available: "Available",
        unavailable: "Unavailable",
        addError: "Error adding dish",
        dishAdded: "Dish added successfully",
        dishUpdated: "Dish updated successfully",
        updateError: "Error updating dish",
        deleteConfirm: "Are you sure you want to delete this dish?",
        dishDeleted: "Dish deleted successfully",
        deleteError: "Error deleting dish",
        dishDeactivated: "Dish deactivated",
        dishActivated: "Dish activated",
        availabilityError: "Error updating availability",
        categoryAdded: "Category added successfully",
        categoryUpdated: "Category updated successfully", 
        categoryDeleted: "Category deleted successfully",
        categoryAddError: "Error adding category",
        categoryUpdateError: "Error updating category",
        categoryDeleteError: "Error deleting category",
        deleteCategoryConfirm: "Are you sure you want to delete this category?",
        fillRequired: "Please fill all required fields",
        restaurantIdMissing: "Restaurant ID is missing",
        noDishes: "No dishes found",
        addFirstDish: "Add your first dish",
        searchDish: "Search dishes...",
        description: "No description",
        others: "Others",
        name: "Name",
        dishImage: "Dish Image",
        category: "Category",
        price: "Price",
        descriptionLabel: "Description",
        enterCategoryName: "Enter category name",
        categoryDescriptionPlaceholder: "Enter category description (optional)"
      },
      
      navigation: {
        restaurants: "Restaurants"
      },
      
      reports: {
        salesPerformance: "Sales Performance",
        orderActivity: "Order Activity",  
        operationalEfficiency: "Operational Efficiency",
        pendingRate: "Pending Rate",
        revenuePerClient: "Revenue per Client",
        clientAnalysis: "Client Analysis",
        periodFilters: "Period Filters",
        today: "Today",
        generatePDF: "Generate PDF",
        print: "Print"
      },
      
      reviews: {
        averageRating: "Average Rating",
        basedOn: "Based on",
        totalreviews: "total reviews",
        totalReviews: "Total Reviews",
        clientReviews: "Client Reviews",
        responses: "Responses",
        responsesGiven: "Responses Given",
        noReviews: "No Reviews",
        noReviewsDesc: "No reviews available for this restaurant"
      },
      
      orderConfirmation: {
        confirmed: "Order Confirmed",
        sent: "Order sent",
        order: "Order",
        estimatedTime: "Estimated Time",
        minutes: "minutes",
        deliveryAddress: "Delivery Address",
        restaurantContact: "Restaurant Contact",
        orderDetails: "Order Details",
        total: "Total",
        notification: "Order notification",
        backHome: "Back to Home",
        trackOrder: "Track Order",
        loading: "Loading..."
      },
      
      orderTracking: {
        title: "Order Tracking",
        orderNumber: "Order Number",
        backToProfile: "Back to Profile",
        backToHome: "Back to Home",
        orderedOn: "Ordered On",
        inProgress: "In Progress",
        deliveryAddress: "Delivery Address",
        restaurantContact: "Restaurant Contact",
        orderStatus: "Order Status",
        estimatedTime: "Estimated Time",
        yourDeliverer: "Your Deliverer", 
        orderDetails: "Order Details",
        notFound: "Order not found",
        step: {
          pending: "Order Pending",
          inProgress: "In Progress",
          confirmed: "Order Confirmed",
          preparing: "Preparing",
          ready: "Ready for Pickup/Delivery",
          readyPickup: "Ready for Pickup",
          delivering: "Out for Delivery",
          delivered: "Delivered",
          collected: "Collected"
        },
        contactSupport: "Contact Support",
        loading: "Loading..."
      },
      
      orderStatus: {
        pending: "Pending",
        confirmed: "Confirmed",
        preparing: "Preparing",
        ready: "Ready",
        delivered: "Delivered",
        cancelled: "Cancelled",
        unknown: "Unknown Status"
      },
      
      admin: {
        dashboard: "Dashboard",
        restaurants: "Restaurants",
        categories: "Categories", 
        ads: "Ads",
        clients: "Clients",
        delivery: "Delivery",
        orders: "Orders",
        support: "Support",
        planning: "Planning",
        settings: "Settings",
        recentOrders: "Recent Orders",
        quickActions: "Quick Actions",
        addRestaurant: "Add Restaurant",
        manageUsers: "Manage Users", 
        viewAllOrders: "View All Orders",
        detailedReports: "Detailed Reports",
        noRecentOrders: "No Recent Orders",
         newOrdersAppearHere: "New orders will appear here",
         newOrderLabel: "New Orders",
        unknownRestaurant: "Unknown Restaurant",
        unknownCustomer: "Unknown Customer",
        stats: {
          totalOrders: "Total Orders",
          newClients: "New Clients",
          activeRestaurants: "Active Restaurants", 
          revenue: "Revenue",
          totalRevenue: "Total Revenue", 
          today: "Today",
          pending: "Pending",
          delivered: "Delivered",
          uniqueClients: "Unique Clients",
          recentOrders: "Recent Orders",
          noRecentOrders: "No recent orders",
          loadingStats: "Loading statistics...",
          statisticsFor: "Statistics for"
        }
      },
      
      common: {
        back: "Back",
        min: "min",
        loading: "Loading...",
        fcfa: "FCFA",
        articles: "articles",
        save: "Save",
        cart: "Cart",
        cancel: "Cancel",
        saving: "Saving..."
      },
      
      credentials: {
        title: "Credentials Management",
        description: "Update your login credentials safely",
        changeCredentials: "Change credentials",
        currentPassword: "Current password",
        currentPasswordPlaceholder: "Enter your current password",
        currentPasswordHelper: "Required to validate changes",
        currentPasswordRequired: "Current password is required",
        newUsername: "New username",
        newUsernamePlaceholder: "new_username",
        newUsernameHelper: "Leave blank if you don't want to change the username",
        newPassword: "New password",
        newPasswordPlaceholder: "New password",
        newPasswordHelper: "Password must contain at least 6 characters. Leave blank if you don't want to change it",
        confirmPassword: "Confirm new password",
        confirmPasswordPlaceholder: "Confirm password",
        optional: "optional",
        passwordMismatch: "Passwords do not match",
        noChangesError: "Please modify at least one field",
        userNotFound: "User not found",
        incorrectCurrentPassword: "Incorrect current password",
        changeSuccess: "Credentials changed successfully",
        usernamePasswordChangeSuccess: "Username and password changed successfully",
        usernameChangeSuccess: "Username changed successfully",
        passwordChangeSuccess: "Password changed successfully",
        changeError: "Error changing credentials",
        changing: "Changing...",
        usernameChangeNote: "Changing username will require a new login.",
        modify: "Change Credentials",
        success: "Credentials updated successfully",
        reconnectInfo: "You will be signed out and need to log in again",
        modifying: "Updating...",
        modify_action: "Update Credentials",
        notes: "Important Notes:",
        note1: "Current password is required for security verification",
        note2: "Username change will require a new login session",
        note3: "Password must be at least 6 characters long",
        errors: {
          invalidSession: "Invalid session",
          currentPasswordRequired: "Current password is required",
          usernameRequired: "Username is required",
          passwordMismatch: "Passwords do not match",
          passwordTooShort: "Password must be at least 6 characters",
          emailNotFound: "Email not found",
          incorrectPassword: "Current password is incorrect",
          updateError: "Error updating credentials",
          profileUpdateError: "Error updating profile"
        }
      },
      
      username: {
        rules: "Username must be",
        charactersAllowed: "characters (letters, numbers, underscore only)",
        emailGenerated: "Email will be:",
        checking: "Checking availability...",
        available: "Username available",
        exists: "This username is already taken",
        suggestions: "Suggestions:",
        suggestionsTitle: "Available suggestions:"
      },
      
      footer: {
        description: "Fast and reliable food delivery platform",
        quickLinks: "Quick Links",
        restaurants: "Restaurants",
        register: "Register",
        information: "Information",
        about: "About Us",
        contact: "Contact",
        terms: "Terms of Service",
        privacy: "Privacy Policy",
        rights: "All rights reserved",
        login: "Login"
      },
      
      payment: {
        cash: "Cash",
        cashDesc: "Pay on delivery",
        mobileMoney: "Mobile Money",
        mobileMoneyDesc: "Pay with mobile money",
        card: "Credit Card",
        cardDesc: "Pay with credit/debit card"
      },

      deliverer: {
        dashboard: "Deliverer Dashboard",
        availability: "Availability",
        online: "Online",
        offline: "Offline",
        available: "Available",
        unavailable: "Unavailable",
        toggleAvailability: "Toggle Availability",
        currentStatus: "Current Status",
        loadingInfo: "Loading deliverer information...",
        
        orders: {
          title: "Orders",
          pending: "Pending Orders",
          accepted: "Accepted Orders",
          history: "Order History",
          noPendingOrders: "No pending orders",
          noAcceptedOrders: "No accepted orders", 
          noHistoryOrders: "No order history",
          newOrdersWillAppear: "New orders will appear here",
          acceptedOrdersWillAppear: "Accepted orders will appear here",
          deliveredOrdersWillAppear: "Delivered orders will appear here"
        },

        orderDetails: {
          restaurant: "Restaurant",
          customer: "Customer",
          address: "Address",
          distance: "Distance",
          deliveryFee: "Delivery Fee",
          commission: "Commission",
          estimatedTime: "Estimated Time",
          orderTotal: "Order Total",
          accept: "Accept",
          decline: "Decline",
          navigate: "Navigate",
          call: "Call",
          
          status: {
            assigned: "Assigned to you",
            accepted: "Accepted",
            pickingUp: "Picking up",
            delivering: "Delivering",
            delivered: "Delivered"
          },

          steps: {
            arrivedAtRestaurant: "Arrived at Restaurant",
            pickedUpOrder: "Picked up Order", 
            enRoute: "En Route",
            delivered: "Delivered"
          }
        },

        stats: {
          title: "Statistics",
          todayEarnings: "Today's Earnings",
          totalDeliveries: "Total Deliveries",
          averageRating: "Average Rating",
          completionRate: "Completion Rate",
          todayDeliveries: "Today's Deliveries",
          weeklyEarnings: "Weekly Earnings",
          balance: "Current Balance",
          earnings: "Earnings",
          todayPerformance: "Today's Performance",
          overallPerformance: "Overall Performance",
          finances: "Finances",
          averageTime: "Average Time",
          goodTiming: "Good timing!",
          excellent: "Excellent",
          thisWeek: "This week",
          sinceStart: "Since the start",
          evaluations: "evaluations",
          availableForWithdrawal: "Available for withdrawal",
          withdraw: "Withdraw",
          history: "History",
          totalEarnings: "Total Earnings",
          sinceRegistration: "Since your registration",
          thisMonth: "This month:",
          deliveriesThisMonth: "Deliveries this month:",
          deliveries: "deliveries",
          averagePerDelivery: "Average per delivery",
          noDelivery: "No delivery"
        },

        profile: {
          title: "Profile",
          personalInfo: "Personal Information",
          name: "Name",
          phone: "Phone",
          whatsapp: "WhatsApp",
          vehicle: "Vehicle",
          zone: "Zone",
          earnings: "Earnings",
          paymentHistory: "Payment History",
          settings: "Settings",
          language: "Language"
        },

        navigation: {
          toRestaurant: "Navigate to Restaurant",
          toCustomer: "Navigate to Customer",
          openMaps: "Open in Maps"
        }
      }
    }
  },
  fr: {
    translation: {
      welcome: "Bienvenue",
      register: "S'inscrire",
      logout: "Déconnexion",
      loading: "Chargement...",
      error: "Erreur",
      success: "Succès",
      name: "Nom",
      email: "Email",
      phone: "Téléphone",
      address: "Adresse",
      description: "Description",
      price: "Prix",
      image: "Image",
      status: "Statut",
      active: "Actif",
      inactive: "Inactif",
      search: "Rechercher",
      add: "Ajouter",
      edit: "Modifier",
      delete: "Supprimer",
      save: "Enregistrer",
      cancel: "Annuler",
      submit: "Soumettre",
      back: "Retour",
      items: "Articles",
      
      auth: {
        login: "Connexion",
        register: "S'inscrire",
        logout: "Déconnexion",
        backToHome: "Retour à l'accueil",
        usernamePlaceholder: "Entrez votre nom d'utilisateur",
        firstName: "Prénom",
        lastName: "Nom",
        password: "Mot de passe",
        confirmPassword: "Confirmer le mot de passe",
        hasAccount: "Vous avez déjà un compte ?",
        registerDesc: "Créez votre compte pour commencer",
        registerError: "Échec de l'inscription",
        registerSuccess: "Inscription réussie",
        signOut: {
          button: 'Desconectar',
          success: 'Déconnexion réussie',
          error: 'Erreur lors de la déconnexion'
        }
      },
      
      login: {
        title: "Connexion",
        description: "Connectez-vous à votre compte",
        password: "Mot de passe",
        noAccount: "Vous n'avez pas de compte ?",
        register: "S'inscrire",
        submit: "Se connecter",
        connecting: "Connexion...",
        successTitle: "Connexion réussie",
        successMessage: "Bienvenue !",
        invalidCredentials: "Nom d'utilisateur ou mot de passe incorrect",
        tooManyRequests: "Trop de tentatives de connexion. Veuillez réessayer plus tard.",
        errorDefault: "Connexion échouée. Veuillez réessayer."
      },
      
      password: {
        minLength: "Minimum 6 caractères",
        mismatch: "Les mots de passe ne correspondent pas"
      },
      
      time: {
        minutes: "minutes"
      },
      
      unit: {
        fcfa: "FCFA"
      },
      
      button: {
        save: "Enregistrer",
        cancel: "Annuler"
      },

      settings: {
        general: "Paramètres généraux",
        delivery: "Paramètres de livraison", 
        notifications: "Notifications",
        maintenance: "Maintenance",
        language: "Langue",
        siteName: "Nom du site",
        siteDescription: "Description du site",
        adminEmail: "Email administrateur",
        supportPhone: "Téléphone support",
        deliveryFee: "Frais de livraison",
        minOrder: "Commande minimum",
        maxDistance: "Distance maximum",
        emailNotifications: "Notifications email", 
        smsNotifications: "Notifications SMS",
        maintenanceMode: "Mode maintenance",
        autoAcceptOrders: "Accepter automatiquement",
        defaultLanguage: "Langue par défaut"
      },
      
      home: {
        title: "Commandez votre nourriture préférée",
        subtitle: "Livraison rapide à votre porte",
        orderNow: "Commander maintenant",
        browseCategories: "Parcourir les catégories",
        popularRestaurants: "Restaurants populaires",
        seeAllRestaurants: "Voir tous les restaurants",
        whyChooseUs: "Pourquoi nous choisir",
        fastDelivery: "Livraison rapide",
        fastDeliveryDesc: "Recevez votre nourriture en 30 minutes ou moins",
        qualityGuaranteed: "Qualité garantie",
        qualityGuaranteedDesc: "Seulement les meilleurs restaurants et ingrédients frais",
        securePayment: "Paiement sécurisé",
        securePaymentDesc: "Méthodes de paiement sûres et sécurisées",
        promotions: "Promotions"
      },
      
      profile: {
        title: "Mon Profil",
        myProfile: "Mon Profil",
        username: "Nom d'utilisateur",
        fullName: "Nom complet",
        firstName: "Prénom",
        lastName: "Nom",
        email: "Email",
        phone: "Téléphone",
        whatsapp: "WhatsApp",
        personalInformation: "Informations personnelles",
        myOrders: "Mes commandes",
        language: "Langue",
        edit: "Modifier le profil",
        back: "Retour",
        logout: "Déconnexion"
      },
      
      cart: {
        title: "Panier",
        back: "Retour",
        empty: "Votre panier est vide",
        orderSummary: "Résumé de la commande",
        subtotal: "Sous-total",
        deliveryFee: "Frais de livraison",
        total: "Total",
        deliveryDetails: "Détails de livraison",
        deliveryType: "Type de livraison",
        delivery: "Livraison",
        pickup: "À emporter",
        address: "Adresse",
        addressPlaceholder: "Entrez votre adresse de livraison",
        phone: "Téléphone",
        clear: "Vider le panier",
        submitOrder: "Passer commande",
        notes: "Notes de commande",
        notePlaceholder: "Ajouter des instructions spéciales...",
        notesPlaceholder: "Ajouter des instructions spéciales...",
        price: "Prix",
        quantity: "Quantité",
        remove: "Retirer"
      },
      
      restaurants: {
        title: "Restaurants",
        backToHome: "Retour à l'accueil",
        filterByCategory: "Filtrer par catégorie",
        all: "Tous",
        open: "Ouvert",
        minOrder: "Commande min.",
        unit: {
          cfa: "FCFA",
          min: "min"
        },
        noRestaurants: "Aucun restaurant trouvé",
        noRestaurantsDesc: "Aucun restaurant ne correspond à vos critères de recherche ou à la catégorie sélectionnée."
      },
      
      restaurant: {
        dashboard: "Tableau de bord restaurant",
        delivery: "Livraison",
        minOrder: "Commande min.",
        addedToCart: "ajouté au panier",
        loadingInfo: "Chargement des informations du restaurant...",
        loadingStats: "Chargement des statistiques...",
        averageBasket: "Panier moyen",
        recentOrders: "Commandes récentes",
        currentOrders: "Commandes en cours",
        recentReviews: "Avis récents",
        noReviews: "Aucun avis disponible",
        performance: "Performance",
        menu: "Menu",
        configuration: "Configuration",
        configurationDesc: "Gérer les paramètres du restaurant",
        owner: "Propriétaire",
        hours: "Heures d'ouverture",
        restaurantName: "Nom du restaurant",
        phone: "Téléphone",
        description: "Description",
        fullAddress: "Adresse complète",
        email: "Email",
        deliveryFee: "Frais de livraison",
        minimumOrder: "Commande minimum",
        deliveryTime: "Temps de livraison",
        restaurantOpen: "Restaurant ouvert",
        openDesc: "Basculer la disponibilité du restaurant",
        openingHours: "Heures d'ouverture",
        ownerInfo: "Informations du propriétaire",
        firstName: "Prénom",
        lastName: "Nom",
        sidebar: {
          overview: "Aperçu",
          menu: "Menu",
          orders: "Commandes", 
          reviews: "Avis",
          reports: "Rapports",
          profile: "Profil"
        },
        manage: "Gérer",
        realTime: "Temps réel",
        status: "Statut",
        open: "Ouvert",
        closed: "Fermé",
        backToHome: "Retour à l'accueil",
        totalRevenue: "Chiffre d'affaires total",
        todayRevenue: "Chiffre d'affaires du jour",
        totalOrders: "Total des commandes",
        averageOrder: "Commande moyenne",
        activeClients: "Clients actifs",
        uniqueClients: "Clients uniques",
        pendingOrders: "Commandes en attente",
        weekRevenue: "Chiffre d'affaires hebdomadaire",
        ordersByHour: "Commandes par heure",
        menuInPreparation: "Menu en préparation",
        menuInPreparationDesc: "Nous préparons un menu incroyable pour vous. Revenez bientôt !",
        noOrders: "Aucune commande disponible",
        information: "Informations"
      },
      
      message: {
        loading: "Chargement...",
        error: "Erreur",
        created: "Créé avec succès"
      },
      
      menu: {
        loading: "Chargement du menu...",
        manage: "Gérer",
        manageDesc: "Gérer vos articles de menu",
        addDish: "Ajouter un plat",
        available: "Disponible",
        unavailable: "Indisponible",
        addError: "Erreur lors de l'ajout du plat",
        dishAdded: "Plat ajouté avec succès",
        dishUpdated: "Plat mis à jour avec succès",
        updateError: "Erreur lors de la mise à jour du plat",
        deleteConfirm: "Êtes-vous sûr de vouloir supprimer ce plat ?",
        dishDeleted: "Plat supprimé avec succès",
        deleteError: "Erreur lors de la suppression du plat",
        dishDeactivated: "Plat désactivé",
        dishActivated: "Plat activé",
        availabilityError: "Erreur lors de la mise à jour de la disponibilité",
        categoryAdded: "Catégorie ajoutée avec succès",
        categoryUpdated: "Catégorie modifiée avec succès",
        categoryDeleted: "Catégorie supprimée avec succès", 
        categoryAddError: "Erreur lors de l'ajout de la catégorie",
        categoryUpdateError: "Erreur lors de la modification de la catégorie",
        categoryDeleteError: "Erreur lors de la suppression de la catégorie",
        deleteCategoryConfirm: "Êtes-vous sûr de vouloir supprimer cette catégorie ?",
        fillRequired: "Veuillez remplir tous les champs requis",
        restaurantIdMissing: "ID du restaurant manquant",
        noDishes: "Aucun plat trouvé",
        addFirstDish: "Ajoutez votre premier plat",
        searchDish: "Rechercher des plats...",
        description: "Aucune description",
        others: "Autres",
        name: "Nom",
        dishImage: "Image du plat",
        category: "Catégorie",
        price: "Prix",
        descriptionLabel: "Description",
        enterCategoryName: "Entrez le nom de la catégorie",
        categoryDescriptionPlaceholder: "Entrez la description de la catégorie (optionnel)"
      },
      
      navigation: {
        restaurants: "Restaurants"
      },
      
      reports: {
        salesPerformance: "Performance des ventes",
        orderActivity: "Activité des commandes",
        operationalEfficiency: "Efficacité opérationnelle",
        pendingRate: "Taux en attente",
        revenuePerClient: "Revenus par client",
        clientAnalysis: "Analyse client",
        periodFilters: "Filtres de période",
        today: "Aujourd'hui",
        generatePDF: "Générer PDF",
        print: "Imprimer"
      },
      
      reviews: {
        averageRating: "Note moyenne",
        basedOn: "Basé sur",
        totalreviews: "avis au total",
        totalReviews: "Total des avis",
        clientReviews: "Avis clients",
        responses: "Réponses",
        responsesGiven: "Réponses données",
        noReviews: "Aucun avis",
        noReviewsDesc: "Aucun avis disponible pour ce restaurant"
      },
      
      orderConfirmation: {
        confirmed: "Commande confirmée",
        sent: "Commande envoyée",
        order: "Commande",
        estimatedTime: "Temps estimé",
        minutes: "minutes",
        deliveryAddress: "Adresse de livraison",
        restaurantContact: "Contact restaurant",
        orderDetails: "Détails de la commande",
        total: "Total",
        notification: "Notification de commande",
        backHome: "Retour à l'accueil",
        trackOrder: "Suivre la commande",
        loading: "Chargement..."
      },
      
      orderTracking: {
        title: "Suivi de commande",
        orderNumber: "Numéro de commande",
        backToProfile: "Retour au profil",
        backToHome: "Retour à l'accueil",
        orderedOn: "Commandé le",
        inProgress: "En cours",
        deliveryAddress: "Adresse de livraison",
        restaurantContact: "Contact restaurant",
        orderStatus: "Statut de la commande",
        estimatedTime: "Heure estimée",
        yourDeliverer: "Votre livreur",
        orderDetails: "Détails de la commande", 
        notFound: "Commande introuvable",
        step: {
          pending: "Commande en attente",
          inProgress: "En cours",
          confirmed: "Commande confirmée",
          preparing: "En préparation",
          ready: "Prêt pour livraison",
          readyPickup: "Prêt pour retrait",
          delivering: "En cours de livraison",
          delivered: "Livré",
          collected: "Récupéré"
        },
        contactSupport: "Contacter le support",
        loading: "Chargement..."
      },
      
      orderStatus: {
        pending: "En attente",
        confirmed: "Confirmé",
        preparing: "En préparation", 
        ready: "Prêt",
        delivered: "Livré",
        cancelled: "Annulé",
        unknown: "Statut inconnu"
      },
      
      admin: {
        dashboard: "Tableau de bord",
        restaurants: "Restaurants",
        categories: "Catégories", 
        ads: "Publicités",
        clients: "Clients",
        delivery: "Livraison",
        orders: "Commandes",
        support: "Support",
        planning: "Planning",
        settings: "Paramètres",
        recentOrders: "Commandes récentes",
        quickActions: "Actions rapides",
        addRestaurant: "Ajouter un restaurant",
        manageUsers: "Gérer les utilisateurs",
        viewAllOrders: "Voir toutes les commandes", 
        detailedReports: "Rapports détaillés",
        noRecentOrders: "Aucune commande récente",
         newOrdersAppearHere: "Les nouvelles commandes apparaîtront ici",
         newOrderLabel: "Nouvelles Commandes",
        unknownRestaurant: "Restaurant inconnu",
        unknownCustomer: "Client inconnu",
        stats: {
          totalOrders: "Total Commandes",
          newClients: "Nouveaux Clients",
          activeRestaurants: "Restaurants Actifs", 
          revenue: "Revenus",
          totalRevenue: "Revenus Totaux",
          today: "Aujourd'hui",
          pending: "En Attente",
          delivered: "Livrées",
          uniqueClients: "Clients Uniques", 
          recentOrders: "Commandes Récentes",
          noRecentOrders: "Aucune commande récente",
          loadingStats: "Chargement des statistiques...",
          statisticsFor: "Statistiques de"
        }
      },
      
      common: {
        back: "Retour",
        min: "min",
        loading: "Chargement...",
        fcfa: "FCFA",
        articles: "articles",
        save: "Enregistrer",
        cart: "Panier",
        cancel: "Annuler",
        saving: "Enregistrement..."
      },
      
      credentials: {
        title: "Gestion des Identifiants",
        description: "Mettez à jour vos identifiants de connexion en toute sécurité",
        changeCredentials: "Changer les identifiants",
        currentPassword: "Mot de passe actuel",
        currentPasswordPlaceholder: "Saisissez votre mot de passe actuel",
        currentPasswordHelper: "Requis pour valider les modifications",
        currentPasswordRequired: "Le mot de passe actuel est requis",
        newUsername: "Nouveau nom d'utilisateur",
        newUsernamePlaceholder: "nouveau_nom_utilisateur",
        newUsernameHelper: "Laissez vide si vous ne souhaitez pas changer le nom d'utilisateur",
        newPassword: "Nouveau mot de passe",
        newPasswordPlaceholder: "Nouveau mot de passe",
        newPasswordHelper: "Le mot de passe doit contenir au moins 6 caractères. Laissez vide si vous ne souhaitez pas le changer",
        confirmPassword: "Confirmer le nouveau mot de passe",
        confirmPasswordPlaceholder: "Confirmer le mot de passe",
        optional: "optionnel",
        passwordMismatch: "Les mots de passe ne correspondent pas",
        noChangesError: "Veuillez modifier au moins un champ",
        userNotFound: "Utilisateur non trouvé",
        incorrectCurrentPassword: "Mot de passe actuel incorrect",
        changeSuccess: "Identifiants modifiés avec succès",
        usernamePasswordChangeSuccess: "Nom d'utilisateur et mot de passe modifiés avec succès",
        usernameChangeSuccess: "Nom d'utilisateur modifié avec succès",
        passwordChangeSuccess: "Mot de passe modifié avec succès",
        changeError: "Erreur lors de la modification des identifiants",
        changing: "Modification...",
        usernameChangeNote: "Le changement de nom d'utilisateur nécessitera une nouvelle connexion.",
        modify: "Changer les identifiants",
        success: "Identifiants mis à jour avec succès",
        reconnectInfo: "Vous allez être déconnecté et devrez vous reconnecter",
        modifying: "Mise à jour...",
        modify_action: "Mettre à jour les identifiants",
        notes: "Notes importantes :",
        note1: "Le mot de passe actuel est requis pour la vérification de sécurité",
        note2: "Le changement de nom d'utilisateur nécessitera une nouvelle session de connexion",
        note3: "Le mot de passe doit contenir au moins 6 caractères",
        errors: {
          invalidSession: "Session invalide",
          currentPasswordRequired: "Le mot de passe actuel est requis",
          usernameRequired: "Le nom d'utilisateur est requis",
          passwordMismatch: "Les mots de passe ne correspondent pas",
          passwordTooShort: "Le mot de passe doit contenir au moins 6 caractères",
          emailNotFound: "Email non trouvé",
          incorrectPassword: "Le mot de passe actuel est incorrect",
          updateError: "Erreur lors de la mise à jour des identifiants",
          profileUpdateError: "Erreur lors de la mise à jour du profil"
        }
      },
      
      username: {
        rules: "Le nom d'utilisateur doit avoir",
        charactersAllowed: "caractères (lettres, chiffres, underscore uniquement)",
        emailGenerated: "L'email sera :",
        checking: "Vérification de la disponibilité...",
        available: "Nom d'utilisateur disponible",
        exists: "Ce nom d'utilisateur est déjà pris",
        suggestions: "Suggestions :",
        suggestionsTitle: "Suggestions disponibles :"
      },
      
      footer: {
        description: "Plateforme de livraison de nourriture rapide et fiable",
        quickLinks: "Liens rapides",
        restaurants: "Restaurants",
        register: "S'inscrire",
        information: "Information",
        about: "À propos",
        contact: "Contact",
        terms: "Conditions d'utilisation",
        privacy: "Politique de confidentialité",
        rights: "Tous droits réservés",
        login: "Connexion"
      },
      
      payment: {
        cash: "Espèces",
        cashDesc: "Paiement à la livraison",
        mobileMoney: "Mobile Money",
        mobileMoneyDesc: "Payer avec mobile money",
        card: "Carte bancaire",
        cardDesc: "Payer avec carte de crédit/débit"
      },

      deliverer: {
        dashboard: "Tableau de bord Livreur",
        availability: "Disponibilité",
        online: "En ligne",
        offline: "Hors ligne",
        available: "Disponible",
        unavailable: "Indisponible",
        toggleAvailability: "Basculer la disponibilité",
        currentStatus: "Statut actuel",
        loadingInfo: "Chargement des informations du livreur...",
        loadingError: "Impossible de charger les informations du livreur",
        
        orders: {
          title: "Mes commandes",
          pending: "En attente",
          accepted: "Acceptées", 
          history: "Historique",
          noPendingOrders: "Aucune commande en attente",
          noAcceptedOrders: "Aucune commande acceptée", 
          noHistoryOrders: "Aucun historique de commandes",
          newOrdersWillAppear: "Les nouvelles commandes apparaîtront ici",
          acceptedOrdersWillAppear: "Les commandes acceptées apparaîtront ici",
          deliveredOrdersWillAppear: "Les commandes livrées apparaîtront ici",
          viewMyOrders: "Voir mes commandes",
          viewAllOrders: "Voir toutes les commandes", 
          allAvailableOrders: "Toutes les commandes disponibles",
          noOrdersAvailable: "Aucune commande disponible",
          noOrdersAvailableDesc: "Il n'y a actuellement aucune commande disponible sur la plateforme."
        },

        orderDetails: {
          restaurant: "Restaurant",
          customer: "Client",
          address: "Adresse",
          distance: "Distance",
          deliveryFee: "Frais de livraison",
          commission: "Commission",
          estimatedTime: "Temps estimé",
          orderTotal: "Total de la commande",
          accept: "Accepter",
          decline: "Refuser",
          navigate: "Naviguer",
          call: "Appeler",
          accepting: "Acceptation...",
          acceptSuccess: "Commande acceptée avec succès!",
          acceptError: "Erreur lors de l'acceptation de la commande",
          declined: "Commande refusée",
          stepCompleted: "Étape complétée",
          statusUpdateError: "Erreur lors de la mise à jour du statut",
          navigationRestaurant: "Navigation vers le restaurant ouverte",
          navigationCustomer: "Navigation vers le client ouverte",
          pickup: "Récupération",
          delivery: "Livraison",
          orderedItems: "Articles commandés:",
          totalOrder: "Total commande:",
          deliveryProgress: "Progression de la livraison:",
          markAs: "Marquer comme:",
          deliveredOn: "Livrée le",
          
          status: {
            assigned: "Assigné à vous",
            accepted: "Accepté",
            pickingUp: "Récupération en cours",
            delivering: "En livraison",
            delivered: "Livré",
            new: "Nouvelle",
            completed: "Livrée",
            unknown: "Inconnue"
          },

          steps: {
            arrivedAtRestaurant: "Arrivé au restaurant",
            pickedUpOrder: "Commande récupérée", 
            enRoute: "En route",
            delivered: "Livré"
          }
        },

        stats: {
          title: "Statistiques",
          todayEarnings: "Gains d'aujourd'hui",
          totalDeliveries: "Total des livraisons",
          averageRating: "Note moyenne",
          completionRate: "Taux de completion",
          todayDeliveries: "Livraisons d'aujourd'hui",
          weeklyEarnings: "Gains hebdomadaires",
          balance: "Solde actuel",
          earnings: "Gains",
          todayPerformance: "Performance d'aujourd'hui",
          overallPerformance: "Performance globale",
          finances: "Finances",
          averageTime: "Temps moyen",
          goodTiming: "Très bon timing!",
          excellent: "Excellent",
          thisWeek: "Cette semaine",
          sinceStart: "Depuis le début",
          evaluations: "évaluations",
          availableForWithdrawal: "Disponible pour retrait",
          withdraw: "Retirer",
          history: "Historique",
          totalEarnings: "Gains totaux",
          sinceRegistration: "Depuis votre inscription",
          thisMonth: "Ce mois:",
          deliveriesThisMonth: "Livraisons ce mois:",
          deliveries: "livraisons",
          averagePerDelivery: "Moyenne par livraison",
          noDelivery: "Aucune livraison"
        },

        profile: {
          title: "Profil",
          personalInfo: "Informations personnelles",
          name: "Nom",
          phone: "Téléphone",
          whatsapp: "WhatsApp",
          vehicle: "Véhicule",
          zone: "Zone",
          earnings: "Gains",
          paymentHistory: "Historique des paiements",
          settings: "Paramètres",
          language: "Langue"
        },

        navigation: {
          toRestaurant: "Naviguer vers le restaurant",
          toCustomer: "Naviguer vers le client",
          openMaps: "Ouvrir dans Maps"
        },
        
        // Withdrawals and earnings
        withdraw: {
          title: 'Retirer des fonds',
          availableBalance: 'Solde disponible',
          amountToWithdraw: 'Montant à retirer',
          confirm: 'Confirmer le retrait',
          success: 'Retrait effectué avec succès',
          error: 'Erreur lors du retrait',
          invalidAmount: 'Montant invalide',
          insufficientBalance: 'Solde insuffisant',
          note: 'Les fonds seront transférés sous 24-48h ouvrables'
        },
        history: {
          title: 'Historique des gains',
          noRecords: 'Aucun historique disponible'
        },
        earnings: {
          deliveryFee: 'Frais de livraison',
          tip: 'Pourboire',
          bonus: 'Bonus',
          payout: 'Retrait',
          penalty: 'Pénalité'
        }
      },
      
      // Category management
      category: {
        created: 'Catégorie créée avec succès',
        updated: 'Catégorie mise à jour avec succès',
        deleted: 'Catégorie supprimée avec succès'
      }
    }
  },
  es: {
    translation: {
      welcome: "Bienvenido",
      register: "Registrarse",
      logout: "Cerrar sesión",
      loading: "Cargando...",
      error: "Error",
      success: "Éxito",
      name: "Nombre",
      email: "Email",
      phone: "Teléfono",
      address: "Dirección",
      description: "Descripción",
      price: "Precio",
      image: "Imagen",
      status: "Estado",
      active: "Activo",
      inactive: "Inactivo",
      search: "Buscar",
      add: "Agregar",
      edit: "Editar",
      delete: "Eliminar",
      save: "Guardar",
      cancel: "Cancelar",
      submit: "Enviar",
      back: "Volver",
      items: "Artículos",
      
      auth: {
        login: "Iniciar sesión",
        register: "Registrarse",
        logout: "Cerrar sesión",
        backToHome: "Volver al inicio",
        usernamePlaceholder: "Ingrese su nombre de usuario",
        firstName: "Nombre",
        lastName: "Apellido",
        password: "Contraseña",
        confirmPassword: "Confirmar contraseña",
        hasAccount: "¿Ya tienes una cuenta?",
        registerDesc: "Crea tu cuenta para comenzar",
        registerError: "Error de registro",
        registerSuccess: "Registro exitoso",
        signOut: {
          button: 'Desconectar',
          success: 'Desconexión exitosa',
          error: 'Error al desconectarse'
        }
      },
      
      login: {
        title: "Iniciar sesión",
        description: "Inicia sesión en tu cuenta",
        password: "Contraseña",
        noAccount: "¿No tienes una cuenta?",
        register: "Registrarse",
        submit: "Iniciar Sesión",
        connecting: "Conectando...",
        successTitle: "Inicio de sesión exitoso",
        successMessage: "¡Bienvenido de vuelta!",
        invalidCredentials: "Nombre de usuario o contraseña incorrectos",
        tooManyRequests: "Demasiados intentos de inicio de sesión. Inténtalo de nuevo más tarde.",
        errorDefault: "Error de inicio de sesión. Inténtalo de nuevo."
      },
      
      password: {
        minLength: "Mínimo 6 caracteres",
        mismatch: "Las contraseñas no coinciden"
      },
      
      time: {
        minutes: "minutos"
      },
      
      unit: {
        fcfa: "FCFA"
      },
      
      button: {
        save: "Guardar",
        cancel: "Cancelar"
      },

      settings: {
        general: "Configuración general",
        delivery: "Configuración de entrega", 
        notifications: "Notificaciones",
        maintenance: "Mantenimiento",
        language: "Idioma",
        siteName: "Nombre del sitio",
        siteDescription: "Descripción del sitio",
        adminEmail: "Email administrador",
        supportPhone: "Teléfono soporte",
        deliveryFee: "Tarifa de entrega",
        minOrder: "Pedido mínimo",
        maxDistance: "Distancia máxima",
        emailNotifications: "Notificaciones email", 
        smsNotifications: "Notificaciones SMS",
        maintenanceMode: "Modo mantenimiento",
        autoAcceptOrders: "Aceptar automáticamente",
        defaultLanguage: "Idioma por defecto"
      },
      
      home: {
        title: "Pide tu comida favorita",
        subtitle: "Entrega rápida a tu puerta",
        orderNow: "Pedir ahora",
        browseCategories: "Explorar categorías",
        popularRestaurants: "Restaurantes populares",
        seeAllRestaurants: "Ver todos los restaurantes",
        whyChooseUs: "Por qué elegirnos",
        fastDelivery: "Entrega rápida",
        fastDeliveryDesc: "Recibe tu comida en 30 minutos o menos",
        qualityGuaranteed: "Calidad garantizada",
        qualityGuaranteedDesc: "Solo los mejores restaurantes e ingredientes frescos",
        securePayment: "Pago seguro",
        securePaymentDesc: "Métodos de pago seguros y protegidos",
        promotions: "Promociones"
      },
      
      profile: {
        title: "Mi Perfil",
        myProfile: "Mi Perfil",
        username: "Nombre de usuario",
        fullName: "Nombre completo",
        firstName: "Nombre",
        lastName: "Apellido",
        email: "Email",
        phone: "Teléfono",
        whatsapp: "WhatsApp",
        personalInformation: "Información personal",
        myOrders: "Mis pedidos",
        language: "Idioma",
        edit: "Editar perfil",
        back: "Volver",
        logout: "Cerrar sesión"
      },
      
      cart: {
        title: "Carrito",
        back: "Volver",
        empty: "Tu carrito está vacío",
        orderSummary: "Resumen del pedido",
        subtotal: "Subtotal",
        deliveryFee: "Costo de entrega",
        total: "Total",
        deliveryDetails: "Detalles de entrega",
        deliveryType: "Tipo de entrega",
        delivery: "Entrega",
        pickup: "Recoger",
        address: "Dirección",
        addressPlaceholder: "Ingrese su dirección de entrega",
        phone: "Teléfono",
        clear: "Vaciar carrito",
        submitOrder: "Realizar pedido",
        notes: "Notas del pedido",
        notePlaceholder: "Agregar instrucciones especiales...",
        notesPlaceholder: "Agregar instrucciones especiales...",
        price: "Precio",
        quantity: "Cantidad",
        remove: "Eliminar"
      },
      
      restaurants: {
        title: "Restaurantes",
        backToHome: "Volver al inicio",
        filterByCategory: "Filtrar por categoría",
        all: "Todos",
        open: "Abierto",
        minOrder: "Pedido mín.",
        unit: {
          cfa: "FCFA",
          min: "min"
        },
        noRestaurants: "No se encontraron restaurantes",
        noRestaurantsDesc: "Ningún restaurante coincide con tus criterios de búsqueda o categoría seleccionada."
      },
      
      restaurant: {
        dashboard: "Panel de restaurante",
        delivery: "Entrega",
        minOrder: "Pedido mín.",
        addedToCart: "agregado al carrito",
        loadingInfo: "Cargando información del restaurante...",
        loadingStats: "Cargando estadísticas...",
        averageBasket: "Canasta promedio",
        recentOrders: "Pedidos recientes",
        currentOrders: "Pedidos actuales",
        recentReviews: "Reseñas recientes",
        noReviews: "No hay reseñas disponibles",
        performance: "Rendimiento",
        menu: "Menú",
        configuration: "Configuración",
        configurationDesc: "Gestionar configuraciones del restaurante",
        owner: "Propietario",
        hours: "Horarios de apertura",
        restaurantName: "Nombre del restaurante",
        phone: "Teléfono",
        description: "Descripción",
        fullAddress: "Dirección completa",
        email: "Email",
        deliveryFee: "Tarifa de entrega",
        minimumOrder: "Pedido mínimo",
        deliveryTime: "Tiempo de entrega",
        restaurantOpen: "Restaurante abierto",
        openDesc: "Alternar disponibilidad del restaurante",
        openingHours: "Horarios de apertura",
        ownerInfo: "Información del propietario",
        firstName: "Nombre",
        lastName: "Apellido",
        sidebar: {
          overview: "Resumen",
          menu: "Menú",
          orders: "Pedidos",
          reviews: "Reseñas", 
          reports: "Reportes", 
          profile: "Perfil"
        },
        manage: "Gestionar",
        realTime: "Tiempo real",
        status: "Estado",
        open: "Abierto", 
        closed: "Cerrado",
        backToHome: "Volver al inicio",
        totalRevenue: "Ingresos totales",
        todayRevenue: "Ingresos de hoy",
        totalOrders: "Total de pedidos",
        averageOrder: "Pedido promedio",
        activeClients: "Clientes activos",
        uniqueClients: "Clientes únicos", 
        pendingOrders: "Pedidos pendientes",
        weekRevenue: "Ingresos semanales",
        ordersByHour: "Pedidos por hora",
        menuInPreparation: "Menú en preparación",
        menuInPreparationDesc: "Estamos preparando un menú increíble para ti. ¡Vuelve pronto!",
        noOrders: "No hay pedidos disponibles",
        information: "Información"
      },
      
      message: {
        loading: "Cargando...",
        error: "Error",
        created: "Creado exitosamente"
      },
      
      menu: {
        loading: "Cargando menú...",
        manage: "Gestionar",
        manageDesc: "Gestionar tus elementos del menú",
        addDish: "Agregar plato",
        available: "Disponible",
        unavailable: "No disponible",
        addError: "Error al agregar plato",
        dishAdded: "Plato agregado exitosamente",
        dishUpdated: "Plato actualizado exitosamente",
        updateError: "Error al actualizar plato",
        deleteConfirm: "¿Estás seguro de que quieres eliminar este plato?",
        dishDeleted: "Plato eliminado exitosamente",
        deleteError: "Error al eliminar plato",
        dishDeactivated: "Plato desactivado",
        dishActivated: "Plato activado",
        availabilityError: "Error al actualizar disponibilidad",
        categoryAdded: "Categoría agregada exitosamente",
        categoryUpdated: "Categoría actualizada exitosamente",
        categoryDeleted: "Categoría eliminada exitosamente",
        categoryAddError: "Error al agregar categoría",
        categoryUpdateError: "Error al actualizar categoría", 
        categoryDeleteError: "Error al eliminar categoría",
        deleteCategoryConfirm: "¿Estás seguro de que quieres eliminar esta categoría?",
        fillRequired: "Por favor complete todos los campos requeridos",
        restaurantIdMissing: "ID del restaurante faltante",
        noDishes: "No se encontraron platos",
        addFirstDish: "Agrega tu primer plato",
        searchDish: "Buscar platos...",
        description: "Sin descripción",
        others: "Otros",
        name: "Nombre",
        dishImage: "Imagen del plato",
        category: "Categoría",
        price: "Precio",
        descriptionLabel: "Descripción",
        enterCategoryName: "Ingrese el nombre de la categoría",
        categoryDescriptionPlaceholder: "Ingrese la descripción de la categoría (opcional)"
      },
      
      navigation: {
        restaurants: "Restaurantes"
      },
      
      reports: {
        salesPerformance: "Rendimiento de ventas",
        orderActivity: "Actividad de pedidos",
        operationalEfficiency: "Eficiencia operacional",
        pendingRate: "Tasa de pendientes",
        revenuePerClient: "Ingresos por cliente",
        clientAnalysis: "Análisis de clientes",
        periodFilters: "Filtros de período",
        today: "Hoy",
        generatePDF: "Generar PDF",
        print: "Imprimir"
      },
      
      reviews: {
        averageRating: "Calificación promedio",
        basedOn: "Basado en",
        totalreviews: "reseñas totales",
        totalReviews: "Reseñas totales",
        clientReviews: "Reseñas de clientes",
        responses: "Respuestas",
        responsesGiven: "Respuestas dadas",
        noReviews: "Sin reseñas",
        noReviewsDesc: "No hay reseñas disponibles para este restaurante"
      },
      
      orderConfirmation: {
        confirmed: "Pedido confirmado",
        sent: "Pedido enviado",
        order: "Pedido",
        estimatedTime: "Tiempo estimado",
        minutes: "minutos",
        deliveryAddress: "Dirección de entrega",
        restaurantContact: "Contacto del restaurante",
        orderDetails: "Detalles del pedido",
        total: "Total",
        notification: "Notificación de pedido",
        backHome: "Volver al inicio",
        trackOrder: "Rastrear pedido",
        loading: "Cargando..."
      },
      
      orderTracking: {
        title: "Seguimiento de pedido",
        orderNumber: "Número de pedido",
        backToProfile: "Volver al perfil",
        backToHome: "Volver al inicio",
        orderedOn: "Pedido el",
        inProgress: "En progreso",
        deliveryAddress: "Dirección de entrega",
        restaurantContact: "Contacto del restaurante",
        orderStatus: "Estado del pedido",
        estimatedTime: "Tiempo estimado",
        yourDeliverer: "Tu repartidor",
        orderDetails: "Detalles del pedido",
        notFound: "Pedido no encontrado", 
        step: {
          pending: "Pedido pendiente",
          inProgress: "En progreso",
          confirmed: "Pedido confirmado",
          preparing: "Preparando",
          ready: "Listo para entrega",
          readyPickup: "Listo para recoger",
          delivering: "En camino",
          delivered: "Entregado",
          collected: "Recogido"
        },
        contactSupport: "Contactar soporte",
        loading: "Cargando..."
      },
      
      orderStatus: {
        pending: "Pendiente",
        confirmed: "Confirmado",
        preparing: "Preparando",
        ready: "Listo", 
        delivered: "Entregado",
        cancelled: "Cancelado",
        unknown: "Estado Desconocido"
      },
      
      admin: {
        dashboard: "Panel de Control",
        restaurants: "Restaurantes",
        categories: "Categorías", 
        ads: "Anuncios",
        clients: "Clientes",
        delivery: "Entrega",
        orders: "Pedidos",
        support: "Soporte",
        planning: "Planificación",
        settings: "Configuración",
        recentOrders: "Pedidos Recientes",
        quickActions: "Acciones Rápidas", 
        addRestaurant: "Agregar Restaurante",
        manageUsers: "Gestionar Usuarios",
        viewAllOrders: "Ver Todos los Pedidos",
        detailedReports: "Reportes Detallados",
        noRecentOrders: "No hay pedidos recientes", 
         newOrdersAppearHere: "Los nuevos pedidos aparecerán aquí",
         newOrderLabel: "Nuevos Pedidos",
        unknownRestaurant: "Restaurante Desconocido",
        unknownCustomer: "Cliente Desconocido",
        stats: {
          totalOrders: "Total Pedidos",
          newClients: "Nuevos Clientes",
          activeRestaurants: "Restaurantes Activos", 
          revenue: "Ingresos",
          totalRevenue: "Ingresos Totales",
          today: "Hoy",
          pending: "Pendientes", 
          delivered: "Entregados",
          uniqueClients: "Clientes Únicos",
          recentOrders: "Pedidos Recientes", 
          noRecentOrders: "No hay pedidos recientes",
          loadingStats: "Cargando estadísticas...",
          statisticsFor: "Estadísticas de"
        }
      },
      
      common: {
        back: "Volver",
        min: "min",
        loading: "Cargando...",
        fcfa: "FCFA",
        articles: "artículos",
        save: "Guardar",
        cart: "Carrito",
        cancel: "Cancelar",
        saving: "Guardando..."
      },
      
      credentials: {
        title: "Gestión de Credenciales",
        description: "Actualice sus credenciales de acceso de forma segura",
        changeCredentials: "Cambiar credenciales",
        currentPassword: "Contraseña actual",
        currentPasswordPlaceholder: "Ingrese su contraseña actual",
        currentPasswordHelper: "Requerido para validar los cambios",
        currentPasswordRequired: "La contraseña actual es requerida",
        newUsername: "Nuevo nombre de usuario",
        newUsernamePlaceholder: "nuevo_usuario",
        newUsernameHelper: "Deje en blanco si no desea cambiar el nombre de usuario",
        newPassword: "Nueva contraseña",
        newPasswordPlaceholder: "Nueva contraseña",
        newPasswordHelper: "La contraseña debe tener al menos 6 caracteres. Deje en blanco si no desea cambiarla",
        confirmPassword: "Confirmar nueva contraseña",
        confirmPasswordPlaceholder: "Confirmar contraseña",
        optional: "opcional",
        passwordMismatch: "Las contraseñas no coinciden",
        noChangesError: "Por favor modifique al menos un campo",
        userNotFound: "Usuario no encontrado",
        incorrectCurrentPassword: "Contraseña actual incorrecta",
        changeSuccess: "Credenciales modificadas con éxito",
        usernamePasswordChangeSuccess: "Nombre de usuario y contraseña modificados con éxito",
        usernameChangeSuccess: "Nombre de usuario modificado con éxito",
        passwordChangeSuccess: "Contraseña modificada con éxito",
        changeError: "Error al modificar las credenciales",
        changing: "Modificando...",
        usernameChangeNote: "El cambio de nombre de usuario requerirá un nuevo inicio de sesión.",
        modify: "Cambiar credenciales",
        success: "Credenciales actualizadas exitosamente",
        reconnectInfo: "Será desconectado y necesitará iniciar sesión nuevamente",
        modifying: "Actualizando...",
        modify_action: "Actualizar credenciales",
        notes: "Notas importantes:",
        note1: "La contraseña actual es requerida para verificación de seguridad",
        note2: "El cambio de nombre de usuario requerirá una nueva sesión de acceso",
        note3: "La contraseña debe tener al menos 6 caracteres",
        errors: {
          invalidSession: "Sesión inválida",
          currentPasswordRequired: "La contraseña actual es requerida",
          usernameRequired: "El nombre de usuario es requerido",
          passwordMismatch: "Las contraseñas no coinciden",
          passwordTooShort: "La contraseña debe tener al menos 6 caracteres",
          emailNotFound: "Email no encontrado",
          incorrectPassword: "La contraseña actual es incorrecta",
          updateError: "Error al actualizar las credenciales",
          profileUpdateError: "Error al actualizar el perfil"
        }
      },
      
      username: {
        rules: "El nombre de usuario debe tener",
        charactersAllowed: "caracteres (letras, números, guión bajo únicamente)",
        emailGenerated: "El email será:",
        checking: "Verificando disponibilidad...",
        available: "Nombre de usuario disponible", 
        exists: "Este nombre de usuario ya está en uso",
        suggestions: "Sugerencias:",
        suggestionsTitle: "Sugerencias disponibles:"
      },
      
      footer: {
        description: "Plataforma de entrega de comida rápida y confiable",
        quickLinks: "Enlaces rápidos",
        restaurants: "Restaurantes",
        register: "Registrarse",
        information: "Información",
        about: "Acerca de",
        contact: "Contacto",
        terms: "Términos de servicio",
        privacy: "Política de privacidad",
        rights: "Todos los derechos reservados",
        login: "Iniciar sesión"
      },
      
      payment: {
        cash: "Efectivo",
        cashDesc: "Pagar en la entrega",
        mobileMoney: "Dinero móvil",
        mobileMoneyDesc: "Pagar con dinero móvil",
        card: "Tarjeta de crédito",
        cardDesc: "Pagar con tarjeta de crédito/débito"
      },

      deliverer: {
        dashboard: "Panel de Repartidor",
        availability: "Disponibilidad",
        online: "En línea",
        offline: "Desconectado",
        available: "Disponible",
        unavailable: "No disponible",
        toggleAvailability: "Cambiar disponibilidad",
        currentStatus: "Estado actual",
        loadingInfo: "Cargando información del repartidor...",
        loadingError: "No se puede cargar la información del repartidor",
        
        orders: {
          title: "Pedidos",
          pending: "Pedidos pendientes",
          accepted: "Pedidos aceptados",
          history: "Historial de pedidos",
          noPendingOrders: "No hay pedidos pendientes",
          noAcceptedOrders: "No hay pedidos aceptados", 
          noHistoryOrders: "No hay historial de pedidos",
          newOrdersWillAppear: "Los nuevos pedidos aparecerán aquí",
          acceptedOrdersWillAppear: "Los pedidos aceptados aparecerán aquí",
          deliveredOrdersWillAppear: "Los pedidos entregados aparecerán aquí"
        },

        orderDetails: {
          restaurant: "Restaurante",
          customer: "Cliente",
          address: "Dirección",
          distance: "Distancia",
          deliveryFee: "Tarifa de entrega",
          commission: "Comisión",
          estimatedTime: "Tiempo estimado",
          orderTotal: "Total del pedido",
          accept: "Aceptar",
          decline: "Rechazar",
          navigate: "Navegar",
          call: "Llamar",
          accepting: "Aceptando...",
          acceptSuccess: "Pedido aceptado con éxito!",
          acceptError: "Error al aceptar el pedido",
          declined: "Pedido rechazado",
          stepCompleted: "Etapa completada",
          statusUpdateError: "Error al actualizar el estado",
          navigationRestaurant: "Navegación al restaurante abierta",
          navigationCustomer: "Navegación al cliente abierta",
          pickup: "Recogida",
          delivery: "Entrega",
          orderedItems: "Artículos pedidos:",
          totalOrder: "Total del pedido:",
          deliveryProgress: "Progreso de la entrega:",
          markAs: "Marcar como:",
          deliveredOn: "Entregado el",
          
          status: {
            assigned: "Asignado a ti",
            accepted: "Aceptado",
            pickingUp: "Recogiendo",
            delivering: "Entregando",
            delivered: "Entregado",
            new: "Nueva",
            completed: "Entregada",
            unknown: "Desconocido"
          },

          steps: {
            arrivedAtRestaurant: "Llegado al restaurante",
            pickedUpOrder: "Pedido recogido", 
            enRoute: "En camino",
            delivered: "Entregado"
          }
        },

        stats: {
          title: "Estadísticas",
          todayEarnings: "Ganancias de hoy",
          totalDeliveries: "Total de entregas",
          averageRating: "Calificación promedio",
          completionRate: "Tasa de finalización",
          todayDeliveries: "Entregas de hoy",
          weeklyEarnings: "Ganancias semanales",
          balance: "Saldo actual",
          earnings: "Ganancias",
          todayPerformance: "Rendimiento de hoy",
          overallPerformance: "Rendimiento general",
          finances: "Finanzas",
          averageTime: "Tiempo promedio",
          goodTiming: "¡Muy buen tiempo!",
          excellent: "Excelente",
          thisWeek: "Esta semana",
          sinceStart: "Desde el inicio",
          evaluations: "evaluaciones",
          availableForWithdrawal: "Disponible para retiro",
          withdraw: "Retirar",
          history: "Historial",
          totalEarnings: "Ganancias totales",
          sinceRegistration: "Desde tu registro",
          thisMonth: "Este mes:",
          deliveriesThisMonth: "Entregas este mes:",
          deliveries: "entregas",
          averagePerDelivery: "Promedio por entrega",
          noDelivery: "Ninguna entrega",
          memberSince: "Miembro desde",
          lastUpdate: "Última actualización",
          earningsSummary: "Resumen de ganancias",
          fcfaThisMonth: "FCFA este mes",
          fcfaPerDelivery: "FCFA por entrega",
          statistics: "Estadísticas",
          busy: "Ocupado",
          rating: "Calificación",
          youWillReceive: "Recibirás notificaciones para nuevos pedidos",
          activateToStart: "Activa para empezar a recibir pedidos",
          disconnect: "Desconectar",
          connect: "Conectar",
          cancel: "Cancelar",
          selectZone: "Selecciona una zona",
          selectVehicle: "Selecciona un vehículo",
          selectLanguage: "Selecciona un idioma",
          profileUpdated: "Perfil actualizado con éxito",
          statusChangeError: "Error al cambiar el estado",
          onlineMessage: "Ahora estás en línea y disponible para recibir pedidos",
          offlineMessage: "Ahora estás fuera de línea"
        },

        profile: {
          title: "Perfil",
          personalInfo: "Información personal",
          name: "Nombre",
          phone: "Teléfono",
          whatsapp: "WhatsApp",
          vehicle: "Vehículo",
          zone: "Zona",
          earnings: "Ganancias",
          paymentHistory: "Historial de pagos",
          settings: "Configuraciones",
          language: "Idioma"
        },

        navigation: {
          toRestaurant: "Navegar al restaurante",
          toCustomer: "Navegar al cliente",
          openMaps: "Abrir en Maps"
        },
        
        // Withdrawals and earnings
        withdraw: {
          title: 'Retirar fondos',
          availableBalance: 'Saldo disponible',
          amountToWithdraw: 'Cantidad a retirar',
          confirm: 'Confirmar retiro',
          success: 'Retiro realizado exitosamente',
          error: 'Error al procesar el retiro',
          invalidAmount: 'Cantidad inválida',
          insufficientBalance: 'Saldo insuficiente',
          note: 'Los fondos serán transferidos en 24-48h hábiles'
        },
        history: {
          title: 'Historial de ganancias',
          noRecords: 'No hay registros disponibles'
        },
        earnings: {
          deliveryFee: 'Tarifa de entrega',
          tip: 'Propina',
          bonus: 'Bono',
          payout: 'Retiro',
          penalty: 'Penalización'
        }
      },
      
      // Category management
      category: {
        created: 'Categoría creada exitosamente',
        updated: 'Categoría actualizada exitosamente',
        deleted: 'Categoría eliminada exitosamente'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'es',
    lng: 'es', // Set default language explicitly to Spanish
    debug: false,
    
    detection: {
      order: ['localStorage', 'navigator'], 
      lookupLocalStorage: 'language',
      caches: ['localStorage']
    },
    
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;