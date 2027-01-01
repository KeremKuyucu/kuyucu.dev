export type Language = "en" | "tr";

export interface EducationItem {
  school: string;
  period: string;
  current: boolean;
  department: string;
  location: string;
  description: string;
}

export interface TranslationDictionary {
  nav: {
    projects: string;
    about: string;
    contact: string;
    home: string;
  };
  hero: {
    name: string;
    role: string;
    summary: string;
    primaryCta: string;
    contactCta: string;
    githubCta: string;
  };
  projects: {
    sectionTitle: string;
    sectionSubtitle: string;
    filters: {
      all: string;
      mobile: string;
      desktop: string;
      web: string;
      hardware: string;
    };
    details: string;
    live: string;
    github: string;
    privateRepo: string;
    lastCommit: string;
    backToHome: string;
    viewProject: string;
    featuresTitle: string;
    zoom: string;
    close: string;
    badges: {
      new: string;
      developing: string;
      closedBeta: string;
      archived: string;
      private: string;
    };
  };
  about: {
    sectionTitle: string;
    bio: string;
    achievementLabel: string;
    achievementValue: string;
    achievementDetail: string;
    educationTitle: string;
    currentBadge: string;
    skillsTitle: string;
    educationList: EducationItem[];
  };
  contact: {
    sectionTitle: string;
    sectionSubtitle: string;
    formTitle: string;
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    submitButton: string;
    submittingButton: string;
    successTitle: string;
    successSubtitle: string;
    sendNewMessage: string;
    fillAllFields: string;
    invalidEmail: string;
    connectionError: string;
    sendError: string;
    channelsTitle: string;
    copyEmail: string;
    copied: string;
    timezoneNote: string;
    directMessage: string;
    encryptedMessaging: string;
    privacyNotice: string;
    privacyLink: string;
  };
  footer: {
    privacy: string;
    sourceCode: string;
    backToTop: string;
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    nav: {
      home: "Home",
      projects: "Projects",
      about: "About",
      contact: "Contact",
    },
    hero: {
      name: "Kerem Kuyucu",
      role: "Electrical & Electronics Engineering Student · Software Developer",
      summary:
        "Undergraduate at Bilecik Şeyh Edebali University. I build practical mobile apps, native Windows tools, and web software with Flutter, C++, and Next.js.",
      primaryCta: "View Projects",
      contactCta: "Contact",
      githubCta: "GitHub",
    },
    projects: {
      sectionTitle: "Projects",
      sectionSubtitle: "Open-source apps and utilities I actively build and maintain.",
      filters: {
        all: "All",
        mobile: "Mobile",
        desktop: "Desktop",
        web: "Web",
        hardware: "Hardware",
      },
      details: "Details",
      live: "Live",
      github: "GitHub",
      privateRepo: "Private",
      lastCommit: "Updated",
      backToHome: "Back to projects",
      viewProject: "Open Live",
      featuresTitle: "Highlights",
      zoom: "Zoom",
      close: "Close",
      badges: {
        new: "New",
        developing: "In progress",
        closedBeta: "Closed beta",
        archived: "Archived",
        private: "Private",
      },
    },
    about: {
      sectionTitle: "Background",
      bio: "Electrical & Electronics Engineering student at Bilecik Şeyh Edebali University. I started on the hardware and embedded side (Arduino, ESP32, C++) and moved into shipping end-to-end software—Flutter mobile apps, native C++20/Win32 Windows utilities, and self-hosted or Supabase-backed web systems.",
      achievementLabel: "TÜBİTAK 2204-A · 2025",
      achievementValue: "Bursa Regional 3rd Place",
      achievementDetail:
        "Correlation analysis of Arctic and Turkey climate data.",
      educationTitle: "Education",
      currentBadge: "Current",
      skillsTitle: "Stack",
      educationList: [
        {
          school: "Bilecik Şeyh Edebali University",
          period: "2026 – Present",
          current: true,
          department: "Electrical & Electronics Engineering",
          location: "Bilecik, Turkey",
          description: "B.Sc. undergraduate program.",
        },
        {
          school: "Ertuğrulgazi High School",
          period: "2022 – 2026",
          current: false,
          department: "Science & Mathematics",
          location: "Bilecik, Turkey",
          description: "High school diploma.",
        },
        {
          school: "Deneyap Technology Workshops",
          period: "2022 – 2025",
          current: false,
          department: "Embedded Systems, Robotics & Software",
          location: "Bilecik, Turkey",
          description:
            "Graduated from the 36-month applied program covering 11 technology fields and a capstone project.",
        },
      ],
    },
    contact: {
      sectionTitle: "Contact",
      sectionSubtitle: "Reach out directly by email or leave a message below.",
      formTitle: "Send a message",
      nameLabel: "Name",
      emailLabel: "Email",
      subjectLabel: "Subject",
      messageLabel: "Message",
      submitButton: "Send message",
      submittingButton: "Sending...",
      privacyNotice: "Your message is stored together with your IP address and browser information.",
      privacyLink: "Privacy Policy",
      successTitle: "Message sent",
      successSubtitle: "Thanks for reaching out. I will reply as soon as I can.",
      sendNewMessage: "Send another message",
      fillAllFields: "Please fill in all fields.",
      invalidEmail: "Please enter a valid email address.",
      connectionError: "Connection error. Please try again.",
      sendError: "Could not send message. Please try again.",
      channelsTitle: "Direct links",
      copyEmail: "Copy",
      copied: "Copied",
      timezoneNote: "UTC+3 (Istanbul) · Usually replies within 24 hours.",
      directMessage: "Direct message",
      encryptedMessaging: "Encrypted messaging",
    },
    footer: {
      privacy: "Privacy",
      sourceCode: "Source code",
      backToTop: "Back to top",
    },
  },
  tr: {
    nav: {
      home: "Ana Sayfa",
      projects: "Projeler",
      about: "Hakkımda",
      contact: "İletişim",
    },
    hero: {
      name: "Kerem Kuyucu",
      role: "Elektrik-Elektronik Mühendisliği Öğrencisi · Yazılım Geliştirici",
      summary:
        "Bilecik Şeyh Edebali Üniversitesi lisans öğrencisiyim. Flutter, C++ ve Next.js ile mobil uygulamalar, native Windows araçları ve web yazılımları geliştiriyorum.",
      primaryCta: "Projeler",
      contactCta: "İletişim",
      githubCta: "GitHub",
    },
    projects: {
      sectionTitle: "Projeler",
      sectionSubtitle: "Geliştirdiğim ve sürdürdüğüm açık kaynak uygulamalar ve araçlar.",
      filters: {
        all: "Tümü",
        mobile: "Mobil",
        desktop: "Masaüstü",
        web: "Web",
        hardware: "Donanım",
      },
      details: "Detaylar",
      live: "Canlı",
      github: "GitHub",
      privateRepo: "Gizli",
      lastCommit: "Güncelleme",
      backToHome: "Projelere dön",
      viewProject: "Canlı Önizleme",
      featuresTitle: "Öne çıkanlar",
      zoom: "Büyüt",
      close: "Kapat",
      badges: {
        new: "Yeni",
        developing: "Geliştiriliyor",
        closedBeta: "Kapalı beta",
        archived: "Arşiv",
        private: "Gizli",
      },
    },
    about: {
      sectionTitle: "Hakkımda",
      bio: "Bilecik Şeyh Edebali Üniversitesi Elektrik-Elektronik Mühendisliği öğrencisiyim. Yazılıma donanım ve gömülü sistemlerle (Arduino, ESP32, C++) başlayıp zamanla uçtan uca ürün geliştirmeye yöneldim; günlük hayatta kullandığım mobil uygulamaları Flutter ile, düşük seviyeli Windows araçlarını C++20/Win32 ile, web arayüzlerini ve arka plan servislerini ise Next.js ve Supabase ile geliştiriyorum.",
      achievementLabel: "TÜBİTAK 2204-A · 2025",
      achievementValue: "Bursa Bölge 3.'lüğü",
      achievementDetail:
        "Arktik ve Türkiye iklim verilerinin korelasyon analizi.",
      educationTitle: "Eğitim",
      currentBadge: "Devam ediyor",
      skillsTitle: "Teknolojiler",
      educationList: [
        {
          school: "Bilecik Şeyh Edebali Üniversitesi",
          period: "2026 – Günümüz",
          current: true,
          department: "Elektrik-Elektronik Mühendisliği",
          location: "Bilecik, Türkiye",
          description: "Lisans eğitimi.",
        },
        {
          school: "Ertuğrulgazi Lisesi",
          period: "2022 – 2026",
          current: false,
          department: "Sayısal",
          location: "Bilecik, Türkiye",
          description: "Lise mezuniyeti.",
        },
        {
          school: "Deneyap Teknoloji Atölyeleri",
          period: "2022 – 2025",
          current: false,
          department: "Gömülü Sistemler, Robotik ve Yazılım",
          location: "Bilecik, Türkiye",
          description:
            "36 aylık, 11 farklı teknoloji alanını kapsayan eğitim ve bitirme projesiyle mezuniyet.",
        },
      ],
    },
    contact: {
      sectionTitle: "İletişim",
      sectionSubtitle: "E-posta ile doğrudan ulaşabilir veya aşağıdan mesaj bırakabilirsiniz.",
      formTitle: "Mesaj gönder",
      nameLabel: "Adınız",
      emailLabel: "E-posta",
      subjectLabel: "Konu",
      messageLabel: "Mesajınız",
      submitButton: "Gönder",
      submittingButton: "Gönderiliyor...",
      privacyNotice: "Mesajınız, IP adresiniz ve tarayıcı bilginizle birlikte saklanır.",
      privacyLink: "Gizlilik Politikası",
      successTitle: "Mesaj gönderildi",
      successSubtitle: "Ulaştığınız için teşekkürler, en kısa sürede dönüş yapacağım.",
      sendNewMessage: "Yeni mesaj gönder",
      fillAllFields: "Lütfen tüm alanları doldurun.",
      invalidEmail: "Lütfen geçerli bir e-posta adresi girin.",
      connectionError: "Bağlantı hatası. Lütfen tekrar deneyin.",
      sendError: "Mesaj gönderilemedi. Lütfen tekrar deneyin.",
      channelsTitle: "Doğrudan bağlantılar",
      copyEmail: "Kopyala",
      copied: "Kopyalandı",
      timezoneNote: "UTC+3 (İstanbul) · Genellikle 24 saat içinde yanıt veriyorum.",
      directMessage: "Direkt mesaj",
      encryptedMessaging: "Şifreli mesajlaşma",
    },
    footer: {
      privacy: "Gizlilik",
      sourceCode: "Kaynak kod",
      backToTop: "Yukarı",
    },
  },
};
