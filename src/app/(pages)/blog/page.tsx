import Image from "next/image";
import { shouldBypassImageOptimization } from "@/lib/image-optimization";
import Link from "next/link";
import { ArrowRight, ChevronDown, Eye, Search } from "lucide-react";
import type { Metadata } from "next";
import { formatViewCount } from "@/lib/blog-format";
import { fetchBlogCategoryOptions, fetchPublishedBlogPosts, fetchPublishedBlogTags, type BlogCategoryRelation } from "@/lib/blog-public";

export const metadata: Metadata = {
  title: "Blog | Menu Zona Norte — Gastronomia e Guias da Zona Norte SP",
  description:
    "Histórias, guias e descobertas da gastronomia da Zona Norte de São Paulo. Matérias editoriais, dicas de restaurantes e bastidores publicados pelo time do Menu ZN.",
  openGraph: {
    title: "Blog | Menu Zona Norte — Gastronomia e Guias da Zona Norte SP",
    description:
      "Histórias, guias e descobertas da gastronomia da Zona Norte de São Paulo. Matérias editoriais e dicas de restaurantes.",
    images: [
      {
        url: "/images/hero-blog-destaque.jpeg",
        width: 1200,
        height: 630,
        alt: "Blog Menu Zona Norte — Gastronomia e Guias da Zona Norte SP",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Menu Zona Norte — Gastronomia e Guias da Zona Norte SP",
    description:
      "Histórias, guias e descobertas da gastronomia da Zona Norte de São Paulo.",
    images: ["/images/hero-blog-destaque.jpeg"],
  },
};

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  category?: string;
  tag?: string;
  sort?: string;
};

function formatDate(value: string | null) {
  if (!value) {
    return "Data indisponível";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}

function getCategoryName(value: BlogCategoryRelation) {
  return Array.isArray(value) ? value[0]?.name : value?.name;
}

function buildQueryString(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "/blog";
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const category = (params.category ?? "").trim();
  const tag = (params.tag ?? "").trim();
  const sort = params.sort === "oldest" ? "oldest" : "recent";

  const [posts, categories, tags] = await Promise.all([
    fetchPublishedBlogPosts({ search: query, category, tag, limit: 40 }),
    fetchBlogCategoryOptions(),
    fetchPublishedBlogTags(),
  ]);

  const orderedPosts = sort === "oldest" ? [...posts].reverse() : posts;
  const listPosts = orderedPosts;
  const fallbackImage = "/images/hero-blog-destaque.png";

  return (
    <main className="min-h-screen bg-[#faf8f5] text-on-surface">
      <section className="relative overflow-hidden border-b border-outline/30 min-h-[70vh] flex flex-col justify-center">
        <div className="absolute inset-0">
          <Image
            src={fallbackImage}
            alt="Blog Menu ZN"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        <div className="relative z-10 pt-32 pb-10 px-6 md:px-10 lg:px-12 text-center max-w-4xl mx-auto flex flex-col items-center justify-center">
          <span className="inline-flex rounded-full bg-[rgb(148_53_21)] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-sm mb-6">
            Blog Menu ZN
          </span>
          <h1 className="font-serif text-5xl leading-tight md:text-6xl lg:text-7xl text-white">
            Histórias, guias e descobertas da Zona Norte
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/90 md:text-lg mx-auto">
            Acompanhe nossas matérias, guias e bastidores da gastronomia da Zona Norte com conteúdo publicado direto do painel administrativo.
          </p>
        </div>
      </section>

      <section className="border-b border-outline/20 bg-[#faf8f5]/90 backdrop-blur-md md:sticky md:top-0 md:z-30">
        <div className="mx-auto max-w-300 px-6 py-5 md:px-10 lg:px-12">
          <form method="get" className="grid gap-3 rounded-3xl border border-outline/40 bg-white p-4 shadow-sm md:grid-cols-[1fr_220px_180px_auto]">
            <label className="relative block">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/45" />
              <input
                type="text"
                name="q"
                defaultValue={query}
              placeholder="Buscar por título ou categoria"
                className="w-full rounded-2xl border border-outline/40 bg-[#faf8f5] py-3 pl-12 pr-4 text-sm outline-none transition focus:border-[rgb(148_53_21)]"
              />
            </label>

            {tag && <input type="hidden" name="tag" value={tag} />}

            <select
              name="category"
              defaultValue={category}
              className="w-full rounded-2xl border border-outline/40 bg-[#faf8f5] px-4 py-3 text-sm outline-none transition focus:border-[rgb(148_53_21)]"
            >
              <option value="">Todas as categorias</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              name="sort"
              defaultValue={sort}
              className="w-full rounded-2xl border border-outline/40 bg-[#faf8f5] px-4 py-3 text-sm outline-none transition focus:border-[rgb(148_53_21)]"
            >
              <option value="recent">Mais recentes</option>
              <option value="oldest">Mais antigos</option>
            </select>

            <div className="flex gap-2">
              <button type="submit" className="rounded-2xl bg-[rgb(148_53_21)] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:opacity-90">
                Filtrar
              </button>
              <Link href="/blog" className="rounded-2xl border border-outline/40 px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-on-surface transition hover:bg-[#f3efe8]">
                Limpar
              </Link>
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-300 px-6 py-14 md:px-10 lg:px-12 lg:py-18">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl md:text-3xl">Últimas publicações</h2>
            <p className="mt-1 text-sm text-on-surface/65">
              {orderedPosts.length} artigo{orderedPosts.length === 1 ? "" : "s"} publicado{orderedPosts.length === 1 ? "" : "s"}.
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold" aria-label="Filtrar artigos por tag">
            {tags.slice(0, 10).map((item) => (
              <Link
                key={item}
                href={buildQueryString({ q: query || undefined, category: category || undefined, tag: item, sort })}
                className={`no-underline transition hover:no-underline hover:text-[rgb(148_53_21)] ${tag === item ? "text-[rgb(148_53_21)]" : "text-on-surface/70"}`}
              >
                {item}
              </Link>
            ))}
            {tags.length > 10 && (
              <details className="group relative" open={Boolean(tag && tags.slice(10).includes(tag))}>
                <summary
                  aria-label="Mostrar mais tags"
                  title="Mostrar mais tags"
                  className="flex size-8 cursor-pointer list-none items-center justify-center rounded-full text-on-surface/70 transition hover:bg-[#f3efe8] hover:text-[rgb(148_53_21)] [&::-webkit-details-marker]:hidden"
                >
                  <ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="absolute right-0 top-full z-20 mt-2 flex max-w-[min(80vw,32rem)] flex-wrap gap-x-5 gap-y-3 rounded-2xl border border-outline/30 bg-white p-4 shadow-lg">
                  {tags.slice(10).map((item) => (
                    <Link
                      key={item}
                      href={buildQueryString({ q: query || undefined, category: category || undefined, tag: item, sort })}
                      className={`whitespace-nowrap no-underline transition hover:no-underline hover:text-[rgb(148_53_21)] ${tag === item ? "text-[rgb(148_53_21)]" : "text-on-surface/70"}`}
                    >
                      {item}
                    </Link>
                  ))}
                </div>
              </details>
            )}
          </nav>
        </div>

        {listPosts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listPosts.map((post, index) => {
              const isBigLeft = index % 6 === 0;
              const isBigRight = index % 6 === 3;
              const isBig = isBigLeft || isBigRight;
              const categoryName = getCategoryName(post.blog_categories);

              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className={`group overflow-hidden rounded-[28px] border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md flex ${
                    isBig ? "col-span-1 md:col-span-2 flex-col md:flex-row" : "col-span-1 flex-col"
                  } ${isBigRight ? "bg-[#2D2A26] border-transparent text-white" : "bg-white border-outline/20"}`}
                >
                  <div className={`relative overflow-hidden ${isBig ? "md:w-[55%] aspect-[4/3] md:aspect-auto" : "aspect-[4/3]"} ${isBigRight ? "md:order-2" : ""}`}>
                    <Image
                      src={post.cover_image_url ?? fallbackImage}
                      alt={post.title}
                      fill
                      sizes={isBig ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"}
                      unoptimized={shouldBypassImageOptimization(post.cover_image_url)}
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/45 via-black/0 to-transparent" />
                  </div>

                  <div className={`flex flex-col justify-center p-8 lg:p-10 ${isBig ? "md:w-[45%]" : "flex-1"} ${isBigRight ? "md:order-1" : ""}`}>
                    <div className={`flex items-center justify-between gap-4 text-[10px] font-bold uppercase tracking-[0.18em] ${isBigRight ? "text-[rgb(219_107_66)]" : "text-[rgb(148_53_21)]"}`}>
                      <span>{categoryName ?? "Artigo"}</span>
                      <span className="text-on-surface/50 font-medium">{formatDate(post.published_at)}</span>
                    </div>
                    <div className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold ${isBigRight ? "text-white/65" : "text-on-surface/55"}`}>
                      <Eye size={14} aria-hidden="true" />
                      {formatViewCount(post.view_count)}
                    </div>

                    <h3 className={`mt-4 font-serif text-3xl leading-tight transition ${isBigRight ? "group-hover:text-[rgb(219_107_66)]" : "group-hover:text-[rgb(148_53_21)]"}`}>
                      {post.title}
                    </h3>
                    <p className={`mt-4 line-clamp-3 text-sm leading-7 ${isBigRight ? "text-white/70" : "text-on-surface/70"}`}>
                      {post.excerpt ?? "Conteúdo publicado pelo time editorial do Menu ZN."}
                    </p>

                    <div className="mt-8 flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${isBigRight ? "text-white/80" : "text-[rgb(148_53_21)]"}`}>
                        Ler Mais
                      </span>
                      <ArrowRight size={14} className={isBigRight ? "text-white/80" : "text-[rgb(148_53_21)]"} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[28px] border border-outline/30 bg-white p-10 text-center shadow-sm">
            <h3 className="font-serif text-2xl text-on-surface">Nenhuma publicação encontrada</h3>
            <p className="mt-3 text-sm leading-7 text-on-surface/65">
              Ajuste a busca ou selecione outra categoria para encontrar matérias publicadas.
            </p>
            <div className="mt-6">
              <Link href="/blog" className="rounded-full bg-[rgb(148_53_21)] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:opacity-90">
                Ver tudo
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
