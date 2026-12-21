import { randomInt } from "node:crypto";
import Image from "next/image";
import { shouldBypassImageOptimization } from "@/lib/image-optimization";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { InstagramIcon } from "@hugeicons/core-free-icons";
import { DollarSign, MapPin, Phone, Star, Globe, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { fetchPublishedEstablishmentBySlug, fetchPublishedEstablishments } from "@/lib/establishments-public";
import { createClient } from "@/lib/supabase/server";
import { Gallery } from "@/components/ui/Gallery";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { AdCarousel } from "@/app/(pages)/blog/[slug]/AdCarousel";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function formatRating(value: number | null) {
  if (value === null || Number.isNaN(value)) {
    return "Sem avaliação";
  }

  return value.toFixed(1);
}

function formatDynamicPhone(value: string | null) {
  if (!value) {
    return "Telefone não informado";
  }

  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (!digits) {
    return "Telefone não informado";
  }

  if (digits.length <= 2) {
    return `(${digits}`;
  }

  if (digits.length <= 10) {
    if (digits.length <= 6) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  } else {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
}

function getRelation<T>(relation: T | T[] | null | undefined): T | null {
  if (!relation) return null;
  if (Array.isArray(relation)) return relation[0] ?? null;
  return relation as T;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const establishment = await fetchPublishedEstablishmentBySlug(slug);

  if (!establishment) {
    return { title: "Estabelecimento não encontrado | Menu Zona Norte" };
  }

  const title = `${establishment.name} | Menu Zona Norte`;
  const description =
    establishment.short_description ?? establishment.description ?? undefined;
  const imageUrl = establishment.image_cover_url ?? "/images/hero-restaurantes.png";
  const canonical = `https://www.menuzonanorte.com.br/local/${establishment.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: "Menu Zona Norte",
      locale: "pt_BR",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: establishment.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}


export default async function LocalDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const [establishment, advertisementResult] = await Promise.all([
    fetchPublishedEstablishmentBySlug(slug),
    supabase
      .from("blog_advertisements")
      .select("id, title, image_url, target_url")
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .limit(30),
  ]);

  if (!establishment) {
    notFound();
  }

  if (advertisementResult.error) {
    throw new Error(`Não foi possível carregar os anúncios do site: ${advertisementResult.error.message}`);
  }

  const category = getRelation(establishment.categories);
  const neighborhood = getRelation(establishment.neighborhoods);

  const categorySlug = category?.slug ?? "restaurantes";
  const related = (await fetchPublishedEstablishments({
    categorySlug,
    limit: 24,
    sort: "random",
  }))
    .filter((item) => item.slug !== establishment.slug)
    .slice(0, 3);

  const advertisements = [...(advertisementResult.data ?? [])];
  for (let index = advertisements.length - 1; index > 0; index -= 1) {
    const randomIndex = randomInt(index + 1);
    [advertisements[index], advertisements[randomIndex]] = [
      advertisements[randomIndex],
      advertisements[index],
    ];
  }

  const imageSrc = establishment.image_cover_url ?? "/images/hero-restaurantes.png";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: establishment.name,
    image: imageSrc,
    "@id": `https://www.menuzonanorte.com.br/local/${establishment.slug}`,
    url: `https://www.menuzonanorte.com.br/local/${establishment.slug}`,
    telephone: establishment.phone || establishment.whatsapp || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: establishment.address || undefined,
      addressLocality: "São Paulo",
      addressRegion: "SP",
      addressCountry: "BR",
    },
    geo:
      establishment.latitude && establishment.longitude
        ? {
          "@type": "GeoCoordinates",
          latitude: establishment.latitude,
          longitude: establishment.longitude,
        }
        : undefined,
    aggregateRating: establishment.rating
      ? {
        "@type": "AggregateRating",
        ratingValue: establishment.rating,
        ratingCount: 1,
      }
      : undefined,
    servesCuisine: category?.name || undefined,
    priceRange: establishment.price_range || undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="min-h-screen bg-[#faf8f5] text-on-surface">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src={imageSrc}
              alt={establishment.name}
              fill
              sizes="100vw"
              unoptimized={shouldBypassImageOptimization(establishment.image_cover_url)}
              className="object-cover object-center"
              priority
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          </div>

          <div className="relative mx-auto flex min-h-160 max-w-300 flex-col justify-between px-6 py-20 md:px-10 lg:px-12">
            <div className="mt-16 max-w-4xl text-white">
              <span className="inline-flex rounded-full bg-[rgb(148_53_21)] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white">
                {category?.name ?? "Estabelecimento"}
              </span>

              <h1 className="mt-6 font-serif text-4xl leading-tight md:text-5xl lg:text-6xl">
                {establishment.name}
              </h1>
              <p className="mt-6 max-w-3xl text-sm leading-7 text-white/85 md:text-base">
                {establishment.short_description ?? establishment.description ?? "Estabelecimento publicado pelo painel administrativo do Menu ZN."}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-white/85">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
                  <MapPin size={16} />
                  {neighborhood?.name ?? "Bairro não informado"}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
                  <Star size={16} />
                  {formatRating(establishment.rating)}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
                  {establishment.price_range ? (
                    <>
                      <DollarSign size={16} />
                      {establishment.price_range}
                    </>
                  ) : (
                    <>
                      <DollarSign size={16} />
                      Sob consulta
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </section>

        {advertisements.length > 0 ? (
          <div className="mx-auto mt-8 max-w-300 px-6 md:px-10 lg:px-12">
            <AdCarousel advertisements={advertisements} placement="hero" />
          </div>
        ) : null}

        <section className="mx-auto max-w-300 px-6 py-14 md:px-10 lg:px-12 lg:py-18">
          <div className="grid gap-6">
            <article className="rounded-[28px] border border-outline/20 bg-white p-8 text-center shadow-sm md:text-left">
              <h3 className="font-serif text-2xl">Contato</h3>
              <div className="mt-5 grid gap-6">
                <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 md:justify-between">
                  <div className="flex items-center gap-3 text-sm text-on-surface/75">
                    <MapPin size={16} />
                    <span>{establishment.address ?? "Endereço não informado"}</span>
                  </div>
                  <a
                    href={`tel:${establishment.phone}`}
                    className="flex items-center gap-3 text-sm text-on-surface/75 transition-colors hover:text-primary"
                  >
                    <Phone size={16} />
                    <span>{formatDynamicPhone(establishment.phone)}</span>
                  </a>
                  {establishment.price_range && (
                    <div className="flex items-center gap-3 text-sm text-on-surface/75">
                      <DollarSign size={16} />
                      <span>Faixa de preço: {establishment.price_range}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-4">                  
                  {establishment.whatsapp ? (
                    <a href={`https://wa.me/${establishment.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Olá! Encontrei vocês no Menu ZN e gostaria de obter mais informações.")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:opacity-90">
                      <MessageCircle size={14} />
                      Reservas
                    </a>
                  ) : null}
                  {establishment.website_url ? (
                    <a href={establishment.website_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-outline/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition hover:bg-[#f3efe8]">
                      <Globe size={14} />
                      Site
                    </a>
                  ) : null}
                  {establishment.instagram_url ? (
                    <a href={establishment.instagram_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-outline/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition hover:bg-[#f3efe8]">
                      <HugeiconsIcon icon={InstagramIcon} size={14} />
                      Instagram
                    </a>
                  ) : null}
                </div>
              </div>
            </article>

            <article className="rounded-[28px] border border-outline/20 bg-white p-8 shadow-sm">
              <h2 className="font-serif text-2xl">Sobre o local</h2>
              <p className="mt-4 text-[17px] leading-8 text-on-surface/90 whitespace-pre-line">
                {establishment.description ?? establishment.short_description ?? "Conteúdo em atualização."}
              </p>
            </article>

            <div className="rounded-[28px] border border-outline/20 bg-white p-8 text-center shadow-sm md:text-left">
              <h3 className="font-serif text-2xl">Resumo</h3>
              <dl className="mx-auto mt-5 max-w-md space-y-4 text-sm text-on-surface/75">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-on-surface/55">Categoria</dt>
                  <dd className="font-medium">{category?.name ?? "-"}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-on-surface/55">Bairro</dt>
                  <dd className="font-medium">{neighborhood?.name ?? "-"}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-on-surface/55">Avaliação</dt>
                  <dd className="font-medium">{formatRating(establishment.rating)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-on-surface/55">iFood</dt>
                  <dd className="font-medium">{establishment.has_ifood ? "Sim" : "Não"}</dd>
                </div>
              </dl>
            </div>

            {establishment.images && establishment.images.length > 0 && (
              <div>
                <Gallery images={establishment.images} establishmentName={establishment.name} />
              </div>
            )}

            {establishment.has_plan && establishment.address && (
              <div>
                <MapEmbed address={establishment.address} establishmentName={establishment.name} />
              </div>
            )}
          </div>
        </section>

        {related.length > 0 ? (
          <section className="bg-[#f6f2eb] py-16 md:py-20">
            <div className="mx-auto max-w-300 px-6 md:px-10 lg:px-12">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl md:text-3xl">Mais da mesma categoria</h2>
                  <p className="mt-1 text-sm text-on-surface/65">Outros locais publicados no painel administrativo.</p>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                {related.map((item) => (
                  <Link key={item.id} href={`/local/${item.slug}`} className="group overflow-hidden rounded-[26px] border border-outline/20 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="relative aspect-4/3 overflow-hidden">
                      <Image
                        src={item.image_cover_url ?? "/images/hero-restaurantes.png"}
                        alt={item.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        unoptimized={shouldBypassImageOptimization(item.image_cover_url)}
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="space-y-3 p-6">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[rgb(148_53_21)]">
                        {getRelation(item.categories)?.name ?? "Estabelecimento"}
                      </p>
                      <h3 className="font-serif text-xl leading-snug text-on-surface transition group-hover:text-[rgb(148_53_21)]">
                        {item.name}
                      </h3>
                      <p className="text-sm leading-7 text-on-surface/70 line-clamp-3">
                        {item.short_description ?? "Conteúdo do Menu ZN."}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}
