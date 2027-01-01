import type { AuthLang } from "./auth-content";

/** Also the section's anchor, e.g. /auth/tr/privacy#okey-defteri. */
export type PrivacyAppId =
  | "geogame"
  | "okey-defteri"
  | "kese"
  | "kuyucu-dev"
  | "other-apps";

interface PrivacyAppsContent {
  jumpLabel: string;
  intro: string;
  apps: {
    id: PrivacyAppId;
    title: string;
    items: { label: string; text: string }[];
  }[];
}

/** What each app processes on top of the shared part of the privacy policy. */
export const privacyApps: Record<AuthLang, PrivacyAppsContent> = {
  tr: {
    jumpLabel: "Uygulamaya göre:",
    intro: "Yukarıdakilere ek olarak her uygulamanın işlediği veriler aşağıda ayrı ayrı açıklanmıştır.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Oyun kayıtları:",
            text: "Giriş yaptığınızda cevapladığınız sorular, seçenekler, yanlış sayısı ve puanlarınız hesabınıza kaydedilir.",
          },
          {
            label: "Skor tablosu:",
            text: "Adınız, profil fotoğrafınız, puanlarınız ve doğru/yanlış sayılarınız skor tablosunda diğer kişilere görünür.",
          },
          {
            label: "Geri bildirim:",
            text: "Uygulamadan gönderdiğiniz mesaj; adınız, hesap kimliğiniz, uygulama sürümü, platform ve dil bilgisiyle birlikte saklanır.",
          },
          {
            label: "Reklam verileri:",
            text: "Android sürümünde reklam gösterilir. Google AdMob; reklam kimliği, IP adresi, cihaz bilgileri ve reklam etkileşimleri gibi verileri toplayabilir.",
          },
          {
            label: "Kullanım ve hata bilgileri:",
            text: "Bu gönderimi ayarlardaki \"Kullanım ve Teşhis Verilerini Paylaş\" seçeneğinden kapatabilirsiniz.",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Bulut kaydı:",
            text: "Okey Defteri'nde giriş yaptığınızda oyun kayıtlarınız, girdiğiniz oyuncu adları ve puanlar dahil olmak üzere hesabınızla eşitlenir.",
          },
          {
            label: "Kamera (Android):",
            text: "Kamera yalnızca siz taş tarama ekranını açtığınızda, taşların üzerindeki sayıları okumak için kullanılır. Görüntüler Google ML Kit ile cihazınızda işlenir; fotoğraf veya video kaydedilmez ve bize gönderilmez. ML Kit, Google'a görüntü içermeyen teknik performans ve kullanım verileri iletebilir.",
          },
          {
            label: "Reklam verileri:",
            text: "Android sürümünde reklam gösterilir. Google AdMob; reklam kimliği, IP adresi, cihaz bilgileri ve reklam etkileşimleri gibi verileri toplayabilir.",
          },
          {
            label: "Satın alma bilgileri (Android):",
            text: "Pro satın alımında ödeme Google Play tarafından alınır. Kart veya banka bilgilerinizi görmeyiz; uygulama yalnızca satın alımın durumunu alır.",
          },
          {
            label: "Kullanım ve hata bilgileri:",
            text: "Bu gönderimi ayarlardaki \"Kullanıcı Verisi Gönder\" seçeneğinden kapatabilirsiniz.",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Finans kayıtları:",
            text: "Harcama, gelir, abonelik, bütçe, hesap, aktarma ve fon kayıtlarınız telefonunuzda tutulur ve hesabınızla eşitlenir. IBAN'ın tamamı değil, yalnızca son dört hanesi saklanır.",
          },
          {
            label: "Banka ekstreleri:",
            text: "Seçtiğiniz ekstre dosyası telefonunuzda okunur ve hiçbir yere gönderilmez. Bankanız desteklenmiyorsa, önizledikten sonra isterseniz sansürlenmiş bir örneği bize gönderebilirsiniz.",
          },
          {
            label: "Logolar ve fon fiyatları:",
            text: "Logo bulmak için işyeri ve servis adları Brandfetch'e, gerektiğinde site adresi Google'a; fiyat almak için fon kodları TEFAS'a gönderilir. Bu hizmetler IP adresinizi de görür.",
          },
          {
            label: "Sildiğiniz kayıtlar:",
            text: "Silme işlemi diğer cihazlarınıza da ulaşabilsin diye kayıt önce silindi olarak işaretlenir; 90 gün geçtikten sonraki ilk eşitlemede kalıcı olarak silinir.",
          },
          {
            label: "Reklam ve kullanım bilgileri:",
            text: "Kese reklam göstermez. Uygulamanın açıldığı ve bir hata olursa hatanın türü ile koddaki yeri kaydedilir; hata metni ve finans bilgileriniz gönderilmez. Menüdeki Gizlilik bölümünden kapatabilirsiniz.",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "İletişim formu:",
            text: "Yazdığınız ad, e-posta adresi, konu ve mesaj; IP adresiniz ve tarayıcı bilginizle birlikte veritabanımıza kaydedilir ve Resend üzerinden bize e-posta olarak iletilir. Mesajlar biz silene kadar saklanır; silinmesini istediğinizde sileriz.",
          },
          {
            label: "Sayfa ziyaretleri:",
            text: "Tarayıcınızın yerel depolamasında rastgele bir ziyaretçi kimliği tutulur. Bu kimlikle birlikte ziyaret ettiğiniz sayfa, geldiğiniz adres, pencere boyutu, tarayıcı dili, IP adresi, tarayıcı bilgisi ve yaklaşık konum kaydedilir. Kayıtlar en fazla 90 gün tutulur; kimliği, tarayıcınızda bu sitenin verilerini temizleyerek silebilirsiniz.",
          },
          {
            label: "Ziyaret istatistikleri:",
            text: "Toplu ziyaret istatistikleri için Vercel Web Analytics kullanılır.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Diğer uygulamalar",
        items: [
          {
            label: "DiscordStorage:",
            text: "Dosyalarınız bizim sunucularımızda değil, sizin belirlediğiniz Discord sunucusunda durur; bot anahtarınız cihazınızda şifreli saklanır. Uygulama açıldığında depolama kanalınızın Discord kimliği, kanal ayarlanmamışsa rastgele bir kimlik, platform bilgisiyle birlikte kaydedilir. Paylaşım bağlantısı oluşturursanız dosya adı ve parça bağlantıları paylaşım hizmetimize yüklenir; bağlantıyı bilen herkes dosyayı indirebilir. Beklenmeyen bir hata olursa hatanın türü ve koddaki yeri gönderilir; hata metni, dosya adları ve içerikleri gönderilmez. Bu kayıtları ayarlardaki \"Kullanım ve hata bilgisi gönder\" seçeneğinden kapatabilirsiniz.",
          },
          {
            label: "Copilot Button:",
            text: "Güncel sürümler bize veri göndermez. Eski sürümler uygulama açılışını rastgele bir kimlik ve platform bilgisiyle kaydediyordu.",
          },
          {
            label: "egl-yillik:",
            text: "Sitenin açılışı, tarayıcınızda tutulan rastgele bir ziyaretçi kimliğiyle kaydedilir. Yıllığa eklediğiniz profil, fotoğraf ve yazılar sitenin kendi veritabanında tutulur.",
          },
        ],
      },
    ],
  },
  en: {
    jumpLabel: "By app:",
    intro: "In addition to the above, the data each app processes is described separately below.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Game records:",
            text: "When you sign in, the questions you answer, their options, the number of wrong answers, and your scores are saved to your account.",
          },
          {
            label: "Leaderboard:",
            text: "Your name, profile picture, scores, and numbers of correct and wrong answers are visible to other people on the leaderboard.",
          },
          {
            label: "Feedback:",
            text: "A message you send from the app is stored with your name, account ID, app version, platform, and language.",
          },
          {
            label: "Advertising data:",
            text: "The Android version shows ads. Google AdMob may collect data such as the advertising ID, IP address, device information, and ad interactions.",
          },
          {
            label: "Usage and error information:",
            text: "You can turn this off with the \"Share Usage & Diagnostic Data\" option in settings.",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Cloud save:",
            text: "When you sign in to Okey Defteri, your game records, including the player names and scores you enter, are synced to your account.",
          },
          {
            label: "Camera (Android):",
            text: "The camera is used only when you open the tile scanning screen, to read the numbers on the tiles. Images are processed on your device with Google ML Kit; no photo or video is saved or sent to us. ML Kit may send Google technical performance and usage data that contains no images.",
          },
          {
            label: "Advertising data:",
            text: "The Android version shows ads. Google AdMob may collect data such as the advertising ID, IP address, device information, and ad interactions.",
          },
          {
            label: "Purchase information (Android):",
            text: "Payments for Pro are taken by Google Play. We never see your card or bank details; the app only receives the status of the purchase.",
          },
          {
            label: "Usage and error information:",
            text: "You can turn this off with the \"Send User Data\" option in settings.",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Finance records:",
            text: "Your expenses, incomes, subscriptions, budgets, accounts, transfers, and fund records are kept on your phone and synced to your account. Only the last four digits of an IBAN are stored, never the full number.",
          },
          {
            label: "Bank statements:",
            text: "The statement file you choose is read on your phone and is not sent anywhere. If your bank is not supported, you can choose to send us a redacted sample after previewing it.",
          },
          {
            label: "Logos and fund prices:",
            text: "To find logos, merchant and service names are sent to Brandfetch and, when needed, the website address to Google; to get prices, fund codes are sent to TEFAS. These services also see your IP address.",
          },
          {
            label: "Records you delete:",
            text: "So that the deletion can reach your other devices, a record is first marked as deleted; it is permanently removed at the first sync after 90 days.",
          },
          {
            label: "Ads and usage information:",
            text: "Kese shows no ads. The app being opened and, if an error occurs, the type of error and its place in the code are recorded; the error text and your financial information are not sent. You can turn this off under \"Gizlilik\" in the menu.",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "Contact form:",
            text: "The name, email address, subject, and message you enter are saved to our database together with your IP address and browser information, and are emailed to us through Resend. Messages are kept until we delete them; we delete them if you ask.",
          },
          {
            label: "Page visits:",
            text: "A random visitor ID is kept in your browser's local storage. With this ID we record the page you visit, the address you came from, window size, browser language, IP address, browser information, and approximate location. Records are kept for a maximum of 90 days; you can remove the ID by clearing this site's data in your browser.",
          },
          {
            label: "Visit statistics:",
            text: "Vercel Web Analytics is used for aggregate visit statistics.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Other apps",
        items: [
          {
            label: "DiscordStorage:",
            text: "Your files are kept in the Discord server you choose, not on our servers, and your bot token is stored encrypted on your device. When the app opens, the Discord ID of your storage channel, or a random ID if no channel is set, is recorded with the platform. If you create a share link, the file name and the links to its parts are uploaded to our sharing service; anyone with the link can download the file. If an unexpected error occurs, the type of error and its place in the code are sent; the error text, file names, and contents are not. You can turn these records off with the \"Send usage and error information\" option in settings.",
          },
          {
            label: "Copilot Button:",
            text: "Current versions send us no data. Older versions recorded the app being opened with a random ID and the platform.",
          },
          {
            label: "egl-yillik:",
            text: "Opening the site is recorded with a random visitor ID kept in your browser. The profile, photos, and texts you add to the yearbook are kept in the site's own database.",
          },
        ],
      },
    ],
  },
  de: {
    jumpLabel: "Nach App:",
    intro: "Zusätzlich zu den obigen Angaben sind die von den einzelnen Apps verarbeiteten Daten unten getrennt beschrieben.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Spieldaten:",
            text: "Wenn Sie sich anmelden, werden die beantworteten Fragen, ihre Antwortmöglichkeiten, die Anzahl der Fehler und Ihre Punkte in Ihrem Konto gespeichert.",
          },
          {
            label: "Bestenliste:",
            text: "Ihr Name, Ihr Profilbild, Ihre Punkte und die Anzahl Ihrer richtigen und falschen Antworten sind in der Bestenliste für andere sichtbar.",
          },
          {
            label: "Feedback:",
            text: "Eine aus der App gesendete Nachricht wird mit Ihrem Namen, Ihrer Konto-ID, der App-Version, der Plattform und der Sprache gespeichert.",
          },
          {
            label: "Werbedaten:",
            text: "Die Android-Version zeigt Werbung. Dabei kann Google AdMob Daten wie Werbe-ID, IP-Adresse, Geräteinformationen und Interaktionen mit Anzeigen erfassen.",
          },
          {
            label: "Nutzungs- und Fehlerinformationen:",
            text: "Sie können dies in den Einstellungen über die Option \"Nutzungs- und Diagnosedaten teilen\" deaktivieren.",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Cloud-Speicherung:",
            text: "Wenn Sie sich in Okey Defteri anmelden, werden Ihre Spieldaten einschließlich der von Ihnen eingegebenen Spielernamen und Punktestände mit Ihrem Konto synchronisiert.",
          },
          {
            label: "Kamera (Android):",
            text: "Die Kamera wird nur verwendet, wenn Sie den Bildschirm zum Scannen der Spielsteine öffnen, um die Zahlen auf den Steinen zu lesen. Die Bilder werden mit Google ML Kit auf Ihrem Gerät verarbeitet; Fotos oder Videos werden weder gespeichert noch an uns gesendet. ML Kit kann technische Leistungs- und Nutzungsdaten ohne Bildinhalte an Google übermitteln.",
          },
          {
            label: "Werbedaten:",
            text: "Die Android-Version zeigt Werbung. Dabei kann Google AdMob Daten wie Werbe-ID, IP-Adresse, Geräteinformationen und Interaktionen mit Anzeigen erfassen.",
          },
          {
            label: "Kaufinformationen (Android):",
            text: "Zahlungen für Pro werden von Google Play abgewickelt. Ihre Karten- oder Bankdaten sehen wir nie; die App erhält nur den Status des Kaufs.",
          },
          {
            label: "Nutzungs- und Fehlerinformationen:",
            text: "Sie können dies in den Einstellungen über die Option \"Send User Data\" deaktivieren.",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Finanzdaten:",
            text: "Ihre Ausgaben, Einnahmen, Abonnements, Budgets, Konten, Umbuchungen und Fondsdaten werden auf Ihrem Telefon gespeichert und mit Ihrem Konto synchronisiert. Von einer IBAN werden nur die letzten vier Stellen gespeichert, nie die vollständige Nummer.",
          },
          {
            label: "Kontoauszüge:",
            text: "Die ausgewählte Auszugsdatei wird auf Ihrem Telefon gelesen und nirgendwohin gesendet. Wird Ihre Bank nicht unterstützt, können Sie uns nach einer Vorschau freiwillig ein geschwärztes Beispiel senden.",
          },
          {
            label: "Logos und Fondspreise:",
            text: "Um Logos zu finden, werden Händler- und Dienstnamen an Brandfetch und bei Bedarf die Website-Adresse an Google gesendet; für Preise werden Fondscodes an TEFAS gesendet. Diese Dienste sehen auch Ihre IP-Adresse.",
          },
          {
            label: "Gelöschte Einträge:",
            text: "Damit die Löschung auch Ihre anderen Geräte erreicht, wird ein Eintrag zunächst als gelöscht markiert; bei der ersten Synchronisierung nach 90 Tagen wird er endgültig entfernt.",
          },
          {
            label: "Werbung und Nutzungsinformationen:",
            text: "Kese zeigt keine Werbung. Erfasst werden das Öffnen der App und im Fehlerfall die Art des Fehlers und seine Stelle im Code; der Fehlertext und Ihre Finanzdaten werden nicht gesendet. Sie können dies im Menü unter \"Gizlilik\" deaktivieren.",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "Kontaktformular:",
            text: "Der eingegebene Name, die E-Mail-Adresse, der Betreff und die Nachricht werden zusammen mit Ihrer IP-Adresse und Browserinformationen in unserer Datenbank gespeichert und uns über Resend per E-Mail zugestellt. Nachrichten werden aufbewahrt, bis wir sie löschen; auf Ihren Wunsch löschen wir sie.",
          },
          {
            label: "Seitenbesuche:",
            text: "Im lokalen Speicher Ihres Browsers wird eine zufällige Besucher-ID abgelegt. Mit dieser ID erfassen wir die besuchte Seite, die Herkunftsadresse, die Fenstergröße, die Browsersprache, die IP-Adresse, Browserinformationen und den ungefähren Standort. Die Einträge werden maximal 90 Tage aufbewahrt; die ID entfernen Sie, indem Sie die Daten dieser Website in Ihrem Browser löschen.",
          },
          {
            label: "Besuchsstatistiken:",
            text: "Für zusammengefasste Besuchsstatistiken wird Vercel Web Analytics verwendet.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Weitere Apps",
        items: [
          {
            label: "DiscordStorage:",
            text: "Ihre Dateien liegen auf dem von Ihnen gewählten Discord-Server, nicht auf unseren Servern; Ihr Bot-Token wird verschlüsselt auf Ihrem Gerät gespeichert. Beim Öffnen der App wird die Discord-ID Ihres Speicherkanals, oder eine zufällige ID, falls kein Kanal eingestellt ist, zusammen mit der Plattform erfasst. Wenn Sie einen Freigabelink erstellen, werden der Dateiname und die Links zu den Dateiteilen zu unserem Freigabedienst hochgeladen; jeder mit dem Link kann die Datei herunterladen. Bei einem unerwarteten Fehler werden die Art des Fehlers und seine Stelle im Code gesendet, nicht aber der Fehlertext, Dateinamen oder Inhalte. Sie können diese Erfassung in den Einstellungen über die Option \"Send usage and error information\" deaktivieren.",
          },
          {
            label: "Copilot Button:",
            text: "Aktuelle Versionen senden uns keine Daten. Ältere Versionen haben das Öffnen der App mit einer zufälligen ID und der Plattform erfasst.",
          },
          {
            label: "egl-yillik:",
            text: "Das Öffnen der Website wird mit einer zufälligen, in Ihrem Browser gespeicherten Besucher-ID erfasst. Profil, Fotos und Texte, die Sie dem Jahrbuch hinzufügen, werden in der eigenen Datenbank der Website gespeichert.",
          },
        ],
      },
    ],
  },
  es: {
    jumpLabel: "Por aplicación:",
    intro: "Además de lo anterior, a continuación se describen por separado los datos que trata cada aplicación.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Registros de juego:",
            text: "Cuando inicia sesión, las preguntas que responde, sus opciones, el número de errores y sus puntuaciones se guardan en su cuenta.",
          },
          {
            label: "Clasificación:",
            text: "Su nombre, foto de perfil, puntuaciones y número de respuestas correctas e incorrectas son visibles para otras personas en la clasificación.",
          },
          {
            label: "Comentarios:",
            text: "El mensaje que envíe desde la aplicación se guarda con su nombre, ID de cuenta, versión de la aplicación, plataforma e idioma.",
          },
          {
            label: "Datos publicitarios:",
            text: "La versión de Android muestra anuncios. Google AdMob puede recopilar datos como el ID de publicidad, la dirección IP, información del dispositivo e interacciones con los anuncios.",
          },
          {
            label: "Información de uso y errores:",
            text: "Puede desactivarlo con la opción \"Compartir datos de uso y diagnóstico\" de los ajustes.",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Guardado en la nube:",
            text: "Cuando inicia sesión en Okey Defteri, sus partidas, incluidos los nombres de jugadores y las puntuaciones que introduzca, se sincronizan con su cuenta.",
          },
          {
            label: "Cámara (Android):",
            text: "La cámara se utiliza solo cuando abre la pantalla de escaneo de fichas, para leer los números de las fichas. Las imágenes se procesan en su dispositivo con Google ML Kit; no se guarda ni se nos envía ninguna foto ni vídeo. ML Kit puede enviar a Google datos técnicos de rendimiento y uso que no contienen imágenes.",
          },
          {
            label: "Datos publicitarios:",
            text: "La versión de Android muestra anuncios. Google AdMob puede recopilar datos como el ID de publicidad, la dirección IP, información del dispositivo e interacciones con los anuncios.",
          },
          {
            label: "Información de compra (Android):",
            text: "Google Play cobra los pagos de Pro. Nunca vemos los datos de su tarjeta o banco; la aplicación solo recibe el estado de la compra.",
          },
          {
            label: "Información de uso y errores:",
            text: "Puede desactivarlo con la opción \"Send User Data\" de los ajustes.",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Registros financieros:",
            text: "Sus gastos, ingresos, suscripciones, presupuestos, cuentas, transferencias y registros de fondos se guardan en su teléfono y se sincronizan con su cuenta. Del IBAN solo se guardan los cuatro últimos dígitos, nunca el número completo.",
          },
          {
            label: "Extractos bancarios:",
            text: "El archivo de extracto que elija se lee en su teléfono y no se envía a ningún sitio. Si su banco no es compatible, puede enviarnos voluntariamente una muestra censurada después de previsualizarla.",
          },
          {
            label: "Logotipos y precios de fondos:",
            text: "Para encontrar logotipos, los nombres de comercios y servicios se envían a Brandfetch y, cuando es necesario, la dirección del sitio web a Google; para obtener precios, los códigos de fondos se envían a TEFAS. Estos servicios también ven su dirección IP.",
          },
          {
            label: "Registros que elimina:",
            text: "Para que la eliminación llegue a sus otros dispositivos, el registro primero se marca como eliminado; se borra definitivamente en la primera sincronización después de 90 días.",
          },
          {
            label: "Anuncios e información de uso:",
            text: "Kese no muestra anuncios. Se registran la apertura de la aplicación y, si se produce un error, el tipo de error y su lugar en el código; no se envían el texto del error ni su información financiera. Puede desactivarlo en \"Gizlilik\", en el menú.",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "Formulario de contacto:",
            text: "El nombre, el correo electrónico, el asunto y el mensaje que escriba se guardan en nuestra base de datos junto con su dirección IP y la información de su navegador, y se nos envían por correo electrónico a través de Resend. Los mensajes se conservan hasta que los eliminamos; los eliminamos si usted lo solicita.",
          },
          {
            label: "Visitas a páginas:",
            text: "En el almacenamiento local de su navegador se guarda un ID de visitante aleatorio. Con este ID registramos la página que visita, la dirección de la que procede, el tamaño de la ventana, el idioma del navegador, la dirección IP, la información del navegador y la ubicación aproximada. Los registros se conservan durante un máximo de 90 días; puede eliminar el ID borrando los datos de este sitio en su navegador.",
          },
          {
            label: "Estadísticas de visitas:",
            text: "Se utiliza Vercel Web Analytics para obtener estadísticas de visitas agregadas.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Otras aplicaciones",
        items: [
          {
            label: "DiscordStorage:",
            text: "Sus archivos se guardan en el servidor de Discord que usted elija, no en nuestros servidores, y el token de su bot se guarda cifrado en su dispositivo. Al abrir la aplicación se registra el ID de Discord de su canal de almacenamiento, o un ID aleatorio si no hay canal configurado, junto con la plataforma. Si crea un enlace para compartir, el nombre del archivo y los enlaces a sus partes se suben a nuestro servicio para compartir; cualquier persona con el enlace puede descargar el archivo. Si se produce un error inesperado, se envían el tipo de error y su lugar en el código, pero no el texto del error ni los nombres o contenidos de los archivos. Puede desactivar estos registros con la opción \"Send usage and error information\" de los ajustes.",
          },
          {
            label: "Copilot Button:",
            text: "Las versiones actuales no nos envían datos. Las versiones antiguas registraban la apertura de la aplicación con un ID aleatorio y la plataforma.",
          },
          {
            label: "egl-yillik:",
            text: "La apertura del sitio se registra con un ID de visitante aleatorio guardado en su navegador. El perfil, las fotos y los textos que añada al anuario se guardan en la base de datos propia del sitio.",
          },
        ],
      },
    ],
  },
  fr: {
    jumpLabel: "Par application :",
    intro: "En plus de ce qui précède, les données traitées par chaque application sont décrites séparément ci-dessous.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Données de jeu :",
            text: "Lorsque vous vous connectez, les questions auxquelles vous répondez, leurs options, le nombre d'erreurs et vos scores sont enregistrés dans votre compte.",
          },
          {
            label: "Classement :",
            text: "Votre nom, votre photo de profil, vos scores et vos nombres de bonnes et de mauvaises réponses sont visibles par les autres dans le classement.",
          },
          {
            label: "Commentaires :",
            text: "Un message envoyé depuis l'application est conservé avec votre nom, l'identifiant de votre compte, la version de l'application, la plateforme et la langue.",
          },
          {
            label: "Données publicitaires :",
            text: "La version Android affiche des publicités. Google AdMob peut collecter des données telles que l'identifiant publicitaire, l'adresse IP, des informations sur l'appareil et les interactions avec les publicités.",
          },
          {
            label: "Informations d'utilisation et d'erreur :",
            text: "Vous pouvez désactiver cet envoi avec l'option \"Partager les données d'utilisation et de diagnostic\" des réglages.",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Sauvegarde en ligne :",
            text: "Lorsque vous vous connectez à Okey Defteri, vos parties, y compris les noms de joueurs et les scores que vous saisissez, sont synchronisées avec votre compte.",
          },
          {
            label: "Appareil photo (Android) :",
            text: "L'appareil photo n'est utilisé que lorsque vous ouvrez l'écran de scan des tuiles, afin de lire les numéros des tuiles. Les images sont traitées sur votre appareil avec Google ML Kit ; aucune photo ni vidéo n'est enregistrée ou ne nous est envoyée. ML Kit peut transmettre à Google des données techniques de performance et d'utilisation ne contenant aucune image.",
          },
          {
            label: "Données publicitaires :",
            text: "La version Android affiche des publicités. Google AdMob peut collecter des données telles que l'identifiant publicitaire, l'adresse IP, des informations sur l'appareil et les interactions avec les publicités.",
          },
          {
            label: "Informations d'achat (Android) :",
            text: "Les paiements de Pro sont encaissés par Google Play. Nous ne voyons jamais vos coordonnées bancaires ; l'application reçoit uniquement le statut de l'achat.",
          },
          {
            label: "Informations d'utilisation et d'erreur :",
            text: "Vous pouvez désactiver cet envoi avec l'option \"Send User Data\" des réglages.",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Données financières :",
            text: "Vos dépenses, revenus, abonnements, budgets, comptes, virements et données de fonds sont conservés sur votre téléphone et synchronisés avec votre compte. Seuls les quatre derniers chiffres d'un IBAN sont conservés, jamais le numéro complet.",
          },
          {
            label: "Relevés bancaires :",
            text: "Le fichier de relevé que vous choisissez est lu sur votre téléphone et n'est envoyé nulle part. Si votre banque n'est pas prise en charge, vous pouvez choisir de nous envoyer un exemple caviardé après l'avoir prévisualisé.",
          },
          {
            label: "Logos et prix des fonds :",
            text: "Pour trouver les logos, les noms de commerçants et de services sont envoyés à Brandfetch et, si nécessaire, l'adresse du site à Google ; pour obtenir les prix, les codes des fonds sont envoyés à TEFAS. Ces services voient aussi votre adresse IP.",
          },
          {
            label: "Données que vous supprimez :",
            text: "Pour que la suppression atteigne vos autres appareils, l'élément est d'abord marqué comme supprimé ; il est définitivement effacé à la première synchronisation après 90 jours.",
          },
          {
            label: "Publicités et informations d'utilisation :",
            text: "Kese n'affiche aucune publicité. L'ouverture de l'application et, en cas d'erreur, le type d'erreur et son emplacement dans le code sont enregistrés ; le texte de l'erreur et vos informations financières ne sont pas envoyés. Vous pouvez désactiver cet envoi dans \"Gizlilik\", dans le menu.",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "Formulaire de contact :",
            text: "Le nom, l'adresse e-mail, l'objet et le message que vous saisissez sont enregistrés dans notre base de données avec votre adresse IP et les informations de votre navigateur, et nous sont transmis par e-mail via Resend. Les messages sont conservés jusqu'à ce que nous les supprimions ; nous les supprimons si vous le demandez.",
          },
          {
            label: "Visites de pages :",
            text: "Un identifiant de visiteur aléatoire est conservé dans le stockage local de votre navigateur. Avec cet identifiant, nous enregistrons la page visitée, l'adresse de provenance, la taille de la fenêtre, la langue du navigateur, l'adresse IP, les informations du navigateur et la localisation approximative. Ces données sont conservées au maximum 90 jours ; vous pouvez supprimer l'identifiant en effaçant les données de ce site dans votre navigateur.",
          },
          {
            label: "Statistiques de visite :",
            text: "Vercel Web Analytics est utilisé pour des statistiques de visite agrégées.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Autres applications",
        items: [
          {
            label: "DiscordStorage :",
            text: "Vos fichiers sont conservés sur le serveur Discord de votre choix, et non sur nos serveurs ; le jeton de votre bot est stocké chiffré sur votre appareil. À l'ouverture de l'application, l'identifiant Discord de votre salon de stockage, ou un identifiant aléatoire si aucun salon n'est défini, est enregistré avec la plateforme. Si vous créez un lien de partage, le nom du fichier et les liens vers ses parties sont envoyés à notre service de partage ; toute personne disposant du lien peut télécharger le fichier. En cas d'erreur inattendue, le type d'erreur et son emplacement dans le code sont envoyés, mais pas le texte de l'erreur, ni les noms ou contenus des fichiers. Vous pouvez désactiver ces enregistrements avec l'option \"Send usage and error information\" des réglages.",
          },
          {
            label: "Copilot Button :",
            text: "Les versions actuelles ne nous envoient aucune donnée. Les anciennes versions enregistraient l'ouverture de l'application avec un identifiant aléatoire et la plateforme.",
          },
          {
            label: "egl-yillik :",
            text: "L'ouverture du site est enregistrée avec un identifiant de visiteur aléatoire conservé dans votre navigateur. Le profil, les photos et les textes que vous ajoutez à l'album de fin d'études sont conservés dans la base de données du site.",
          },
        ],
      },
    ],
  },
  pt: {
    jumpLabel: "Por aplicativo:",
    intro: "Além do descrito acima, os dados tratados por cada aplicativo são descritos separadamente abaixo.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Registros de jogo:",
            text: "Quando você faz login, as perguntas que responde, suas opções, o número de erros e suas pontuações são salvos na sua conta.",
          },
          {
            label: "Classificação:",
            text: "Seu nome, foto de perfil, pontuações e números de respostas certas e erradas ficam visíveis para outras pessoas na classificação.",
          },
          {
            label: "Feedback:",
            text: "Uma mensagem enviada pelo aplicativo é armazenada com seu nome, ID da conta, versão do aplicativo, plataforma e idioma.",
          },
          {
            label: "Dados de publicidade:",
            text: "A versão para Android exibe anúncios. O Google AdMob pode coletar dados como o ID de publicidade, o endereço IP, informações do dispositivo e interações com anúncios.",
          },
          {
            label: "Informações de uso e de erros:",
            text: "Você pode desativar esse envio na opção \"Partilhar Dados de Utilização e Diagnóstico\" das configurações.",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Salvamento na nuvem:",
            text: "Quando você faz login no Okey Defteri, suas partidas, incluindo os nomes dos jogadores e as pontuações que você inserir, são sincronizadas com sua conta.",
          },
          {
            label: "Câmera (Android):",
            text: "A câmera é usada somente quando você abre a tela de escaneamento de peças, para ler os números das peças. As imagens são processadas no seu dispositivo com o Google ML Kit; nenhuma foto ou vídeo é salvo ou enviado a nós. O ML Kit pode enviar ao Google dados técnicos de desempenho e uso que não contêm imagens.",
          },
          {
            label: "Dados de publicidade:",
            text: "A versão para Android exibe anúncios. O Google AdMob pode coletar dados como o ID de publicidade, o endereço IP, informações do dispositivo e interações com anúncios.",
          },
          {
            label: "Informações de compra (Android):",
            text: "Os pagamentos do Pro são cobrados pelo Google Play. Nunca vemos os dados do seu cartão ou banco; o aplicativo recebe apenas o status da compra.",
          },
          {
            label: "Informações de uso e de erros:",
            text: "Você pode desativar esse envio na opção \"Send User Data\" das configurações.",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Registros financeiros:",
            text: "Suas despesas, receitas, assinaturas, orçamentos, contas, transferências e registros de fundos ficam no seu telefone e são sincronizados com sua conta. Apenas os quatro últimos dígitos do IBAN são armazenados, nunca o número completo.",
          },
          {
            label: "Extratos bancários:",
            text: "O arquivo de extrato que você escolhe é lido no seu telefone e não é enviado a lugar nenhum. Se o seu banco não for compatível, você pode optar por nos enviar uma amostra censurada depois de visualizá-la.",
          },
          {
            label: "Logotipos e preços de fundos:",
            text: "Para encontrar logotipos, os nomes de estabelecimentos e serviços são enviados à Brandfetch e, quando necessário, o endereço do site ao Google; para obter preços, os códigos dos fundos são enviados à TEFAS. Esses serviços também veem seu endereço IP.",
          },
          {
            label: "Registros que você exclui:",
            text: "Para que a exclusão chegue aos seus outros dispositivos, o registro é primeiro marcado como excluído; ele é removido permanentemente na primeira sincronização após 90 dias.",
          },
          {
            label: "Anúncios e informações de uso:",
            text: "O Kese não exibe anúncios. São registrados a abertura do aplicativo e, se ocorrer um erro, o tipo de erro e seu local no código; o texto do erro e suas informações financeiras não são enviados. Você pode desativar isso em \"Gizlilik\", no menu.",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "Formulário de contato:",
            text: "O nome, o e-mail, o assunto e a mensagem que você escreve são salvos em nosso banco de dados com seu endereço IP e as informações do seu navegador, e nos são enviados por e-mail através da Resend. As mensagens são mantidas até que as excluamos; nós as excluímos se você pedir.",
          },
          {
            label: "Visitas a páginas:",
            text: "Um ID de visitante aleatório fica no armazenamento local do seu navegador. Com esse ID registramos a página visitada, o endereço de origem, o tamanho da janela, o idioma do navegador, o endereço IP, as informações do navegador e a localização aproximada. Os registros são mantidos por no máximo 90 dias; você pode remover o ID limpando os dados deste site no seu navegador.",
          },
          {
            label: "Estatísticas de visitas:",
            text: "O Vercel Web Analytics é usado para estatísticas de visitas agregadas.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Outros aplicativos",
        items: [
          {
            label: "DiscordStorage:",
            text: "Seus arquivos ficam no servidor do Discord que você escolher, e não em nossos servidores; o token do seu bot é armazenado criptografado no seu dispositivo. Quando o aplicativo é aberto, o ID do Discord do seu canal de armazenamento, ou um ID aleatório se nenhum canal estiver definido, é registrado com a plataforma. Se você criar um link de compartilhamento, o nome do arquivo e os links para suas partes são enviados ao nosso serviço de compartilhamento; qualquer pessoa com o link pode baixar o arquivo. Se ocorrer um erro inesperado, são enviados o tipo de erro e seu local no código, mas não o texto do erro nem os nomes ou conteúdos dos arquivos. Você pode desativar esses registros na opção \"Send usage and error information\" das configurações.",
          },
          {
            label: "Copilot Button:",
            text: "As versões atuais não nos enviam dados. Versões antigas registravam a abertura do aplicativo com um ID aleatório e a plataforma.",
          },
          {
            label: "egl-yillik:",
            text: "A abertura do site é registrada com um ID de visitante aleatório mantido no seu navegador. O perfil, as fotos e os textos que você adiciona ao anuário ficam no banco de dados do próprio site.",
          },
        ],
      },
    ],
  },
  ru: {
    jumpLabel: "По приложениям:",
    intro: "Помимо указанного выше, данные, которые обрабатывает каждое приложение, описаны ниже отдельно.",
    apps: [
      {
        id: "geogame",
        title: "GeoGame",
        items: [
          {
            label: "Игровые записи:",
            text: "Когда вы входите в систему, вопросы, на которые вы отвечаете, варианты ответов, количество ошибок и ваши очки сохраняются в вашей учетной записи.",
          },
          {
            label: "Таблица лидеров:",
            text: "Ваше имя, фото профиля, очки и количество правильных и неправильных ответов видны другим людям в таблице лидеров.",
          },
          {
            label: "Отзывы:",
            text: "Сообщение, отправленное из приложения, хранится вместе с вашим именем, идентификатором учетной записи, версией приложения, платформой и языком.",
          },
          {
            label: "Рекламные данные:",
            text: "В версии для Android показывается реклама. Google AdMob может собирать такие данные, как рекламный идентификатор, IP-адрес, сведения об устройстве и взаимодействие с рекламой.",
          },
          {
            label: "Сведения об использовании и ошибках:",
            text: "Отправку можно отключить в настройках с помощью параметра \"Отправлять данные об использовании и диагностике\".",
          },
        ],
      },
      {
        id: "okey-defteri",
        title: "Okey Defteri",
        items: [
          {
            label: "Облачное сохранение:",
            text: "Когда вы входите в систему в Okey Defteri, записи ваших игр, включая введенные вами имена игроков и очки, синхронизируются с вашей учетной записью.",
          },
          {
            label: "Камера (Android):",
            text: "Камера используется только тогда, когда вы открываете экран сканирования фишек, чтобы прочитать числа на фишках. Изображения обрабатываются на вашем устройстве с помощью Google ML Kit; фото и видео не сохраняются и нам не отправляются. ML Kit может передавать Google технические данные о производительности и использовании, не содержащие изображений.",
          },
          {
            label: "Рекламные данные:",
            text: "В версии для Android показывается реклама. Google AdMob может собирать такие данные, как рекламный идентификатор, IP-адрес, сведения об устройстве и взаимодействие с рекламой.",
          },
          {
            label: "Сведения о покупке (Android):",
            text: "Оплату Pro принимает Google Play. Мы никогда не видим данные вашей карты или банка; приложение получает только статус покупки.",
          },
          {
            label: "Сведения об использовании и ошибках:",
            text: "Отправку можно отключить в настройках с помощью параметра \"Send User Data\".",
          },
        ],
      },
      {
        id: "kese",
        title: "Kese",
        items: [
          {
            label: "Финансовые записи:",
            text: "Ваши расходы, доходы, подписки, бюджеты, счета, переводы и записи о фондах хранятся на вашем телефоне и синхронизируются с вашей учетной записью. От номера IBAN сохраняются только последние четыре цифры, но не весь номер.",
          },
          {
            label: "Банковские выписки:",
            text: "Выбранный файл выписки читается на вашем телефоне и никуда не отправляется. Если ваш банк не поддерживается, вы можете по желанию отправить нам образец со скрытыми данными после предварительного просмотра.",
          },
          {
            label: "Логотипы и цены фондов:",
            text: "Для поиска логотипов названия магазинов и сервисов отправляются в Brandfetch, а при необходимости адрес сайта — в Google; для получения цен коды фондов отправляются в TEFAS. Эти службы также видят ваш IP-адрес.",
          },
          {
            label: "Удаленные вами записи:",
            text: "Чтобы удаление дошло до других ваших устройств, запись сначала помечается как удаленная; она окончательно удаляется при первой синхронизации по истечении 90 дней.",
          },
          {
            label: "Реклама и сведения об использовании:",
            text: "Kese не показывает рекламу. Записываются запуск приложения, а при возникновении ошибки — ее тип и место в коде; текст ошибки и ваши финансовые данные не отправляются. Отправку можно отключить в меню, в разделе \"Gizlilik\".",
          },
        ],
      },
      {
        id: "kuyucu-dev",
        title: "kuyucu.dev",
        items: [
          {
            label: "Форма обратной связи:",
            text: "Указанные вами имя, адрес электронной почты, тема и сообщение сохраняются в нашей базе данных вместе с вашим IP-адресом и данными браузера и пересылаются нам по электронной почте через Resend. Сообщения хранятся, пока мы их не удалим; по вашей просьбе мы их удаляем.",
          },
          {
            label: "Посещения страниц:",
            text: "В локальном хранилище вашего браузера хранится случайный идентификатор посетителя. Вместе с ним мы записываем посещенную страницу, адрес, с которого вы пришли, размер окна, язык браузера, IP-адрес, данные браузера и приблизительное местоположение. Записи хранятся не более 90 дней; идентификатор можно удалить, очистив данные этого сайта в браузере.",
          },
          {
            label: "Статистика посещений:",
            text: "Для обобщенной статистики посещений используется Vercel Web Analytics.",
          },
        ],
      },
      {
        id: "other-apps",
        title: "Другие приложения",
        items: [
          {
            label: "DiscordStorage:",
            text: "Ваши файлы хранятся на выбранном вами сервере Discord, а не на наших серверах; токен вашего бота хранится на устройстве в зашифрованном виде. При запуске приложения записывается идентификатор Discord вашего канала хранения или, если канал не задан, случайный идентификатор, а также платформа. Если вы создаете ссылку для обмена, имя файла и ссылки на его части загружаются в нашу службу обмена; любой, у кого есть ссылка, может скачать файл. При непредвиденной ошибке отправляются ее тип и место в коде, но не текст ошибки, имена или содержимое файлов. Эти записи можно отключить в настройках с помощью параметра \"Send usage and error information\".",
          },
          {
            label: "Copilot Button:",
            text: "Текущие версии не отправляют нам данные. Старые версии записывали запуск приложения со случайным идентификатором и платформой.",
          },
          {
            label: "egl-yillik:",
            text: "Открытие сайта записывается со случайным идентификатором посетителя, который хранится в вашем браузере. Профиль, фотографии и тексты, добавленные вами в выпускной альбом, хранятся в собственной базе данных сайта.",
          },
        ],
      },
    ],
  },
};
