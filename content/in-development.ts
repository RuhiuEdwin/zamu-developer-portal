// Operations whose real effect depends on the payments provider (Tefo) or the messaging provider (Senami).
// Both ports are simulations until the providers' API documents arrive (decision D55 in the API repo),
// so these are documented but marked "in development". File uploads need object storage (DigitalOcean Spaces)
// connected on the deployment; the code is built, but a deployment without it answers 503 setup_required.
// Every id here is checked against the spec in tests.

export const IN_DEVELOPMENT: Record<string, string> = {
  createPublicBooking:
    'A service with a deposit answers 503 setup_required until the payments provider is connected. Bookings without a deposit work.',
  updatePublicBooking: 'Refunding a deposit on cancel depends on the payments provider.',
  startStk: 'The M-Pesa prompt is sent through the payments provider (Tefo), which is a simulation today.',
  getStkStatus: 'Reads the state a provider callback wrote. Callbacks are not live until the provider is connected.',
  refundShopPayment: 'The reversal goes through the payments provider, which is a simulation today.',
  darajaStkResult: 'Callback route for the payments provider. Not live until the provider is connected.',
  darajaC2bValidation: 'Callback route for the payments provider. Not live until the provider is connected.',
  darajaC2bConfirmation: 'Callback route for the payments provider. Not live until the provider is connected.',
  darajaB2cResult: 'Callback route for the payments provider. Not live until the provider is connected.',
  darajaB2cTimeout: 'Callback route for the payments provider. Not live until the provider is connected.',
  darajaReversal: 'Callback route for the payments provider. Not live until the provider is connected.',
  messageStatus: 'Delivery reports come from the messaging provider (Senami), which is a simulation today.',
  requestOtp:
    'Sign-in codes are sent through the messaging provider, which is a simulation today: codes do not leave the server yet.',
  bookingAction:
    'Refunding a paid completed booking starts an M-Pesa reversal, which depends on the payments provider. It answers 503 setup_required until that is connected.',
  askImpersonationConsent: 'Answers 503 setup_required while no messaging provider is connected.',
  uploadShopLogo:
    'Built, but a deployment without file storage (DigitalOcean Spaces) answers 503 setup_required. Not a simulation: it needs the storage connected.',
  uploadVerificationDocument:
    'Built, but a deployment without file storage (DigitalOcean Spaces) answers 503 setup_required. Not a simulation: it needs the storage connected.',
  getVerificationDocumentUrl:
    'Built, but a deployment without file storage (DigitalOcean Spaces) answers 503 setup_required. Not a simulation: it needs the storage connected.',
  signUpShop: 'Sign-up codes are sent through the messaging provider, which is a simulation today.'
};
