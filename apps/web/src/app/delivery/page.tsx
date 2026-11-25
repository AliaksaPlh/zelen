import type { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { SectionHeading } from '@/components/ui/section-heading';
import { shop } from '@/shared/config/shop';

export const metadata: Metadata = {
  title: 'Доставка и оплата',
  description:
    'Доставка букетов по Минску, самовывоз в Зелёном Лугу и способы оплаты после подтверждения заказа.',
};

const paymentMethods = [
  'Карта банка Беларуси',
  'Карта другой страны',
  'ЕРИП',
] as const;

export default function DeliveryPage() {
  return (
    <Container size="narrow" className="flex flex-col gap-10">
      <div>
        <SectionHeading as="h1">Доставка и оплата</SectionHeading>
        <p className="mt-4">
          Привозим заказы по Минску. Забрать букет можно в {shop.districtIn}.
          Магазин работает {shop.hours}.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <SectionHeading>Доставка по Минску</SectionHeading>
        <p>
          Курьер приезжает в согласованный интервал. Адрес и удобное время
          напишите в заявке — мы подтвердим, что успеваем.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeading>Самовывоз</SectionHeading>
        <p>
          {shop.address}, {shop.district}. Заказ можно забрать в часы работы,{' '}
          {shop.hours}.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeading>Как заказать</SectionHeading>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Выберите букет в каталоге и оставьте заявку.</li>
          <li>Укажите доставку или самовывоз, дату и комментарий к заказу.</li>
          <li>Дождитесь подтверждения от магазина.</li>
        </ol>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeading>Оплата</SectionHeading>
        <ul className="list-disc space-y-2 pl-5">
          {paymentMethods.map((method) => (
            <li key={method}>{method}</li>
          ))}
        </ul>
        <p>Оплатить заказ можно после того, как магазин его подтвердит.</p>
      </section>
    </Container>
  );
}
