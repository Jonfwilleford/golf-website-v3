// Stub — returns mock data now.
// Real implementation: call Square SearchAvailability API (seller-level OAuth required,
// Appointments Plus/Premium plan). Model tee times as a CatalogItemVariation "service."
//
// import { Client, Environment } from 'square';
// const squareClient = new Client({ accessToken: process.env.SQUARE_ACCESS_TOKEN, environment: Environment.Production });

const MOCK_SLOTS = [
  '7:00 AM','7:20 AM','7:40 AM','8:00 AM','8:20 AM','8:40 AM',
  '9:00 AM','9:20 AM','10:00 AM','10:40 AM','11:20 AM',
  '1:00 PM','1:40 PM','2:20 PM','3:00 PM','4:00 PM',
];

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { date } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Valid date (YYYY-MM-DD) required.' });
  }

  // ── Real Square call (commented in for production) ──────────────────────
  // const response = await squareClient.bookings.searchAvailability({
  //   query: {
  //     filter: {
  //       startAtRange: { startAt: `${date}T07:00:00-06:00`, endAt: `${date}T17:00:00-06:00` },
  //       segmentFilters: [{ serviceVariationId: process.env.SQUARE_SERVICE_VARIATION_ID }],
  //     },
  //   },
  // });
  // const slots = response.result.availabilities.map(a => formatTime(a.startAt));
  // return res.status(200).json({ date, slots });
  // ────────────────────────────────────────────────────────────────────────

  return res.status(200).json({ date, slots: MOCK_SLOTS });
}
