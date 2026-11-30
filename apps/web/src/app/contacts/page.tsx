import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { shop, shopMapEmbedUrl, shopMapUrl } from '@/shared/config/shop';

export const metadata: Metadata = {
  title: 'Контакты',
  description:
    'Адрес zéleń: Гамарника 30, Минск. Часы работы, Instagram и как нас найти.',
};

export default function ContactsPage() {
  return (
    <div className="flex flex-col gap-8">
      <Container size="narrow" className="flex flex-col gap-8">
        <div>
          <SectionHeading as="h1">Контакты</SectionHeading>
          <p className="mt-4">
            Магазин в {shop.districtIn}. Напишите в Instagram или приходите в
            часы работы.
          </p>
        </div>

        <address className="flex flex-col gap-2 not-italic">
          <p>{shop.address}</p>
          <p>{shop.hours}</p>
          <p>
            <a href={shop.instagramUrl} rel="noreferrer" target="_blank">
              Instagram {shop.instagramHandle}
            </a>
          </p>
        </address>

        <Image
          src="/brand/storefront.jpg"
          alt={`Витрина магазина zéleń на ${shop.address}`}
          width={480}
          height={640}
          sizes="(min-width: 640px) 28rem, 100vw"
          className="rounded-card w-full max-w-md"
        />
      </Container>

      <div className="flex flex-col gap-3">
        <div className="border-brand-purple/30 rounded-card h-72 w-full overflow-hidden border lg:h-[400px] lg:w-[900px]">
          <iframe
            title={`Карта: ${shop.address}`}
            src={shopMapEmbedUrl()}
            className="h-full w-full"
            loading="lazy"
          />
        </div>
        <a href={shopMapUrl()} rel="noreferrer" target="_blank">
          Открыть на Яндекс.Картах
        </a>
      </div>
    </div>
  );
}
