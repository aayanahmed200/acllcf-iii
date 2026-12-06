export const dynamic = 'force-static';

export default function sitemap() {
  const base = 'https://acllcf.vercel.app';
  const routes = [
    '',
    '/about',
    '/wings',
    '/programme',
    '/register',
    '/leaderboard',
    '/category-points',
    '/results',
    '/gallery',
    '/contact',
    '/privacy',
    '/terms'
  ];
  const lastModified = new Date('2026-12-05');

  return routes.map(route => ({
    url: `${base}${route}`,
    lastModified,
    changeFrequency: route === '' || route === '/leaderboard' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.7
  }));
}
