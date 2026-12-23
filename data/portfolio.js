/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION / НАСТРОЙКИ ПОРТФОЛИО
 * ============================================================================
 * Single source of truth for all copy, studio specs, pricing, contacts,
 * avatar media, and 5 video slots (3× 9:16 Short-Form + 2× 16:9 Long-Form).
 * ============================================================================
 */

window.PORTFOLIO_CONFIG = {
  defaultLang: 'en',

  brand: {
    name: {
      en: 'Alex SS',
      ru: 'Alex SS'
    },
    pageTitle: {
      en: 'Video Editing Portfolio',
      ru: 'Портфолио видеомонтажёра'
    },
    avatarVideo: 'assets/avatar.mp4',
    avatarPoster: 'assets/avatar-poster.webp',
    avatarAlt: {
      en: 'Alex SS avatar',
      ru: 'Аватар Alex SS'
    }
  },

  nav: {
    reel: { en: 'Short-Form', ru: 'Короткие ролики' },
    longform: { en: 'Long-Form', ru: 'Выпуски' },
    about: { en: 'About', ru: 'Обо мне' },
    services: { en: 'Pricing', ru: 'Тарифы' },
    contact: { en: 'Contact', ru: 'Контакты' }
  },

  hero: {
    role: {
      en: 'Video Editor — Long\u2011Form & Short\u2011Form',
      ru: 'Видеомонтажёр — Long\u2011Form и Short\u2011Form'
    },
    headline: {
      en: 'Alex SS',
      ru: 'Alex SS'
    },
    tagline: {
      en: 'I edit YouTube videos, Reels, Shorts and TikToks, with a focus on pacing, sound design and motion graphics.',
      ru: 'Монтирую выпуски для YouTube и короткие ролики для соцсетей. Работаю с ритмом, звуком и графикой.'
    },
    ctaLabel: {
      en: 'View my work',
      ru: 'Смотреть работы'
    },
    ctaHref: '#reel',
    secondaryCtaLabel: {
      en: 'Discuss a project',
      ru: 'Обсудить проект'
    },
    secondaryCtaHref: '#contact',
    timeline: {
      headerTag: { en: '24 FPS', ru: '24 FPS' },
      hint: { en: 'Scrub timeline', ru: 'Проведите по таймлайну' },
      sliderLabel: { en: 'Scrub editing timeline', ru: 'Прокрутка монтажного таймлайна' }
    }
  },

  reel: {
    heading: {
      en: 'SHORT-FORM',
      ru: 'КОРОТКИЕ РОЛИКИ'
    },
    subtitle: {
      en: 'Vertical 9:16 cuts built to hook in the first 3 seconds.',
      ru: 'Вертикальные ролики 9:16 для Reels, Shorts и TikTok.'
    },
    slots: [
      {
        id: 'reel-1',
        ratio: '9:16',
        src: 'assets/videos/reel-01.mp4',
        poster: 'assets/posters/reel-01.jpg',
        duration: '01:47',
        title: { en: 'Animated explainer', ru: 'Анимационный разбор' },
        context: { en: '', ru: '' },
        credit: { en: '', ru: '' }
      },
      {
        id: 'reel-2',
        ratio: '9:16',
        src: 'assets/videos/reel-02.mp4',
        poster: 'assets/posters/reel-02.jpg',
        duration: '00:25',
        title: { en: 'Talking-head edit', ru: 'Разговорный ролик' },
        context: { en: '', ru: '' },
        credit: { en: '', ru: '' }
      },
      {
        id: 'reel-3',
        ratio: '9:16',
        src: 'assets/videos/reel-03.mp4',
        poster: 'assets/posters/reel-03.jpg',
        duration: '00:22',
        title: { en: 'UX & animation breakdown', ru: 'Разбор UX и анимации' },
        context: { en: '', ru: '' },
        credit: { en: '', ru: '' }
      }
    ]
  },

  longform: {
    heading: {
      en: 'LONG-FORM',
      ru: 'ВЫПУСКИ'
    },
    subtitle: {
      en: 'Widescreen 16:9 YouTube storytelling, pacing, and sound polish.',
      ru: 'Широкоформатный монтаж 16:9 для YouTube: структура, ритм и звук.'
    },
    slots: [
      {
        id: 'long-1',
        ratio: '16:9',
        src: 'https://www.youtube.com/watch?v=aPqG5OIbiJo',
        poster: 'assets/posters/longform-01.webp?v=2',
        duration: '',
        title: { en: 'Fireship', ru: 'Fireship' },
        context: { en: 'Fast-paced AI & tech news / YouTube', ru: 'Динамичный tech- и AI-разбор / YouTube' },
        credit: { en: '', ru: '' }
      },
      {
        id: 'long-2',
        ratio: '16:9',
        src: 'https://www.youtube.com/watch?v=RQo_ubKzcec',
        poster: 'assets/posters/longform-02.webp',
        duration: '',
        title: { en: 'Jason Ku', ru: 'Jason Ku' },
        context: { en: 'Career & technology / YouTube', ru: 'Карьера и технологии / YouTube' },
        credit: { en: '', ru: '' }
      }
    ]
  },

  about: {
    heading: {
      en: 'ABOUT ME',
      ru: 'ОБО МНЕ'
    },
    paragraphs: {
      en: [
        'I edit long-form videos and short-form content for creators. I shape the story, tighten the pacing and use sound, captions and motion graphics to make each idea easier to follow.'
      ],
      ru: [
        'Монтирую длинные выпуски и короткие ролики для авторов. Выстраиваю структуру, работаю с темпом, звуком, субтитрами и графикой, чтобы зрителю было проще следить за мыслью.'
      ]
    },
    specs: [
      {
        label: { en: 'Software', ru: 'Программы' },
        value: {
          en: 'Premiere Pro, After Effects, DaVinci Resolve',
          ru: 'Premiere Pro, After Effects, DaVinci Resolve'
        }
      },
      {
        label: { en: 'Formats', ru: 'Форматы' },
        value: {
          en: 'YouTube, Reels, Shorts, TikTok',
          ru: 'YouTube, Reels, Shorts, TikTok'
        }
      },
      {
        label: { en: 'Focus', ru: 'Специализация' },
        value: {
          en: 'Pacing, sound design, motion graphics, color',
          ru: 'Ритм, звук, графика, цвет'
        }
      },
      {
        label: { en: 'Turnaround', ru: 'Сроки' },
        value: {
          en: ['Short-form — 12–48h', 'Long-form — 2–5 days'],
          ru: ['Короткие ролики — 12–48 часов', 'Длинные выпуски — 2–5 дней']
        }
      }
    ]
  },

  services: {
    heading: {
      en: 'PRICING',
      ru: 'ТАРИФЫ'
    },
    items: [
      {
        id: 'long-form',
        featured: false,
        title: {
          en: 'Long-Form',
          ru: 'Длинные видео'
        },
        price: {
          en: '$70–$200',
          ru: '$70–$200'
        },
        unit: {
          en: '/ project',
          ru: '/ проект'
        },
        priceNote: {
          en: 'Price varies by complexity (discussable price)',
          ru: 'Зависит от сложности (цена обсуждается)'
        },
        bullets: {
          en: [
            'Narrative structure and pacing',
            'Sound design and music mixing',
            'Motion titles and B-roll selection'
          ],
          ru: [
            'Структура выпуска и ритм монтажа',
            'Саунд-дизайн и сведение музыки',
            'Анимированные титры и подбор видеовставок'
          ]
        },
        cta: { en: 'Discuss a project', ru: 'Обсудить выпуск' },
        inquiryLabel: { en: 'Long-Form ($70–$200)', ru: 'Длинные видео ($70–$200)' }
      },
      {
        id: 'short-form',
        featured: false,
        title: {
          en: 'Short-Form',
          ru: 'Короткие ролики'
        },
        price: {
          en: '$30–$70',
          ru: '$30–$70'
        },
        unit: {
          en: '/ project',
          ru: '/ ролик'
        },
        priceNote: {
          en: 'Price varies by complexity (discussable price)',
          ru: 'Зависит от сложности (цена обсуждается)'
        },
        bullets: {
          en: [
            'Reels, Shorts and TikTok (9:16)',
            'Dynamic captions and graphics',
            '12–48h turnaround'
          ],
          ru: [
            'Reels, Shorts и TikTok (9:16)',
            'Динамичные субтитры и графика',
            'Сдача за 12–48 часов'
          ]
        },
        cta: { en: 'Discuss a short', ru: 'Обсудить ролик' },
        inquiryLabel: { en: 'Short-Form ($30–$70)', ru: 'Короткие ролики ($30–$70)' }
      },
      {
        id: 'monthly-retainers',
        featured: true,
        title: {
          en: 'Monthly Retainers',
          ru: 'Монтаж на месяц'
        },
        price: {
          en: '$750–$1,250',
          ru: '$750–$1,250'
        },
        unit: {
          en: '/ month',
          ru: '/ месяц'
        },
        priceNote: {
          en: 'Save up to 25% with 24h priority queue',
          ru: 'Экономия до 25% и приоритетная сдача'
        },
        bullets: {
          en: [
            '20 Shorts / month —\u00A0$750',
            '4 Long-Form + 16 Shorts —\u00A0$1,250',
            '24h priority queue, 2 revision rounds & direct Telegram'
          ],
          ru: [
            '20 роликов в месяц —\u00A0$750',
            '4 выпуска + 16 роликов —\u00A0$1,250',
            'Приоритет 24 ч, 2 раунда правок и Telegram'
          ]
        },
        cta: { en: 'Discuss a retainer', ru: 'Обсудить пакет' },
        inquiryLabel: { en: 'Monthly Retainer ($750–$1,250)', ru: 'Монтаж на месяц ($750–$1,250)' }
      }
    ]
  },

  contact: {
    heading: {
      en: 'DISCUSS A PROJECT',
      ru: 'ОБСУДИМ ПРОЕКТ?'
    },
    body: {
      en: 'Tell me about your format, video length and deadline.',
      ru: 'Расскажите о формате, длительности видео и сроках.'
    },
    ctaLabel: {
      en: 'Send an email',
      ru: 'Написать на почту'
    },
    telegramCtaLabel: {
      en: 'Chat in Telegram',
      ru: 'Написать в Telegram'
    },
    ctaHref: 'mailto:vanyaslavskiy@gmail.com',
    emailAddress: 'vanyaslavskiy@gmail.com',
    additionalEmailsLabel: { en: 'Additional emails', ru: 'Дополнительные почты' },
    additionalEmails: [
      'slavskijivan@gmail.com',
      'aleksandrovnasvetlana621@gmail.com'
    ],
    telegramHandle: '@jirartolstiy',
    telegramHref: 'https://t.me/jirartolstiy',
    telegramLabel: { en: 'Telegram', ru: 'Telegram' },
    emailLabel: { en: 'Email', ru: 'Email' },
    selectedPrefix: { en: 'Selected:', ru: 'Выбран формат:' },
    clearSelection: { en: 'Clear selection', ru: 'Сбросить выбор' },
    copyEmailLabel: { en: 'Copy email', ru: 'Скопировать адрес' },
    copiedLabel: { en: 'Copied', ru: 'Скопировано' },
    copyManualLabel: { en: 'Copy manually', ru: 'Скопируйте адрес вручную' },
    backToTop: { en: 'Back to top', ru: 'Наверх' }
  },

  ui: {
    playVideo: { en: 'Play video', ru: 'Воспроизвести видео' },
    expandVideo: { en: 'Open in lightbox', ru: 'Открыть на весь экран' },
    closeLightbox: { en: 'Close player', ru: 'Закрыть плеер' },
    openOnYouTube: { en: 'Watch on YouTube', ru: 'Открыть на YouTube' },
    videoUnavailable: { en: 'Preview unavailable', ru: 'Превью недоступно' },
    menuOpen: { en: 'Open menu', ru: 'Открыть меню' },
    menuClose: { en: 'Close menu', ru: 'Закрыть меню' },
    themeHeading: { en: 'Theme', ru: 'Тема' },
    themeSystem: { en: 'System theme', ru: 'Системная тема' },
    themeDark: { en: 'Dark theme', ru: 'Тёмная тема' },
    themeLight: { en: 'Light theme', ru: 'Светлая тема' },
    themeSystemShort: { en: 'System', ru: 'Система' },
    themeDarkShort: { en: 'Dark', ru: 'Тёмная' },
    themeLightShort: { en: 'Light', ru: 'Светлая' }
  }
};
