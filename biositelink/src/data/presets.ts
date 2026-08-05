import { BioConfig, ImagePreset } from '../types';

export const DEFAULT_BIO_CONFIG: BioConfig = {
  studioName: 'Studio Elena Luxo',
  tagline: 'Especialista em Estética Avançada & Micropigmentação',
  location: 'Jardins • São Paulo, SP',
  coverImg: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1000',
  avatarImg: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
  themeColor: 'classic-nude',
  whats: '5511999999999',
  whatsMsg: 'Olá! Vim pelo link da Bio e gostaria de informações sobre agendamento.',
  insta: 'studio_elenaluxo',
  site: 'https://elenaluxo.com.br',
  tiktok: 'studioelena.estetica',
  customLinks: [
    {
      id: 'l1',
      title: 'Localização no Google Maps',
      url: 'https://maps.google.com',
      icon: 'MapPin',
      active: true,
    },
    {
      id: 'l2',
      title: 'Avaliações de Clientes ⭐⭐⭐⭐⭐',
      url: 'https://g.page/review',
      icon: 'Star',
      active: true,
    }
  ],
  catMode: 'price',
  items: [
    {
      id: 'item-1',
      title: 'Limpeza de Pele Profunda + Led',
      price: '180,00',
      img: 'https://images.unsplash.com/photo-1512290900673-0f73f2762294?auto=format&fit=crop&q=80&w=600',
      description: 'Higienização, extração de cravos, peeling de diamante e fototerapia LED detox.',
      category: 'Facial',
      active: true,
    },
    {
      id: 'item-2',
      title: 'Design de Sobrancelhas + Henna',
      price: '90,00',
      img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=600',
      description: 'Mapeamento facial visagista, alinhamento e aplicação de henna natural.',
      category: 'Sobrancelhas',
      active: true,
    },
    {
      id: 'item-3',
      title: 'Micropigmentação Labial Premium',
      price: '450,00',
      img: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=600',
      description: 'Revitalização e efeito boca saudável com pigmentos orgânicos importados.',
      category: 'Micropigmentação',
      active: true,
    },
    {
      id: 'item-4',
      title: 'Massagem Modeladora & Drenagem',
      price: '160,00',
      img: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=600',
      description: 'Redução de medidas, estímulo linfático e relaxamento muscular.',
      category: 'Corporal',
      active: true,
    }
  ],
  adminPass: '1234',
};

export const COVER_PRESETS: ImagePreset[] = [
  {
    name: 'Luxo & Spa Nude',
    url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1000',
    category: 'Capa',
  },
  {
    name: 'Estética Minimalista',
    url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1000',
    category: 'Capa',
  },
  {
    name: 'Studio Mármore Gold',
    url: 'https://images.unsplash.com/photo-1519415943484-9fa1873496d4?auto=format&fit=crop&q=80&w=1000',
    category: 'Capa',
  },
  {
    name: 'Flores Soft Rose',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&q=80&w=1000',
    category: 'Capa',
  }
];

export const AVATAR_PRESETS: ImagePreset[] = [
  {
    name: 'Profissional Elegante',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    category: 'Avatar',
  },
  {
    name: 'Dermatologista / Esteticista',
    url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
    category: 'Avatar',
  },
  {
    name: 'Logo Minimalista Monograma',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    category: 'Avatar',
  },
  {
    name: 'Especialista em Beleza',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400',
    category: 'Avatar',
  }
];

export const PRODUCT_IMAGE_PRESETS: ImagePreset[] = [
  {
    name: 'Procedimento Facial',
    url: 'https://images.unsplash.com/photo-1512290900673-0f73f2762294?auto=format&fit=crop&q=80&w=600',
    category: 'Serviço',
  },
  {
    name: 'Labial & Maquiagem',
    url: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=600',
    category: 'Serviço',
  },
  {
    name: 'Sobrancelhas / Olhos',
    url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=600',
    category: 'Serviço',
  },
  {
    name: 'Massagem & Drenagem',
    url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=600',
    category: 'Serviço',
  },
  {
    name: 'Esmaltação / Unhas',
    url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=600',
    category: 'Serviço',
  },
  {
    name: 'Cabelo & Hidratação',
    url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=600',
    category: 'Serviço',
  },
  {
    name: 'Cosmético / Sérum',
    url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600',
    category: 'Produto',
  },
  {
    name: 'Vela Aromática / Kit',
    url: 'https://images.unsplash.com/photo-1608248597261-002d2944f2b9?auto=format&fit=crop&q=80&w=600',
    category: 'Produto',
  }
];

