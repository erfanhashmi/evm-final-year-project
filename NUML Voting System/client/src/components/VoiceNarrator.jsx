import { useEffect, useRef } from 'react';

const VoiceNarrator = ({ text, enabled = true, rate = 0.9, pitch = 1.0 }) => {
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!enabled || !text) return;

    // Check if browser supports speech synthesis
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      // Create new utterance
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = 0.8;
      utterance.lang = 'en-US';

      utteranceRef.current = utterance;

      // Speak the text
      window.speechSynthesis.speak(utterance);

      // Cleanup on unmount
      return () => {
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      };
    }
  }, [text, enabled, rate, pitch]);

  return null; // This component doesn't render anything
};

export default VoiceNarrator;

