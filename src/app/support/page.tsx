import InfoPage, { Contact } from "@/components/InfoPage";

export default function SupportPage() {
  return (
    <InfoPage title="Support">
      <p>Found a mistake in the text, a problem in the app, or have a request? Email <Contact />.</p>
      <p>Please include your phone model, what you were doing, and the surah and ayah if it concerns the text.</p>
    </InfoPage>
  );
}