export interface NicheTemplate {
  id: string;
  nicheKey: string;
  name: string;
  description: string;
  icon: string;
  defaultConfig: BioConfig;
}

export const NICHE_PRESETS: Record<string, NicheTemplate> = {
  estetica: {
    id: 'tpl-estetica',
    nicheKey: 'estetica',
    name: 'Estética & Beleza Luxo',
    description: 'Ideal para Clínicas de Estética, Lash Designers, Micropigmentadoras e Spas.',
    icon: 'Sparkles',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Clínica Estética & Lipo Luxo',
      tagline: 'Harmonização Facial, Micropigmentação & Spa Corporal',
      themeColor: 'classic-nude',
      location: 'São Paulo - SP | Moema',
      whatsMsg: 'Olá! Gostaria de agendar uma avaliação estética.',
      items: [
        {
          id: 'e1',
          title: 'Limpeza de Pele Profunda + LED Detox',
          price: '180,00',
          img: 'https://images.unsplash.com/photo-1512290900673-0f73f2762294?auto=format&fit=crop&q=80&w=600',
          description: 'Higienização, extração de cravos, peeling de diamante e fototerapia LED.',
          category: 'Facial',
          active: true,
        },
        {
          id: 'e2',
          title: 'Design de Sobrancelhas + Henna Premium',
          price: '90,00',
          img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=600',
          description: 'Mapeamento visagista, alinhamento e aplicação de henna orgânica.',
          category: 'Sobrancelhas',
          active: true,
        },
        {
          id: 'e3',
          title: 'Micropigmentação Labial efeito Lips',
          price: '450,00',
          img: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=600',
          description: 'Revitalização e efeito boca saudável com pigmentos importados.',
          category: 'Micropigmentação',
          active: true,
        }
      ]
    }
  },
  odonto_saude: {
    id: 'tpl-odonto',
    nicheKey: 'odonto_saude',
    name: 'Saúde, Odonto & Medicina',
    description: 'Perfeito para Dentistas, Médicos, Dermatologistas e Clínicas Médicas.',
    icon: 'Activity',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Dra. Camila Santos • Odontologia',
      tagline: 'Lentes de Contato Dental, Clareamento & Harmonização Facial',
      themeColor: 'emerald',
      coverImg: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=1000',
      avatarImg: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
      location: 'Av. Paulista • São Paulo',
      whatsMsg: 'Olá Dra! Gostaria de agendar uma consulta presencial.',
      items: [
        {
          id: 'o1',
          title: 'Consulta de Avaliação & Raio-X Digital',
          price: '200,00',
          img: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=600',
          description: 'Checkup preventivo completo com diagnóstico em câmera intraoral.',
          category: 'Consultas',
          active: true,
        },
        {
          id: 'o2',
          title: 'Clareamento Dental a Laser Premium',
          price: '650,00',
          img: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&q=80&w=600',
          description: 'Sessão rápida para um sorriso mais branco e protegido contra sensibilidade.',
          category: 'Estética Oral',
          active: true,
        }
      ]
    }
  },
  cabelo_barbearia: {
    id: 'tpl-barbearia',
    nicheKey: 'cabelo_barbearia',
    name: 'Barbearia & Studio de Cabelo',
    description: 'Para Barbeiros, Salões de Beleza, Hairstylists e Coloristas.',
    icon: 'Scissors',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Barbearia Vintage & Barber Club',
      tagline: 'Corte Tradicional, Barba com Toalha Quente & Pigmentação',
      themeColor: 'dark-gold',
      coverImg: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=1000',
      avatarImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      location: 'Centro Histórico • Curitiba, PR',
      whatsMsg: 'E aí guerreiro! Quero agendar um horário para o cabelo/barba.',
      items: [
        {
          id: 'b1',
          title: 'Corte Social / Fade Degradê',
          price: '60,00',
          img: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80&w=600',
          description: 'Acabamento navalhado, lavagem com shampoo mentolado e estilização.',
          category: 'Cortes',
          active: true,
        },
        {
          id: 'b2',
          title: 'Barba de Respeito + Toalha Quente',
          price: '50,00',
          img: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600',
          description: 'Modelagem com balmo hidratante, óleos essenciais e massagem facial.',
          category: 'Barba',
          active: true,
        }
      ]
    }
  },
  gastronomia: {
    id: 'tpl-gastronomia',
    nicheKey: 'gastronomia',
    name: 'Restaurante, Confeitaria & Delivery',
    description: 'Para Pizzarias, Hamburguerias, Docerias, Bares e Cafeterias.',
    icon: 'Utensils',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Nona Rosa • Pizzaria & Trattoria',
      tagline: 'Pizzas Artesanais de Fermentação Natural • Cardápio & Delivery Direct',
      themeColor: 'classic-nude',
      coverImg: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=1000',
      avatarImg: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=400',
      location: 'Vila Madalena • São Paulo',
      whatsMsg: 'Olá! Gostaria de fazer um pedido de delivery!',
      items: [
        {
          id: 'g1',
          title: 'Pizza Marguerita Gourmet Especial',
          price: '78,00',
          img: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=600',
          description: 'Molho San Marzano, muçarela de búfala fresco e manjericão orgânico.',
          category: 'Pizzas',
          active: true,
        },
        {
          id: 'g2',
          title: 'Tiramisù Tradicional Italiano',
          price: '28,00',
          img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=600',
          description: 'Biscoitos champagne embebidos em café espresso e mascarpone cremoso.',
          category: 'Sobremesas',
          active: true,
        }
      ]
    }
  },
  fitness: {
    id: 'tpl-fitness',
    nicheKey: 'fitness',
    name: 'Personal Trainer & Studio Fitness',
    description: 'Para Treinadores, Studios de Pilates, Nutricionistas e Academias.',
    icon: 'Dumbbell',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Rodrigo Lima • Personal & Consultoria',
      tagline: 'Emagrecimento Consciente & Ganho de Massa • Presencial e Online',
      themeColor: 'emerald',
      coverImg: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=1000',
      avatarImg: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&q=80&w=400',
      location: 'Ibirapuera • São Paulo',
      whatsMsg: 'Olá Rodrigo! Quero iniciar minha consultoria de treino.',
      items: [
        {
          id: 'f1',
          title: 'Consultoria Online de Treino (Mensal)',
          price: '199,00',
          img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=600',
          description: 'Planilha personalizada via App, vídeos demonstrativos e suporte WhatsApp.',
          category: 'Consultoria',
          active: true,
        }
      ]
    }
  },
  direito_consultoria: {
    id: 'tpl-consultoria',
    nicheKey: 'direito_consultoria',
    name: 'Advocacia & Consultorias',
    description: 'Para Escritórios de Advocacia, Contabilidade, Imobiliárias e Corretores.',
    icon: 'Briefcase',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Siqueira & Associados Advocacia',
      tagline: 'Soluções Jurídicas Empresariais, Trabalhistas & Tributárias',
      themeColor: 'dark-gold',
      coverImg: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1000',
      avatarImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
      location: 'Faria Lima • São Paulo',
      whatsMsg: 'Olá, gostaria de agendar uma consulta jurídica preventiva.',
      items: [
        {
          id: 'd1',
          title: 'Consulta Jurídica Estratégica (1h)',
          price: '350,00',
          img: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&q=80&w=600',
          description: 'Análise detalhada de contratos, contingências trabalhistas e parecer inicial.',
          category: 'Atendimento',
          active: true,
        }
      ]
    }
  },
  moda_loja: {
    id: 'tpl-moda',
    nicheKey: 'moda_loja',
    name: 'Boutique, Moda & E-commerce',
    description: 'Para Lojas de Roupas, Acessórios, Calçados e Marcas de Moda.',
    icon: 'ShoppingBag',
    defaultConfig: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Aura Concept • Moda Feminina',
      tagline: 'Tendências Minimalistas & Peças Exclusivas • Envio para todo o Brasil',
      themeColor: 'rose-gold',
      coverImg: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1000',
      avatarImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      location: 'Belo Horizonte • MG',
      whatsMsg: 'Olá! Adorei as peças e gostaria de verificar o estoque do catálogo!',
      items: [
        {
          id: 'm1',
          title: 'Vestido Midi Linho Premium Natural',
          price: '249,90',
          img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600',
          description: 'Corte fluido, tecido 100% linho respirável, botão de osso natural.',
          category: 'Vestidos',
          active: true,
        }
      ]
    }
  }
};

