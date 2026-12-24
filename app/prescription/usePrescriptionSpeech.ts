import { useEffect, useState } from "react";

export function usePrescriptionSpeech(language: string) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  // Speech Synthesis Read Aloud
  const handleReadAloud = (med: { id: string; name: string }) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported on your browser.");
      return;
    }

    if (speakingId === med.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Plain language speech script
    const textToSpeak = language === "hi"
      ? `संभावित नाम ${med.name}। कृपया फार्मासिस्ट से जाँच करवाएँ।`
      : `Possible name: ${med.name}. Please verify with a pharmacist.`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.9;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(med.id);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return { speakingId, handleReadAloud };
}
