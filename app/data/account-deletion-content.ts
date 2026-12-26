import type { AuthLang } from "@/app/data/auth-content";

/** UI strings for the account deletion panel. `{app}` and `{count}` are filled in at runtime. */
export interface AccountDeletionStrings {
  title: string;
  signedOutText: string;
  signIn: string;
  loading: string;
  signedInAs: string;
  signOut: string;
  appsTitle: string;
  appsText: string;
  records: string;
  deleteApp: string;
  accountTitle: string;
  accountText: string;
  deleteAccount: string;
  deviceNote: string;
  confirmAppTitle: string;
  confirmAppText: string;
  confirmAccountTitle: string;
  confirmAccountText: string;
  typeEmail: string;
  cancel: string;
  deleting: string;
  appDeleted: string;
  accountDeleted: string;
  authError: string;
  loadError: string;
  retry: string;
  deleteError: string;
  adminError: string;
}

export const accountDeletionContent: Record<AuthLang, AccountDeletionStrings> = {
  tr: {
    title: "Verilerinizi Yönetin",
    signedOutText:
      "Verilerinizi veya hesabınızı silmek için uygulamalarda kullandığınız Google hesabıyla giriş yapın.",
    signIn: "Google ile giriş yap",
    loading: "Yükleniyor…",
    signedInAs: "Giriş yapılan hesap",
    signOut: "Çıkış yap",
    appsTitle: "Uygulama verilerini sil",
    appsText: "Yalnızca seçtiğiniz uygulamadaki veriler silinir. Hesabınız ve diğer uygulamalar etkilenmez.",
    records: "Kayıt sayısı: {count}",
    deleteApp: "Verileri sil",
    accountTitle: "Hesabı sil",
    accountText: "Hesabınız ve tüm uygulamalardaki verileriniz kalıcı olarak silinir.",
    deleteAccount: "Hesabımı sil",
    deviceNote:
      "Cihazınızda saklanan veriler buradan silinmez. Onları kaldırmak için uygulamanın verilerini temizleyin veya uygulamayı kaldırın.",
    confirmAppTitle: "{app} verileri silinsin mi?",
    confirmAppText: "{app} uygulamasındaki tüm verileriniz kalıcı olarak silinir. Bu işlem geri alınamaz.",
    confirmAccountTitle: "Hesabınız silinsin mi?",
    confirmAccountText:
      "Hesabınız ve tüm uygulamalardaki verileriniz kalıcı olarak silinir. Bu işlem geri alınamaz.",
    typeEmail: "Onaylamak için e-posta adresinizi yazın:",
    cancel: "Vazgeç",
    deleting: "Siliniyor…",
    appDeleted: "{app} verileriniz silindi.",
    accountDeleted: "Hesabınız ve tüm verileriniz silindi.",
    authError: "Giriş tamamlanamadı. Lütfen tekrar deneyin.",
    loadError: "Verileriniz yüklenemedi.",
    retry: "Tekrar dene",
    deleteError: "Silme işlemi tamamlanamadı. Lütfen tekrar deneyin.",
    adminError: "Yönetici hesapları bu sayfadan silinemez.",
  },
  en: {
    title: "Manage Your Data",
    signedOutText:
      "To delete your data or your account, sign in with the Google account you use in the apps.",
    signIn: "Sign in with Google",
    loading: "Loading…",
    signedInAs: "Signed in as",
    signOut: "Sign out",
    appsTitle: "Delete app data",
    appsText: "Only your data in the app you choose is deleted. Your account and other apps are not affected.",
    records: "Records: {count}",
    deleteApp: "Delete data",
    accountTitle: "Delete account",
    accountText: "Your account and your data in all apps are permanently deleted.",
    deleteAccount: "Delete my account",
    deviceNote:
      "Data stored on your device is not deleted from here. To remove it, clear the app's data or uninstall the app.",
    confirmAppTitle: "Delete your {app} data?",
    confirmAppText: "All your data in {app} will be permanently deleted. This cannot be undone.",
    confirmAccountTitle: "Delete your account?",
    confirmAccountText:
      "Your account and your data in all apps will be permanently deleted. This cannot be undone.",
    typeEmail: "Type your e-mail address to confirm:",
    cancel: "Cancel",
    deleting: "Deleting…",
    appDeleted: "Your {app} data has been deleted.",
    accountDeleted: "Your account and all your data have been deleted.",
    authError: "Sign-in could not be completed. Please try again.",
    loadError: "Your data could not be loaded.",
    retry: "Try again",
    deleteError: "The deletion could not be completed. Please try again.",
    adminError: "Administrator accounts cannot be deleted from this page.",
  },
  de: {
    title: "Ihre Daten verwalten",
    signedOutText:
      "Um Ihre Daten oder Ihr Konto zu löschen, melden Sie sich mit dem Google-Konto an, das Sie in den Apps verwenden.",
    signIn: "Mit Google anmelden",
    loading: "Wird geladen…",
    signedInAs: "Angemeldet als",
    signOut: "Abmelden",
    appsTitle: "App-Daten löschen",
    appsText:
      "Es werden nur Ihre Daten in der ausgewählten App gelöscht. Ihr Konto und andere Apps sind nicht betroffen.",
    records: "Datensätze: {count}",
    deleteApp: "Daten löschen",
    accountTitle: "Konto löschen",
    accountText: "Ihr Konto und Ihre Daten in allen Apps werden dauerhaft gelöscht.",
    deleteAccount: "Mein Konto löschen",
    deviceNote:
      "Auf Ihrem Gerät gespeicherte Daten werden hier nicht gelöscht. Löschen Sie dazu die App-Daten oder deinstallieren Sie die App.",
    confirmAppTitle: "Ihre Daten in {app} löschen?",
    confirmAppText:
      "Alle Ihre Daten in {app} werden dauerhaft gelöscht. Dies kann nicht rückgängig gemacht werden.",
    confirmAccountTitle: "Ihr Konto löschen?",
    confirmAccountText:
      "Ihr Konto und Ihre Daten in allen Apps werden dauerhaft gelöscht. Dies kann nicht rückgängig gemacht werden.",
    typeEmail: "Geben Sie zur Bestätigung Ihre E-Mail-Adresse ein:",
    cancel: "Abbrechen",
    deleting: "Wird gelöscht…",
    appDeleted: "Ihre Daten in {app} wurden gelöscht.",
    accountDeleted: "Ihr Konto und alle Ihre Daten wurden gelöscht.",
    authError: "Die Anmeldung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.",
    loadError: "Ihre Daten konnten nicht geladen werden.",
    retry: "Erneut versuchen",
    deleteError: "Die Löschung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.",
    adminError: "Administratorkonten können auf dieser Seite nicht gelöscht werden.",
  },
  es: {
    title: "Gestione sus datos",
    signedOutText:
      "Para eliminar sus datos o su cuenta, inicie sesión con la cuenta de Google que utiliza en las aplicaciones.",
    signIn: "Iniciar sesión con Google",
    loading: "Cargando…",
    signedInAs: "Sesión iniciada como",
    signOut: "Cerrar sesión",
    appsTitle: "Eliminar datos de una aplicación",
    appsText:
      "Solo se eliminan sus datos de la aplicación elegida. Su cuenta y las demás aplicaciones no se ven afectadas.",
    records: "Registros: {count}",
    deleteApp: "Eliminar datos",
    accountTitle: "Eliminar cuenta",
    accountText: "Su cuenta y sus datos de todas las aplicaciones se eliminan de forma permanente.",
    deleteAccount: "Eliminar mi cuenta",
    deviceNote:
      "Los datos guardados en su dispositivo no se eliminan desde aquí. Para quitarlos, borre los datos de la aplicación o desinstálela.",
    confirmAppTitle: "¿Eliminar sus datos de {app}?",
    confirmAppText:
      "Todos sus datos de {app} se eliminarán de forma permanente. Esta acción no se puede deshacer.",
    confirmAccountTitle: "¿Eliminar su cuenta?",
    confirmAccountText:
      "Su cuenta y sus datos de todas las aplicaciones se eliminarán de forma permanente. Esta acción no se puede deshacer.",
    typeEmail: "Escriba su correo electrónico para confirmar:",
    cancel: "Cancelar",
    deleting: "Eliminando…",
    appDeleted: "Sus datos de {app} se han eliminado.",
    accountDeleted: "Su cuenta y todos sus datos se han eliminado.",
    authError: "No se pudo completar el inicio de sesión. Inténtelo de nuevo.",
    loadError: "No se pudieron cargar sus datos.",
    retry: "Reintentar",
    deleteError: "No se pudo completar la eliminación. Inténtelo de nuevo.",
    adminError: "Las cuentas de administrador no se pueden eliminar desde esta página.",
  },
  fr: {
    title: "Gérer vos données",
    signedOutText:
      "Pour supprimer vos données ou votre compte, connectez-vous avec le compte Google que vous utilisez dans les applications.",
    signIn: "Se connecter avec Google",
    loading: "Chargement…",
    signedInAs: "Connecté en tant que",
    signOut: "Se déconnecter",
    appsTitle: "Supprimer les données d'une application",
    appsText:
      "Seules vos données dans l'application choisie sont supprimées. Votre compte et les autres applications ne sont pas concernés.",
    records: "Enregistrements : {count}",
    deleteApp: "Supprimer les données",
    accountTitle: "Supprimer le compte",
    accountText: "Votre compte et vos données dans toutes les applications sont supprimés définitivement.",
    deleteAccount: "Supprimer mon compte",
    deviceNote:
      "Les données stockées sur votre appareil ne sont pas supprimées ici. Pour les retirer, effacez les données de l'application ou désinstallez-la.",
    confirmAppTitle: "Supprimer vos données {app} ?",
    confirmAppText:
      "Toutes vos données dans {app} seront supprimées définitivement. Cette action est irréversible.",
    confirmAccountTitle: "Supprimer votre compte ?",
    confirmAccountText:
      "Votre compte et vos données dans toutes les applications seront supprimés définitivement. Cette action est irréversible.",
    typeEmail: "Saisissez votre adresse e-mail pour confirmer :",
    cancel: "Annuler",
    deleting: "Suppression…",
    appDeleted: "Vos données {app} ont été supprimées.",
    accountDeleted: "Votre compte et toutes vos données ont été supprimés.",
    authError: "La connexion n'a pas pu aboutir. Veuillez réessayer.",
    loadError: "Vos données n'ont pas pu être chargées.",
    retry: "Réessayer",
    deleteError: "La suppression n'a pas pu aboutir. Veuillez réessayer.",
    adminError: "Les comptes administrateur ne peuvent pas être supprimés depuis cette page.",
  },
  pt: {
    title: "Gerencie seus dados",
    signedOutText:
      "Para excluir seus dados ou sua conta, entre com a conta do Google que você usa nos aplicativos.",
    signIn: "Entrar com o Google",
    loading: "Carregando…",
    signedInAs: "Conectado como",
    signOut: "Sair",
    appsTitle: "Excluir dados de um aplicativo",
    appsText:
      "Somente seus dados no aplicativo escolhido são excluídos. Sua conta e os outros aplicativos não são afetados.",
    records: "Registros: {count}",
    deleteApp: "Excluir dados",
    accountTitle: "Excluir conta",
    accountText: "Sua conta e seus dados em todos os aplicativos são excluídos permanentemente.",
    deleteAccount: "Excluir minha conta",
    deviceNote:
      "Os dados armazenados no seu dispositivo não são excluídos por aqui. Para removê-los, limpe os dados do aplicativo ou desinstale-o.",
    confirmAppTitle: "Excluir seus dados do {app}?",
    confirmAppText:
      "Todos os seus dados no {app} serão excluídos permanentemente. Esta ação não pode ser desfeita.",
    confirmAccountTitle: "Excluir sua conta?",
    confirmAccountText:
      "Sua conta e seus dados em todos os aplicativos serão excluídos permanentemente. Esta ação não pode ser desfeita.",
    typeEmail: "Digite seu e-mail para confirmar:",
    cancel: "Cancelar",
    deleting: "Excluindo…",
    appDeleted: "Seus dados do {app} foram excluídos.",
    accountDeleted: "Sua conta e todos os seus dados foram excluídos.",
    authError: "Não foi possível concluir o login. Tente novamente.",
    loadError: "Não foi possível carregar seus dados.",
    retry: "Tentar novamente",
    deleteError: "Não foi possível concluir a exclusão. Tente novamente.",
    adminError: "Contas de administrador não podem ser excluídas nesta página.",
  },
  ru: {
    title: "Управление данными",
    signedOutText:
      "Чтобы удалить свои данные или аккаунт, войдите через аккаунт Google, который вы используете в приложениях.",
    signIn: "Войти через Google",
    loading: "Загрузка…",
    signedInAs: "Вы вошли как",
    signOut: "Выйти",
    appsTitle: "Удалить данные приложения",
    appsText:
      "Удаляются только ваши данные в выбранном приложении. Аккаунт и другие приложения не затрагиваются.",
    records: "Записей: {count}",
    deleteApp: "Удалить данные",
    accountTitle: "Удалить аккаунт",
    accountText: "Ваш аккаунт и данные во всех приложениях удаляются безвозвратно.",
    deleteAccount: "Удалить мой аккаунт",
    deviceNote:
      "Данные, сохраненные на вашем устройстве, отсюда не удаляются. Чтобы удалить их, очистите данные приложения или удалите его.",
    confirmAppTitle: "Удалить ваши данные в {app}?",
    confirmAppText: "Все ваши данные в {app} будут удалены безвозвратно. Это действие нельзя отменить.",
    confirmAccountTitle: "Удалить ваш аккаунт?",
    confirmAccountText:
      "Ваш аккаунт и данные во всех приложениях будут удалены безвозвратно. Это действие нельзя отменить.",
    typeEmail: "Введите свой адрес электронной почты для подтверждения:",
    cancel: "Отмена",
    deleting: "Удаление…",
    appDeleted: "Ваши данные в {app} удалены.",
    accountDeleted: "Ваш аккаунт и все данные удалены.",
    authError: "Не удалось выполнить вход. Попробуйте еще раз.",
    loadError: "Не удалось загрузить ваши данные.",
    retry: "Повторить",
    deleteError: "Не удалось завершить удаление. Попробуйте еще раз.",
    adminError: "Аккаунты администраторов нельзя удалить на этой странице.",
  },
};
