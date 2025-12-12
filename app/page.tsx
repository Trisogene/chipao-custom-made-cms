export const dynamic = "force-static";

import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import Image from "next/image";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";

interface Post {
  _id: string;
  title: string;
  slug: { current: string };
  mainImage?: SanityImageSource & { alt?: string };
  publishedAt: string;
  author?: {
    name: string;
    image?: SanityImageSource;
  };
  categories?: Array<{ title: string; _id: string }>;
  body?: unknown;
}

async function getPosts(): Promise<Post[]> {
  const query = `*[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    mainImage,
    publishedAt,
    author->{
      name,
      image
    },
    categories[]->{
      _id,
      title
    },
    body
  }`;

  // uuse { cache: 'force-cache' }
  return await client.fetch<Post[]>(query, {}, { cache: "force-cache" });
}

export default async function Home() {
  const posts = await getPosts();

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-black dark:text-zinc-50">
            Blog Posts
          </h1>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
            {posts.length} {posts.length === 1 ? "post" : "posts"} pubblicati
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">
              Nessun post trovato. Crea il tuo primo post in Sanity Studio.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post._id}
                className="group overflow-hidden rounded-lg border border-zinc-200 bg-white transition-shadow hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
              >
                {post.mainImage && (
                  <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <Image
                      src={urlFor(post.mainImage).width(600).height(400).url()}
                      alt={post.mainImage.alt || post.title}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="p-6">
                  <div className="mb-3 flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
                    {post.author?.image && (
                      <Image
                        src={urlFor(post.author.image)
                          .width(32)
                          .height(32)
                          .url()}
                        alt={post.author.name}
                        width={32}
                        height={32}
                        className="rounded-full"
                      />
                    )}
                    {post.author?.name && <span>{post.author.name}</span>}
                    {post.publishedAt && (
                      <time dateTime={post.publishedAt}>
                        {new Date(post.publishedAt).toLocaleDateString(
                          "it-IT",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </time>
                    )}
                  </div>

                  <h2 className="mb-3 text-xl font-semibold text-black dark:text-zinc-50 group-hover:text-zinc-700 dark:group-hover:text-zinc-300">
                    {post.title}
                  </h2>

                  {post.categories && post.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.categories.map((category) => (
                        <span
                          key={category._id}
                          className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          {category.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
