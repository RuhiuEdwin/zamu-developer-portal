// Operations whose real effect depends on the payments provider (Tefo) or the messaging provider (Senami).
// Both ports are simulations until the providers' API documents arrive (decision D55 in the API repo),
// so these are documented but marked "in development". File uploads need object storage (DigitalOcean Spaces)
// connected on the deployment; the code is built, but a deployment without it answers 503 setup_required.
// Every id here is checked against the published spec in tests, so an id that is hidden or renamed fails the build.

export const IN_DEVELOPMENT: Record<string, string> = {
  createPublicBooking:
    'A service with a deposit answers 503 setup_required until the payments provider is connected. Bookings without a deposit work.',
  updatePublicBooking: 'Refunding a deposit on cancel depends on the payments provider.',
  startStk: 'The M-Pesa prompt is sent through the payments provider (Tefo), which is a simulation today.',
  getStkStatus: 'Reads the state a provider callback wrote. Callbacks are not live until the provider is connected.',
  refundShopPayment: 'The reversal goes through the payments provider, which is a simulation today.',
  requestOtp:
    'Sign-in codes are sent through the messaging provider, which is a simulation today: codes do not leave the server yet.',
  bookingAction:
    'Refunding a paid completed booking starts an M-Pesa reversal, which depends on the payments provider. It answers 503 setup_required until that is connected.',
  uploadShopLogo:
    'Built, but a deployment without file storage (DigitalOcean Spaces) answers 503 setup_required. Not a simulation: it needs the storage connected.',
  uploadVerificationDocument:
    'Built, but a deployment without file storage (DigitalOcean Spaces) answers 503 setup_required. Not a simulation: it needs the storage connected.',
  signUpShop: 'Sign-up codes are sent through the messaging provider, which is a simulation today.',
  getWhatsappBooking: 'Booking by WhatsApp is a simulation: nothing in the API talks to WhatsApp yet. See the guide.',
  saveWhatsappBooking:
    'Booking by WhatsApp is a simulation: switching it on registers a number inside Zamu only. Nothing talks to WhatsApp yet.',
  replayWhatsappConversation:
    'A test tool for the simulation. It makes real bookings, and it answers 404 on a production deployment.',
  joinPublicWaitlist: 'The offer message goes through the messaging provider, which is a simulation today.',
  claimPublicWaitlistOffer:
    'A claim that needs a deposit sends an M-Pesa prompt through the payments provider, which is a simulation today.',
  createBookingSeries: 'The series confirmation goes through the messaging provider, which is a simulation today.'
};
