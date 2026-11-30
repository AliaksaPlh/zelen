import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { InfoCard } from '@/components/ui/info-card';
import {
  ArrowIcon,
  ClockIcon,
  InstagramIcon,
  PinIcon,
} from '@/components/ui/line-icons';
import { SectionHeading } from '@/components/ui/section-heading';
import { OpenStatus } from '@/features/shop/open-status';
import { shop, shopMapEmbedUrl, shopMapUrl } from '@/shared/config/shop';
import { riseIn } from '@/shared/lib/rise-in';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('meta');
  return {
    title: t('contactsTitle'),
    description: t('contactsDescription'),
  };
}

export default async function ContactsPage() {
  const t = await getTranslations('contacts');
  const place = await getTranslations('shop');
  const address = place('address');

  return (
    <div className="flex flex-col gap-10">
      <div className="max-w-2xl">
        <div className="rise-in" style={riseIn(0)}>
          <SectionHeading as="h1">{t('title')}</SectionHeading>
        </div>
        <p className="rise-in mt-4" style={riseIn(1)}>
          {t('lead', { district: place('districtIn') })}
        </p>
      </div>

      <address className="grid gap-4 not-italic sm:grid-cols-3">
        <InfoCard
          icon={<PinIcon />}
          title={t('address')}
          className="rise-in"
          style={riseIn(2)}
        >
          <p>{address}</p>
          <a href={shopMapUrl()} rel="noreferrer" target="_blank">
            {t('route')}
          </a>
        </InfoCard>
        <InfoCard
          icon={<ClockIcon />}
          title={t('hours')}
          className="rise-in"
          style={riseIn(3)}
        >
          <p>{shop.hours}</p>
          <OpenStatus />
        </InfoCard>
        <InfoCard
          icon={<InstagramIcon />}
          title="Instagram"
          className="rise-in"
          style={riseIn(4)}
        >
          <p>{t('direct')}</p>
          <a href={shop.instagramUrl} rel="noreferrer" target="_blank">
            @{shop.instagramHandle}
          </a>
        </InfoCard>
      </address>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,28rem)_1fr]">
        <div className="reveal-on-scroll group rounded-card relative isolate aspect-[3/4] w-full max-w-md overflow-hidden">
          <Image
            src="/brand/storefront.jpg"
            alt={t('storefrontAlt', { address })}
            fill
            sizes="(min-width: 640px) 28rem, 100vw"
            className="photo-settle object-cover transition-[scale] duration-700 ease-out motion-safe:group-hover:scale-105"
          />
          <p className="bg-background/80 text-ink rounded-pill absolute bottom-4 left-4 flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium backdrop-blur-md">
            <PinIcon className="text-brand-purple size-4" />
            {place('district')}
          </p>
        </div>

        <div className="reveal-on-scroll flex flex-col gap-4">
          <div className="border-brand-purple/30 rounded-card relative h-80 w-full overflow-hidden border lg:h-auto lg:flex-1">
            <div
              aria-hidden="true"
              className="map-shimmer absolute inset-0 flex items-center justify-center"
            >
              <PinIcon className="map-pin text-brand-purple size-10" />
            </div>
            <iframe
              title={t('mapTitle', { address })}
              src={shopMapEmbedUrl()}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
            />
          </div>
          <Button
            href={shopMapUrl()}
            variant="secondary"
            target="_blank"
            rel="noreferrer"
            className="group/map gap-2 self-start"
          >
            {t('openMap')}
            <ArrowIcon className="size-5 transition-[translate] duration-300 motion-safe:group-hover/map:translate-x-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
