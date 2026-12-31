export type Category = "poem" | "blog" | "midnight-talk";

export const CATEGORIES: { id: Category; label: string; plural: string }[] = [
  { id: "poem", label: "Poem", plural: "Poems" },
  { id: "blog", label: "Blog", plural: "Blogs" },
  { id: "midnight-talk", label: "Midnight Talk", plural: "Midnight Talks" },
];

/** The four shelves of the writing board: everything, then the three categories. */
export const WRITING_FILTERS = ["all", "poem", "blog", "midnight-talk"] as const;
export type WritingFilter = (typeof WRITING_FILTERS)[number];

export function isWritingFilter(value: string | undefined | null): value is WritingFilter {
  return !!value && (WRITING_FILTERS as readonly string[]).includes(value);
}

export function categoryLabel(c: string): string {
  return CATEGORIES.find((x) => x.id === c)?.label ?? c;
}

/** One pinned polaroid on the /writings board. */
export interface BoardPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image: string | null;
  category: Category;
  reading_time: string | null;
  created_at: string;
  tags: string[];
  likes: number;
  views: number;
  /** Pre-formatted on the server so server and browser never disagree. */
  timeAgo: string;
  /** Stable position in the full list — drives tape colour, tilt and crop. */
  seed: number;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  category: Category;
  cover_image: string | null;
  tags: string[] | null;
  featured: boolean | null;
  reading_time: string | null;
  published: boolean;
  created_at: string;
  updated_at?: string | null;
  scheduled_for?: string | null;
  likes?: number | null;
  views?: number | null;
  /** Extra pictures attached to a single writing (needs the gallery migration). */
  gallery_images?: string[] | null;
}

export interface HeroSettings {
  title: string;
  subtitle: string;
  buttonText: string;
  imageUrl?: string;
  /** Ordered slideshow pictures; the first five are shown on the homepage. */
  slideshowImages?: string[];
  /** Optional link (e.g. /writings/slug) opened when that slide is clicked. */
  slideshowLinks?: string[];
  /** How the picture is cropped/positioned inside the frame. */
  imageFit?: "cover" | "contain";
  imageZoom?: number;
  imagePosX?: number;
  imagePosY?: number;
}

export interface AboutSettings {
  title: string;
  subtitle: string;
  bio: string;
  /** Main portrait used in the photo stack. */
  imageUrl?: string;
  /** Extra pictures for the about-page gallery. */
  images?: string[];
  /** How the portrait is cropped/positioned inside the circle frame. */
  imageFit?: "cover" | "contain";
  imageZoom?: number;
  imagePosX?: number;
  imagePosY?: number;
}
