import type { Metadata } from 'next';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'No-show protection',
  description:
    'No-show counts and flags on every plan; a deposit policy for first-time and flagged clients on Studio and Business.'
};

export default function NoShowProtection() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>No-show protection</h1>
      <p className="lead">
        Zamu counts each client&apos;s no-shows. A shop can flag a client by hand, and on Studio and Business can ask
        first-time or flagged clients for a deposit.
      </p>
      <FeatureFacts
        status="Built in the API."
        plans={
          <>
            Counting and flagging by hand: every plan. The policy (<code>saveNoShowPolicy</code>): Studio and Business,
            402 with <code>upgrade_to: Studio</code> on Starter.
          </>
        }
        notes={
          <>
            The <code>fee_note</code> is words shown to the client. Nothing is ever charged for a no-show. The policy
            applies to online bookings only, only while the shop can take deposits, and only ever raises a deposit.
          </>
        }
      />

      <h2>Read and set the policy</h2>
      <p>
        You can ask a deposit of first-time clients, of flagged clients, or both, and flag a client automatically after
        1 to 20 no-shows. Turning a deposit rule on needs <code>deposit_ksh</code> above 0.
      </p>
      <OpExample id="saveNoShowPolicy" response="200" />

      <h2>Flag a client by hand</h2>
      <p>
        A flag set by hand is never lifted by the count. An automatic flag lifts when an undone no-show takes the count
        back under the line.
      </p>
      <OpExample id="setClientFlag" response="200" />

      <h2>Why a deposit was asked</h2>
      <p>
        A booking says why in <code>depositReason</code> on the public side and <code>deposit_reason</code> on the shop
        side: <code>service</code>, <code>first_time</code> or <code>flagged</code>. There is no lookup that tells
        anyone whether a phone number will be asked for a deposit: that would reveal a client&apos;s history.
      </p>
    </div>
  );
}
