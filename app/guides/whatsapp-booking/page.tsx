import type { Metadata } from 'next';
import { Callout } from '@/components/Callout';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Booking by WhatsApp (simulation)',
  description: 'Clients book by chatting. Today this is a simulation inside Zamu: nothing talks to WhatsApp yet.'
};

export default function WhatsappBooking() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Booking by WhatsApp</h1>
      <Callout kind="dev" title="Simulation">
        Nothing in the API talks to WhatsApp yet. The conversation, the rules and the bookings are real; the message
        channel is simulated, and replies are queued through the simulated messaging provider. A shop that switches this
        on today gets no real WhatsApp traffic. A provider decision and its documents are still needed.
      </Callout>
      <FeatureFacts
        status="Simulation. The conversation logic is built and tested; the WhatsApp connection is not."
        plans="Studio and Business (402 with plan and upgrade_to on Starter). A shop that falls back to Starter stops being answered and keeps its settings."
        notes="Money is never taken in a conversation: a service that needs a deposit is answered with the booking page link."
      />

      <h2>What the conversation does</h2>
      <p>
        A client picks a service, a person, a day and a time, gives a name and confirms. They can cancel or move a
        booking by its code if the phone matches. It understands English and Kiswahili keywords, and STOP or ACHA opts
        the number out. The same rules as the booking page apply: free times, deposits, and six bookings an hour per
        phone. A sender is answered about 40 times an hour; beyond that nothing is sent back.
      </p>

      <h2>Read and set the channel</h2>
      <p>One number belongs to one shop (409 if another shop has it). The number is a Kenyan mobile in 07xx form.</p>
      <OpExample id="getWhatsappBooking" response="200" />
      <OpExample id="saveWhatsappBooking" response="200" />

      <h2>Try a conversation without WhatsApp</h2>
      <p>
        The replay runs messages through the real conversation and returns the replies in <code>transcript</code>. It{' '}
        <strong>makes real bookings</strong> for that number, so cancel them afterwards. It answers 404 on a production
        deployment.
      </p>
      <OpExample id="replayWhatsappConversation" response="200" />
    </div>
  );
}
