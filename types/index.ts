export interface PersonalProfile {
  name: string;
  fullNameWithTitle: string;
  role: string;
  headline: string;
  bio: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
  avatarUrl: string;
}

export interface Milestone {
  id: string;
  title: string;
  organization: string;
  year: string;
  description: string;
  badge?: string;
  highlight?: string;
  credentialUrl?: string;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  year: string;
  category: 'networking' | 'software' | 'ai' | 'other';
  credentialUrl?: string;
  imageUrl?: string;
  logoUrl?: string;
}

export interface TeamCollaborator {
  name: string;
  role: string;
  degree?: string;
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  fullDescription: string;
  category: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  coverImage: string;
  screenshots: string[];
  collaborators?: TeamCollaborator[];
}

export type JournalCategory = "Gagasan Produk" | "Riset" | "Catatan Teknis";

export interface JournalSection {
  id: string;
  title: string;
  paragraphs: string[];
  table?: {
    caption: string;
    columns: string[];
    rows: string[][];
  };
}

export interface JournalArticle {
  slug: string;
  title: string;
  excerpt: string;
  documentUrl: string;
  category: JournalCategory;
  status: string;
  statusNote: string;
  contribution: string;
  tags: string[];
  sections: JournalSection[];
  achievement?: {
    title: string;
    description: string;
  };
  relatedProject?: {
    slug: string;
    title: string;
  };
}

export interface SpotifyTrack {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
}

export interface SiteContent {
  profile: PersonalProfile;
  milestones: Milestone[];
  certifications: Certification[];
  projects: Project[];
  journalArticles: JournalArticle[];
  defaultMusicFavorites: string[];
}

export interface NavigationItem {
  name: string;
  href: string;
}

export interface SlideTabsProps {
  tabs: NavigationItem[];
}

export interface Offer {
  id: string | number;
  imageSrc: string;
  imageAlt: string;
  imageContain?: boolean;
  tag: string;
  title: string;
  description: string;
  brandLogoSrc?: string;
  brandName: string;
  promoCode?: string;
  href: string;
}

export interface OfferCardProps {
  offer: Offer;
}

export interface OfferCarouselProps {
  offers: Offer[];
  className?: string;
}

export interface HeroSectionProps {
  ready?: boolean;
}

export interface OpeningIntroProps {
  onReveal: () => void;
  onComplete: () => void;
}

export type PixelGlyphMap = Readonly<Record<string, readonly string[]>>;

export interface PixelHeadlineProps {
  text: string;
  accentAfter?: string;
  /** Word to mute independently of the accent split; defaults to accentAfter. */
  mutedWord?: string;
  /** Optional muted-word color override; defaults to the Home headline color. */
  mutedClassName?: string;
  active?: boolean;
  className?: string;
}

export interface PixelHeadlinePixel {
  x: number;
  y: number;
}

export interface PixelHeadlineWord {
  text: string;
  width: number;
  pixels: PixelHeadlinePixel[];
  accent: boolean;
  muted: boolean;
}

export interface PixelHeadlineRuntimePixel {
  element: SVGRectElement;
  x: number;
  y: number;
  shifted: boolean;
  moveX?: (value: number) => void;
  moveY?: (value: number) => void;
}

export interface PixelHeadlineRuntimeWord {
  svg: SVGSVGElement;
  pixels: PixelHeadlineRuntimePixel[];
}
