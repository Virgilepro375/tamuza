
import { useLanguage } from './useLanguage';

export const useCredentialsTranslations = () => {
  const { language } = useLanguage();

  const translations = {
    fr: {
      'credentials.title': 'Gestion des Identifiants',
      'credentials.changeCredentials': 'Changer les identifiants',
      'credentials.currentPassword': 'Mot de passe actuel',
      'credentials.currentPasswordPlaceholder': 'Saisissez votre mot de passe actuel',
      'credentials.currentPasswordHelper': 'Requis pour valider les modifications',
      'credentials.currentPasswordRequired': 'Le mot de passe actuel est requis',
      'credentials.newUsername': 'Nouveau nom d\'utilisateur',
      'credentials.newUsernamePlaceholder': 'nouveau_nom_utilisateur',
      'credentials.newUsernameHelper': 'Laissez vide si vous ne souhaitez pas changer le nom d\'utilisateur',
      'credentials.newPassword': 'Nouveau mot de passe',
      'credentials.newPasswordPlaceholder': 'Nouveau mot de passe',
      'credentials.newPasswordHelper': 'Le mot de passe doit contenir au moins 6 caractères. Laissez vide si vous ne souhaitez pas le changer',
      'credentials.confirmPassword': 'Confirmer le nouveau mot de passe',
      'credentials.confirmPasswordPlaceholder': 'Confirmer le mot de passe',
      'credentials.optional': 'optionnel',
      'credentials.passwordMismatch': 'Les mots de passe ne correspondent pas',
      'credentials.noChangesError': 'Veuillez modifier au moins un champ',
      'credentials.userNotFound': 'Utilisateur non trouvé',
      'credentials.incorrectCurrentPassword': 'Mot de passe actuel incorrect',
      'credentials.changeSuccess': 'Identifiants modifiés avec succès',
      'credentials.usernamePasswordChangeSuccess': 'Nom d\'utilisateur et mot de passe modifiés avec succès',
      'credentials.usernameChangeSuccess': 'Nom d\'utilisateur modifié avec succès',
      'credentials.passwordChangeSuccess': 'Mot de passe modifié avec succès',
      'credentials.changeError': 'Erreur lors de la modification des identifiants',
      'credentials.changing': 'Modification...',
      'credentials.usernameChangeNote': 'Le changement de nom d\'utilisateur nécessitera une nouvelle connexion.',
      'button.modify': 'Modifier',
      'button.cancel': 'Annuler'
    },
    es: {
      'credentials.title': 'Gestión de Credenciales',
      'credentials.changeCredentials': 'Cambiar credenciales',
      'credentials.currentPassword': 'Contraseña actual',
      'credentials.currentPasswordPlaceholder': 'Ingrese su contraseña actual',
      'credentials.currentPasswordHelper': 'Requerido para validar los cambios',
      'credentials.currentPasswordRequired': 'La contraseña actual es requerida',
      'credentials.newUsername': 'Nuevo nombre de usuario',
      'credentials.newUsernamePlaceholder': 'nuevo_usuario',
      'credentials.newUsernameHelper': 'Deje en blanco si no desea cambiar el nombre de usuario',
      'credentials.newPassword': 'Nueva contraseña',
      'credentials.newPasswordPlaceholder': 'Nueva contraseña',
      'credentials.newPasswordHelper': 'La contraseña debe tener al menos 6 caracteres. Deje en blanco si no desea cambiarla',
      'credentials.confirmPassword': 'Confirmar nueva contraseña',
      'credentials.confirmPasswordPlaceholder': 'Confirmar contraseña',
      'credentials.optional': 'opcional',
      'credentials.passwordMismatch': 'Las contraseñas no coinciden',
      'credentials.noChangesError': 'Por favor modifique al menos un campo',
      'credentials.userNotFound': 'Usuario no encontrado',
      'credentials.incorrectCurrentPassword': 'Contraseña actual incorrecta',
      'credentials.changeSuccess': 'Credenciales modificadas con éxito',
      'credentials.usernamePasswordChangeSuccess': 'Nombre de usuario y contraseña modificados con éxito',
      'credentials.usernameChangeSuccess': 'Nombre de usuario modificado con éxito',
      'credentials.passwordChangeSuccess': 'Contraseña modificada con éxito',
      'credentials.changeError': 'Error al modificar las credenciales',
      'credentials.changing': 'Modificando...',
      'credentials.usernameChangeNote': 'El cambio de nombre de usuario requerirá un nuevo inicio de sesión.',
      'button.modify': 'Modificar',
      'button.cancel': 'Cancelar'
    },
    en: {
      'credentials.title': 'Credentials Management',
      'credentials.changeCredentials': 'Change credentials',
      'credentials.currentPassword': 'Current password',
      'credentials.currentPasswordPlaceholder': 'Enter your current password',
      'credentials.currentPasswordHelper': 'Required to validate changes',
      'credentials.currentPasswordRequired': 'Current password is required',
      'credentials.newUsername': 'New username',
      'credentials.newUsernamePlaceholder': 'new_username',
      'credentials.newUsernameHelper': 'Leave blank if you don\'t want to change the username',
      'credentials.newPassword': 'New password',
      'credentials.newPasswordPlaceholder': 'New password',
      'credentials.newPasswordHelper': 'Password must contain at least 6 characters. Leave blank if you don\'t want to change it',
      'credentials.confirmPassword': 'Confirm new password',
      'credentials.confirmPasswordPlaceholder': 'Confirm password',
      'credentials.optional': 'optional',
      'credentials.passwordMismatch': 'Passwords do not match',
      'credentials.noChangesError': 'Please modify at least one field',
      'credentials.userNotFound': 'User not found',
      'credentials.incorrectCurrentPassword': 'Incorrect current password',
      'credentials.changeSuccess': 'Credentials changed successfully',
      'credentials.usernamePasswordChangeSuccess': 'Username and password changed successfully',
      'credentials.usernameChangeSuccess': 'Username changed successfully',
      'credentials.passwordChangeSuccess': 'Password changed successfully',
      'credentials.changeError': 'Error changing credentials',
      'credentials.changing': 'Changing...',
      'credentials.usernameChangeNote': 'Changing username will require a new login.',
      'button.modify': 'Modify',
      'button.cancel': 'Cancel'
    }
  };

  return (key: string) => {
    return translations[language]?.[key] || translations.en[key] || key;
  };
};
