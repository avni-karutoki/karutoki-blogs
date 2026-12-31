import type { Metadata } from "next";
import WritingsBoard from "@/components/WritingsBoard";
import { createPublicClient as createClient } from "@/lib/supabase/server";
import { selectSchemaSafe } from "@/lib/supabase/schema-safe";
import { timeAgo } from "@/lib/date";
import {
  isWritingFilter,
  type BoardPost,
  type Category,
  type Post,
  type WritingFilter,
} from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Writings — Karutoki",
  description:
    "A pin-board of poems, blogs and midnight talks — words for the things left unsaid, by Avni Goel aka Karutoki.",
};

type BoardRow = Pick<
  Post,
  "id" | "slug" | "title" | "excerpt" | "cover_image" | "category" | "reading_time" | "created_at"
> & {
  tags?: string[] | null;
  likes?: number | null;
  views?: number | null;
};

async function getPosts(): Promise<BoardPost[]> {
  try {
    const supabase = await createClient();
    const { data } = await selectSchemaSafe<BoardRow>(
      supabase,
      "posts",
      [
        "id",
        "slug",
        "title",
        "excerpt",
        "cover_image",
        "category",
        "reading_time",
        "created_at",
        "tags",
        "likes",
        "views",
      ],
      {
        filter: (query) =>
          query
            .eq("published", true)
            .order("created_at", { ascending: false })
            .limit(200),
      },
    );

    return data.map((post, index) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt ?? null,
      cover_image: post.cover_image ?? null,
      category: post.category as Category,
      reading_time: post.reading_time ?? null,
      created_at: post.created_at,
      tags: Array.isArray(post.tags) ? post.tags : [],
      likes: Number(post.likes ?? 0),
      views: Number(post.views ?? 0),
      timeAgo: timeAgo(post.created_at),
      seed: index,
    }));
  } catch {
    return [];
  }
}

export default async function WritingsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; mood?: string }>;
}) {
  const params = await searchParams;
  const active: WritingFilter = isWritingFilter(params?.category)
    ? params.category
    : "all";
  // `q` is the live search; `mood` is kept so older /writings?mood=… links still work.
  const initialQuery = (params?.q ?? params?.mood ?? "").trim().slice(0, 80);

  const posts = await getPosts();

  return (
    <WritingsBoard
      posts={posts}
      initialCategory={active}
      initialQuery={initialQuery}
    />
  );
}
