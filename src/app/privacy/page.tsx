import InfoPage, { Contact } from "@/components/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy">
      <p><em>Effective and last updated: 31 December 2026</em></p>
      <p>This policy covers the Quran Library app, published by Tezz Technologies. The app uses Quran Foundation APIs and content (Quran.com). It is not an official Quran Foundation app.</p>

      <h2>Your data</h2>
      <p>The app has no accounts, advertising or analytics. Your settings, last reading position and downloads are stored on your device. We do not receive them.</p>

      <h2>Internet requests</h2>
      <p>When you play audio, download content, or open text that is not yet on your device, the app requests it from these services. As with any website, they can see your IP address and what was requested. The app sends no name or account with them.</p>
      <ul>
        <li>Quran Foundation: api.quran.com (translations and tafsirs you download), verses.quran.com, audio.qurancdn.com</li>
        <li>quranicaudio.com and everyayah.com (recitations)</li>
      </ul>

      <h2>Keeping downloads current</h2>
      <p>Translations and tafsirs you download keep working offline. Whenever your device is online and a copy is more than a week old, the app quietly refreshes it from Quran.com, so please connect now and then.</p>

      <h2>Deleting data</h2>
      <p>Delete downloads in Settings, or remove everything by clearing the app&apos;s storage or uninstalling it.</p>

      <h2>Changes and contact</h2>
      <p>We will update this page, and its date, when the policy changes. Questions: <Contact />. We reply within 30 days.</p>
    </InfoPage>
  );
}
