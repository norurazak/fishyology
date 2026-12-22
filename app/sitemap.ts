import { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/mdx';
import { getTripPackages, getTripsUpdated } from '@/lib/trips';

export default function sitemap(): MetadataRoute.Sitemap {
  // 1. Updated to your official master domain (added www.)
  const baseUrl = 'https://www.fishyology.org';

  // 2. Fetch all your dynamic MDX journal entries
  const posts = getAllPosts();
  
  // 3. Map those posts into the format Google expects
  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.frontmatter.updated || post.frontmatter.date), // Uses the exact date from your MDX!
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // The homepage and the journal list change whenever a post is published.
  const latestPost = postUrls.reduce<Date | undefined>(
    (latest, post) => (!latest || post.lastModified > latest ? post.lastModified : latest),
    undefined,
  );

  // Trip pages that aren't live yet are noindexed, so they stay out of the sitemap too.
  const tripsUpdated = getTripsUpdated();
  const tripUrls = getTripPackages()
    .filter((trip) => !trip.comingSoon)
    .map((trip) => ({
      url: `${baseUrl}/trips/${trip.slug}`,
      lastModified: tripsUpdated,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    }));

  // 4. Define your core static routes
  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: latestPost,
      changeFrequency: 'weekly' as const,
      priority: 1.0, // Home page gets the highest priority
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/trips`,
      lastModified: tripsUpdated,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: latestPost,
      changeFrequency: 'daily' as const, // Daily because you might add new posts frequently
      priority: 0.9,
    },
    {
      url: `${baseUrl}/resources`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/shimano`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/daiwa`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/abu-garcia`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/okuma`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/penn`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/quantum`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/pflueger`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/van-staal`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/lews`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/13-fishing`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/toadfish`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/seviin`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/spinning-reel-guide/irt`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/shimano`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/daiwa`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/abu-garcia`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/okuma`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/pflueger`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/quantum`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/13-fishing`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/lews`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/ark`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/bass-pro-shops`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/bates`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/haibo`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/handing`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/kastking`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/megabass`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/piscifun`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/seahawk`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/baitcasting-reel-guide/tailwalk`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/shimano`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/daiwa`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/abu-garcia`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/penn`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/okuma`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/accurate`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/alutecnos`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/avet`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/everol`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/fin-nor`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/maxel`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/oceans-legacy`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/overhead-reel-guide/studio-ocean-mark`,
      lastModified: new Date('2026-12-19'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/resources/electric-reel-guide`,
      lastModified: new Date('2026-12-22'),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
  ];

  // 5. Combine them all together and return
  return [...staticRoutes, ...tripUrls, ...postUrls];
}
