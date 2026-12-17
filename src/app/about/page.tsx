import InfoPage from "@/components/InfoPage";

export default function AboutPage() {
  return (
    <InfoPage title="About">
      <p>Quran Library is an app for reading, listening to and studying the Quran, with translations and tafsir.</p>
      <p>Built by <a className="text-primary underline" href="https://tezztechgroup.com">Tezz Tech</a>.</p>
      <h2>Credits</h2>
      <ul>
        <li>Quran data provided by Quran Foundation (<a className="text-primary underline" href="https://quran.com">Quran.com</a>).</li>
        <li>Mushaf page fonts by the King Fahd Glorious Quran Printing Complex.</li>
        <li>Recitations from Quran.com, quranicaudio.com and everyayah.com; each reciter is named in the app.</li>
        <li>Translations (Pickthall, Yusuf Ali, Sahih International, Hilali &amp; Khan, Arberry, Shakir, Jalandhari, Junagarhi, Maududi) and the Al-Muyassar commentary from the <a className="text-primary underline" href="https://tanzil.net">Tanzil Project</a>.</li>
        <li>Translations and tafsirs belong to their authors and publishers, named beside each one.</li>
      </ul>
    </InfoPage>
  );
}
