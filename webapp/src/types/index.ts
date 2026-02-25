export interface PostFrontmatter {
  title: string;
  excerpt?: string;
  coverImage?: string;
  publishedAt: string;
  author?: string;
  tags?: string[];
  isPaid?: boolean;
}

export interface BlogPost {
  slug: string;
  frontmatter: PostFrontmatter;
  content: string;
  readingTime: number;
}

export interface SubscriberFormData {
  email: string;
  authorId: string;
}

export interface RatingFormData {
  postId: string;
  email: string;
  score: number;
  comment?: string;
}

export interface AuthorProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  bio?: string | null;
}

export interface PostFormData {
  title: string;
  slug: string;
  excerpt?: string;
  content_markdown: string;
  coverImage?: string;
  is_paid: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export interface StripePortalData {
  subscriberEmail: string;
  authorId: string;
}
