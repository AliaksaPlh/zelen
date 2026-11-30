import { useTranslations } from 'next-intl';
import { Bloom } from '@/components/ui/bloom';
import { Button } from '@/components/ui/button';
import { riseIn } from '@/shared/lib/rise-in';

const title = 'zéleń';

export function HomeHero() {
  const t = useTranslations('home');
  const common = useTranslations('common');
  const nav = useTranslations('nav');
  const letters = Array.from(title.normalize('NFC'));

  return (
    <section className="grid items-center gap-8 md:grid-cols-[1.15fr_1fr] md:gap-12">
      <div className="flex flex-col items-start">
        <p
          className="rise-in text-brand-green text-sm font-medium tracking-[0.2em] uppercase"
          style={riseIn(0)}
        >
          {t('eyebrow')}
        </p>
        <h1 className="text-brand-purple mt-3 text-6xl sm:text-7xl lg:text-8xl">
          <span className="sr-only">{title}</span>
          <span aria-hidden="true">
            {letters.map((letter, index) => (
              <span
                key={index}
                className="rise-in inline-block [--rise-tilt:4deg]"
                style={riseIn(index + 1)}
              >
                {letter}
              </span>
            ))}
          </span>
        </h1>
        <p
          className="rise-in mt-6 max-w-xl text-lg"
          style={riseIn(letters.length + 2)}
        >
          {t('lead')}
        </p>
        <p
          className="rise-in text-brand-green mt-4 text-sm font-medium"
          style={riseIn(letters.length + 3)}
        >
          {t('delivery')}
        </p>
        <div
          className="rise-in mt-8 flex flex-wrap gap-3"
          style={riseIn(letters.length + 4)}
        >
          <Button href="/catalog" arrow>
            {common('browse')}
          </Button>
          <Button href="/delivery" variant="secondary">
            {nav('delivery')}
          </Button>
        </div>
      </div>
      <Bloom
        parallax
        className="order-first mx-auto w-52 sm:w-64 md:order-none md:w-full md:max-w-sm"
      />
    </section>
  );
}
