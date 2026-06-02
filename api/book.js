// Stub — returns mock confirmation now.
// Real implementation: call Square CreateBooking API.
// Requires seller-level OAuth + Appointments Plus/Premium plan.
//
// import { Client, Environment } from 'square';
// const squareClient = new Client({ accessToken: process.env.SQUARE_ACCESS_TOKEN, environment: Environment.Production });
// import { Resend } from 'resend';
// const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { date, time, players, transport, name, email } = req.body ?? {};

  if (!date || !time) {
    return res.status(400).json({ error: 'Date and time are required.' });
  }

  // ── Real Square CreateBooking call (commented in for production) ─────────
  // const booking = await squareClient.bookings.createBooking({
  //   booking: {
  //     startAt: toSquareTimestamp(date, time),
  //     locationId: process.env.SQUARE_LOCATION_ID,
  //     appointmentSegments: [{
  //       serviceVariationId: process.env.SQUARE_SERVICE_VARIATION_ID,
  //       teamMemberId: process.env.SQUARE_TEAM_MEMBER_ID,
  //       durationMinutes: 120,
  //     }],
  //     customerNote: `Players: ${players}, Transport: ${transport}`,
  //   },
  // });
  // const confirmationId = booking.result.booking.id;
  // ────────────────────────────────────────────────────────────────────────

  // ── Confirmation email (real Resend call — works in production today) ────
  // if (email && name) {
  //   await resend.emails.send({
  //     from: process.env.FROM_ADDRESS,
  //     to: email,
  //     subject: 'Tee Time Confirmed — Henderson Country Club',
  //     html: `<p>Hi ${name}, your tee time for ${date} at ${time} is confirmed. Confirmation: ${confirmationId}</p>`,
  //   });
  // }

  const mockConfirmationId = `HCC-${Date.now().toString(36).toUpperCase()}`;

  return res.status(200).json({
    ok: true,
    confirmationId: mockConfirmationId,
    date,
    time,
    players,
    transport,
  });
}
