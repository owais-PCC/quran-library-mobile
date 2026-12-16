import InfoPage, { Contact } from "@/components/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy">
      <p><em>Effective and last updated: 16 December 2026</em></p>
      <p>This policy covers the Quran Library app. The app uses Quran Foundation APIs and content (Quran.com). It is not an official Quran Foundation app.</p>

      <h2>Without an account</h2>
      <p>You can use the app without signing in. Your settings, last reading position and downloads are stored on your device. We do not receive them. The app has no advertising and no analytics, and we do not sell data.</p>

      <h2>If you sign in with Google</h2>
      <p>Signing in is optional. We use Google Firebase to sign you in and to keep your settings across devices. We store:</p>
      <ul>
        <li>your account ID, name, email address and profile photo link, from Google;</li>
        <li>your language, reciter, translation and tafsir choices;</li>
        <li>your last reading position (page, surah and time).</li>
      </ul>
      <p>Your reading position and choices can indicate your religious beliefs. We use them only to restore your settings and place. Do not sign in if you do not want them stored online. See Google&apos;s <a className="text-primary underline" href="https://policies.google.com/privacy">privacy policy</a> and <a className="text-primary underline" href="https://firebase.google.com/support/privacy">Firebase privacy information</a>. Google may process this data outside your country.</p>

      <h2>Internet requests</h2>
      <p>When you play audio, download content, or open text that is not yet on your device, the app requests it from these services. As with any website, they can see your IP address and what was requested. The app does not attach your name or account to these requests.</p>
      <ul>
        <li>Quran Foundation: api.quran.com, verses.quran.com, audio.qurancdn.com</li>
        <li>quranicaudio.com and everyayah.com (recitations)</li>
        <li>GitHub (translation and tafsir downloads)</li>
      </ul>

      <h2>Keeping and deleting data</h2>
      <p>Data on your device is removed when you delete the download in Settings, clear the app&apos;s storage, or uninstall the app. Synced account data is kept while your account exists. To get a copy, correct it, or delete your account and its data, email <Contact />. We will delete it within 30 days.</p>

      <h2>Children</h2>
      <p>Signing in is not intended for children under 13, and we do not knowingly collect their data. If a child has signed in, contact us and we will delete the account.</p>

      <h2>Changes and contact</h2>
      <p>We will update this page, and its date, when the policy changes. Questions: <Contact />. We reply within 30 days.</p>
    </InfoPage>
  );
}
