const origin = 'https://lucaliu1313.github.io';
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Cache-Control': 'no-store'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const isVisit = request.method === 'POST' && url.pathname === '/visit';
    const isRead = request.method === 'GET' && url.pathname === '/stats';
    if ((!isVisit && !isRead) || request.headers.get('Origin') !== origin) {
      return new Response(null, { status: 403 });
    }

    const country = request.cf?.country;
    const region = /^[A-Z]{2}$/.test(country) && country !== 'XX' && country !== 'T1'
      ? country : '';
    const first = url.searchParams.get('new') === '1' ? 1 : 0;

    try {
      const statements = [];
      if (isVisit) {
        statements.push(env.DB.prepare(`INSERT INTO traffic (day, region, visitors, views)
          VALUES (date('now'), ?, ?, 1)
          ON CONFLICT(day, region) DO UPDATE SET
            views = views + 1, visitors = visitors + excluded.visitors`).bind(region, first));
      }
      statements.push(
        env.DB.prepare(`SELECT COALESCE(SUM(visitors), 0) AS visitors,
          COALESCE(SUM(views), 0) AS views,
          COUNT(DISTINCT NULLIF(region, '')) AS regions FROM traffic`),
        env.DB.prepare(`SELECT DISTINCT region FROM traffic
          WHERE region <> '' AND views > 0 ORDER BY region`)
      );
      const results = await env.DB.batch(statements);
      return Response.json({
        ...results.at(-2).results[0],
        regionCodes: results.at(-1).results.map(row => row.region)
      }, { headers });
    } catch {
      return new Response(null, { status: 503, headers });
    }
  }
};
