import { SetStateAction, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import emailjs from '@emailjs/browser';
import ReCAPTCHA from 'react-google-recaptcha';
import { getCurrentDateTime } from '../util/datetime';
import { delayWithCallback } from '../util/asyncs';

export const ContactMe = () => {
  const form = useRef<HTMLFormElement>(null);
  const [captchaKey] = useState('6LdFL1QuAAAAAJHg6b1OE4AFBDdFe6-Grjc_JmTV');
  const recaptchaRef = useRef<any>(null);
  const [status, setStatus] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);

  const sendEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formElement = form.current;
    if (!formElement) return;

    // Check all fields
    const requiredFields = formElement.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]');
    const hasBlankField = Array.from(requiredFields).some((field) => !field.value.trim());
    if (hasBlankField) {
      setStatus('Please fill in all fields.');
      return;
    }

    setSending(true);
    setStatus('Verifying...');

    try {
      const token = await recaptchaRef.current?.executeAsync();

      if (!token) {
        setStatus('CAPTCHA verification failed. Please try again.');
        setSending(false);
        return;
      }

      form.current.time.value = getCurrentDateTime();

      const captchaInput = form.current.querySelector('[name="g-recaptcha-response"]') as HTMLInputElement;
      if (captchaInput) captchaInput.value = token;

      await emailjs.sendForm('service_0mezo7q', 'template_i20st1r', form.current, { publicKey: 'XBx_j48DYcniVxlwk' });
      setStatus('Thank You! I`ll get back to you as soon as I can.');
      form.current.reset();
      
      recaptchaRef.current?.reset();
    } catch (error) {
      setStatus('Failed to send the message. Please try again.');
      //console.error('FAILED...', error);
    } finally {
      setSending(false);
      delayWithCallback(10000, () => setStatus(''));
    }
  };

  return (
    <div className='md:flex-1 w-full'>
      <form
        ref={form}
        action="/"
        method="POST"
        className="grid grid-cols-1 w-full gap-y-2.5"
        onSubmit={sendEmail}
      >
        <input type="hidden" name="time" />
        <input type="hidden" name="g-recaptcha-response" />

        <div className='flex items-center w-full'>
          <label htmlFor="user_name" className="min-w-28 text-sm hidden md:block">Name</label>
          <input
            id="user_name"
            type="text"
            name="name"
            placeholder="Your full name, or last name"
            required
            className="border border-white/10 bg-white/[.04] rounded-xl p-2 focus:bg-white focus:text-black w-full"
          />
        </div>

        <div className='flex items-center'>
          <label htmlFor="user_email" className="min-w-28 text-sm hidden md:block">Email</label>
          <input
            id="user_email"
            type="email"
            name="email"
            placeholder="address@domain.com"
            required
            className="border border-white/10 bg-white/[.04] rounded-xl p-2 focus:bg-white focus:text-black w-full"
          />
        </div>

        <div className='flex items-start'>
          <label htmlFor="message" className="min-w-28 text-sm hidden md:block">Message</label>
          <textarea
            id="message"
            name="message"
            placeholder="How can I help you?"
            rows={4}
            required
            className="border border-white/10 resize-none bg-white/[.04] blur:bg-white/[.04] rounded-xl p-2 focus:bg-white focus:text-black w-full"
          />
        </div>

        <div className='flex'>
          <p className='text-white/30 text-sm md:ml-28'>This site is protected by reCAPTCHA.</p>
        </div>

        <div className='flex items-start'>
          <label htmlFor="submit" className="min-w-28 hidden md:block">&nbsp;</label>
          <button
            type="submit"
            disabled={!sending}
            className="px-5 py-2 mt-5 flex gap-x-2 items-center text-sm font-bold text-black bg-white rounded-xl transition w-fit disabled:bg-white/[0.4]"
          >
            {sending ? 'Sending...' : 'Submit'}<Send size={16} />
          </button>
        </div>

        {status && <p role="status" className={`py-5 md:ml-28 select-none ${ status.match(/thank you|verifying/i) !== null ? 'text-white' : 'text-red-400' }`}>
          {status}
        </p>}
      </form>

      <ReCAPTCHA
        ref={recaptchaRef}
        sitekey={captchaKey}
        size="invisible"
        badge="bottomright"
        theme="dark"
        isolated="true"
        class="h-0"
        onExpired={() => { setStatus('ReCAPTCHA expired!'); }}
      />
    </div>
  );
};
