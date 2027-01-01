import { ComponentProps, FormEvent, HTMLAttributes, SetStateAction, useEffect, useRef, useState, type SubmitEvent } from 'react';
import { Send } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { getCurrentDateTime } from '../util/datetime';
import { delayWithCallback } from '../util/asyncs';
import ReCAPTCHA from 'react-google-recaptcha';

export const ContactMe = ({ formID = 'contact-form' }: { formID?: string }) => {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<string | null>('');
  const [sending, setSending] = useState<boolean>(false);
  const [recaptchaToken, setRecaptchaToken] = useState<any>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const onCaptchaError = (statusMsg: string | null) => {
    setSending(false);
    recaptchaRef.current?.reset();
    setStatus(statusMsg);
    delayWithCallback(10000, () => setStatus(''));
  }

  const handleSubmitForm = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    recaptchaRef.current?.execute();
  }

  const sendEmail = async (token: string | null) => {
    if (!form.current) return;

    try {
      setSending(true);

      // Check all fields
      const requiredFields = form.current.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]');
      const hasBlankField = Array.from(requiredFields).some((field) => !field.value.trim());
      if (hasBlankField) throw new Error('Please fill in all fields.');

      if (!token) {
        throw new Error('ReCAPTCHA verification failed.');
      } else {
        setRecaptchaToken(token);
      }

      const captchaInput = form.current.querySelector('[name="g-recaptcha-response"]') as HTMLInputElement;
      if (captchaInput) captchaInput.value = token;

      form.current.time.value = getCurrentDateTime();

      await emailjs.sendForm('service_0mezo7q', 'template_i20st1r', form.current, { publicKey: 'XBx_j48DYcniVxlwk' });
      form.current.reset();
      recaptchaRef.current?.reset();

      setStatus('Thank You! I will get back to you as soon as I can.');
    } catch (error) {
      if (error instanceof Error) {
        setStatus(error.message);
      } else {
        setStatus('Failed to send the message. Please try again.');
      }
    } finally {
      setSending(false);
      delayWithCallback(10000, () => setStatus(''));
    }
  };

  return (
    <>
      <form
        id={formID}
        ref={form}
        action="/"
        method="POST"
        className="flex flex-col flex-nowrap w-full gap-y-2.5"
        onSubmit={handleSubmitForm}
      >
        <input type="hidden" name="time" />
        <input type="hidden" name="g-recaptcha-response" value={recaptchaToken} />

        <div className='flex items-center w-full'>
          <label htmlFor="user_name" className="min-w-28 text-xs uppercase hidden md:block">Name</label>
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
          <label htmlFor="user_email" className="min-w-28 text-xs uppercase hidden md:block">Email</label>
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
          <label htmlFor="message" className="min-w-28 text-xs uppercase hidden md:block mt-2">Message</label>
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
            disabled={sending}
            className="px-5 py-2 mt-5 flex gap-x-2 items-center text-sm font-bold text-black bg-white rounded-xl transition w-fit disabled:bg-white/[0.4]"
          >
            {sending ? 'Sending...' : 'Submit'}<Send size={16} />
          </button>
        </div>

        {status && <p role="status" className={`py-5 md:ml-28 text-sm select-none ${status.match(/thank you|verifying/i) !== null ? 'text-white' : 'text-red-400'}`}>
          {status}
        </p>}
      </form>
      <ReCAPTCHA
        ref={recaptchaRef}
        sitekey="6LdFL1QuAAAAAJHg6b1OE4AFBDdFe6-Grjc_JmTV"
        className='g-recaptcha relative'
        theme='dark'
        size="invisible"
        badge="bottomright"
        onChange={sendEmail}
        onExpired={() => onCaptchaError('ReCAPTCHA expired. Please try again.')}
        onErrored={() => onCaptchaError('ReCAPTCHA error. Please try again.')}
      />
    </>
  );
};
