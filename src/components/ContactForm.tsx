import { useRef, useState } from 'react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';

type TTStatus = "error" | "expired" | "solved";

export default function ContactForm() {
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<TTStatus | null>(null);
  const ttRef = useRef<TurnstileInstance | null>(null);

  return (
    <>
      <Turnstile 
        ref={ttRef}
        siteKey="0x4AAAAAAHJH6gEeUBdYl2tV"
        options={{ theme: "dark", size: "flexible" }}
        onError={() => setStatus("error")}
        onSuccess={token => setToken(token)}
        onExpire={() => ttRef.current?.reset()}
      />
    </>
  );
}