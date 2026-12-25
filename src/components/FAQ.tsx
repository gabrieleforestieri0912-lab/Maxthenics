import React from 'react';
import { Plus } from 'lucide-react';
import Button from './Button';
import SectionHeading from './SectionHeading';
import { faqs } from '../data/faq';
import { useLanguage } from '../context/LanguageContext';

const FAQ = () => {
  const { locale, t } = useLanguage();
  const en = locale === 'en';

  return (
    <section id="faq" className="section-padding scroll-mt-16 border-t hairline">
      <div className="container-max grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            title={t('Domande frequenti', 'Frequently asked questions')}
            description={t('Se non trovi la risposta, scrivici.', "If you can't find your answer, write to us.")}
          />
          <Button to="/feedback" variant="secondary" className="mt-6">{t('Contattaci', 'Contact us')}</Button>
        </div>
        <div>
          {faqs.map((faq, i) => (
            <details key={faq.question} name="faq" open={i === 0} className="group border-t hairline first:border-t-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-zinc-900 transition-smooth hover:text-zinc-600 dark:text-white dark:hover:text-zinc-300 [&::-webkit-details-marker]:hidden">
                {en ? (faq.questionEn ?? faq.question) : faq.question}
                <Plus size={20} aria-hidden className="shrink-0 text-zinc-500 transition-smooth group-open:rotate-45 dark:text-zinc-400" />
              </summary>
              <p className="max-w-2xl pb-6 pr-10 text-base text-zinc-600 dark:text-zinc-400">{en ? (faq.answerEn ?? faq.answer) : faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
