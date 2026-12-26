import type { Metadata } from 'next';
import { FeatureFacts } from '@/components/FeatureFacts';
import { OpExample } from '@/components/OpExample';

export const metadata: Metadata = {
  title: 'Templates',
  description: 'Set a shop up from a starting preset: services, intake questions, hours and defaults.'
};

export default function Templates() {
  return (
    <div className="prose">
      <p className="eyebrow">Guide</p>
      <h1>Templates</h1>
      <p className="lead">
        Six starting setups: salon, barber, clinic_lite, consultancy, law and spa. Each brings services priced in KSh
        (with Kiswahili names), intake questions, opening hours and defaults for no-shows and reminders.
      </p>
      <FeatureFacts
        status="Built in the API."
        plans={
          <>
            Listing: every member on every plan. Applying: the owner only. On Starter the no-show policy part is skipped
            and reminder settings fall back to what the plan allows.
          </>
        }
        notes={
          <>
            No preset sets a deposit. <code>clinic_lite</code> is booking only: it holds no medical records.
          </>
        }
      />

      <h2>List the presets</h2>
      <p>
        The list takes <code>limit</code> and <code>cursor</code> like every list (default 50, at most 200). There are
        six presets, so one page holds them all, but follow <code>next_cursor</code> until it is <code>null</code> in
        case more are added.
      </p>
      <OpExample id="listTemplates" response="200" />

      <h2>Apply one</h2>
      <p>
        Applying twice changes nothing the second time. A service with the same name (in either language) is left alone
        unless <code>overwrite</code> is true. Hours, policy and reminders are applied only when the shop has none.
        Nothing is deleted. The answer lists what was done and what was skipped, with a reason such as{' '}
        <code>plan_limit</code> or <code>already_set</code>.
      </p>
      <OpExample id="applyTemplate" response="200" />
    </div>
  );
}
