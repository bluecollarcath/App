import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Screen } from '../components/Screen'

/**
 * Privacy Policy and Terms of Use. Both stores require them, linked from the app and the store listing
 * (https://<your address>/privacy and /terms). Set VITE_SUPPORT_EMAIL, and have them reviewed before launch.
 */
const SUPPORT_EMAIL = (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) || null
const UPDATED = 'December 9, 2026'

function Contact() {
  return SUPPORT_EMAIL ? (
    <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-emerald underline">
      {SUPPORT_EMAIL}
    </a>
  ) : (
    <span>the support address listed on our app store page</span>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Doc({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Screen title={title} back="/me">
      <div className="space-y-5 text-sm leading-relaxed">
        <p className="text-ink-soft">Last updated {UPDATED}</p>
        {children}
      </div>
    </Screen>
  )
}

export function Privacy() {
  return (
    <Doc title="Privacy Policy">
      <p>
        Ridges teaches personal finance. It never asks for your bank, card, or credit details, and it doesn’t sell
        your data or show ads.
      </p>
      <Section title="What we collect">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Without an account:</strong> nothing. Your lesson progress and readiness result stay on your
            device.
          </li>
          <li>
            <strong>With an account:</strong> your email address, a scrambled (hashed) version of your password, and
            your learning progress — which lessons you finished, your quiz scores, and your readiness result — so it
            can follow you to other devices.
          </li>
          <li>
            <strong>If you subscribe:</strong> whether your subscription is active and when it renews. Payment details
            are handled entirely by Apple, Google, or Stripe; we never see your card number.
          </li>
          <li>
            Numbers you type into the calculators stay on your device and are never sent to us.
          </li>
        </ul>
      </Section>
      <Section title="How we use it">
        <p>
          Only to run Ridges: to sign you in, sync your progress, unlock Premium, and send account emails you ask for
          (email verification and password resets). We don’t send marketing email, and we don’t use advertising or
          tracking tools.
        </p>
      </Section>
      <Section title="Who else handles it">
        <ul className="list-disc space-y-1 pl-5">
          <li>Our hosting provider stores the account database.</li>
          <li>RevenueCat records subscription status, linked to an account ID (not your email).</li>
          <li>Apple, Google, or Stripe process payments under their own privacy policies.</li>
          <li>Our email provider delivers verification and password-reset emails.</li>
        </ul>
        <p>Each may use the data only to provide their service to us.</p>
      </Section>
      <Section title="Keeping and deleting it">
        <p>
          We keep your account until you delete it. You can delete it any time in the app under{' '}
          <Link to="/account/delete" className="font-medium text-emerald underline">
            Me → Delete account
          </Link>
          , which permanently erases your email, password, and progress from our servers and removes your record from
          RevenueCat. Purchase records that Apple, Google, or Stripe must keep by law stay with them.
        </p>
      </Section>
      <Section title="Your rights">
        <p>
          You can see your account by signing in, and you can delete it as described above. To correct your email, or
          to use an access, correction, or deletion right under a privacy law where you live, email <Contact />. We
          don’t sell personal information.
        </p>
      </Section>
      <Section title="Children">
        <p>Ridges is meant for adults and isn’t directed at children under 13.</p>
      </Section>
      <Section title="Changes and contact">
        <p>
          If this policy changes, we’ll update the date above. Questions or requests: <Contact />.
        </p>
      </Section>
    </Doc>
  )
}

export function Terms() {
  return (
    <Doc title="Terms of Use">
      <p>By using Ridges you agree to these terms.</p>
      <Section title="Education, not advice">
        <p>
          Ridges is educational. Nothing in it is financial, investment, tax, or legal advice, or a recommendation to
          open, use, or close any account. Rates, rules, and limits change, and every situation is different. Check
          with your card issuer, lender, or a licensed professional before acting. You’re responsible for your own
          financial decisions.
        </p>
      </Section>
      <Section title="Your account">
        <p>
          Keep your password private; you’re responsible for activity on your account. Don’t misuse Ridges, try to
          break it, or copy and redistribute its content.
        </p>
      </Section>
      <Section title="Premium subscriptions">
        <ul className="list-disc space-y-1 pl-5">
          <li>Premium is an auto-renewing subscription. The price and billing period are shown before you buy.</li>
          <li>
            Bought in the iPhone app: billed to your Apple account. Bought in the Android app: billed to your Google
            Play account. Bought on the web: billed by card through Stripe.
          </li>
          <li>
            It renews automatically unless you cancel at least 24 hours before the current period ends. Cancel in your
            App Store or Google Play subscription settings, or for web purchases from the Premium page.
          </li>
          <li>
            Web purchases: cancel any time and keep Premium until the end of the period you paid for. If you were charged
            and didn’t mean to be, email us within 7 days of the charge for a full refund. iPhone and Android purchases
            are refunded by Apple or Google under their policies.
          </li>
          <li>Deleting your account does not cancel a subscription; cancel it first.</li>
        </ul>
        <p>
          iPhone purchases are also covered by{' '}
          <a
            href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-emerald underline"
          >
            Apple’s standard end-user license agreement
          </a>
          .
        </p>
      </Section>
      <Section title="No warranty">
        <p>
          Ridges is provided “as is.” We work to keep it accurate, but we don’t guarantee it’s complete, current, or
          error-free. To the extent the law allows, we aren’t liable for losses arising from your use of it, and our
          total liability is limited to what you paid us in the past 12 months.
        </p>
      </Section>
      <Section title="If we disagree">
        <p>
          These terms are governed by the laws of the United States. If a court finds one part unenforceable, the rest
          still applies.
        </p>
      </Section>
      <Section title="Changes and contact">
        <p>
          We may update these terms; the date above shows the latest version, and continuing to use Ridges means you
          accept it. We may suspend accounts that break these terms. Questions: <Contact />.
        </p>
      </Section>
    </Doc>
  )
}
