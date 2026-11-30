import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { Price } from '@/components/ui/price';
import { SectionHeading } from '@/components/ui/section-heading';
import { ClearCartOnce } from '@/features/checkout/clear-cart-once';
import { getOrder } from '@/server/orders/orders.service';
import { paymentMethods } from '@/shared/config/payment';

export const dynamic = 'force-dynamic';

type ThanksPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ThanksPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) {
    return { title: 'Заявка не найдена' };
  }

  return {
    title: `Заявка № ${order.id}`,
    description:
      'Магазин получил заявку. Оплата откроется после подтверждения заказа.',
  };
}

export default async function OrderThanksPage({ params }: ThanksPageProps) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <Container size="narrow" className="flex flex-col gap-8">
      <ClearCartOnce orderId={order.id} />
      <div>
        <SectionHeading as="h1">Заявка принята</SectionHeading>
        <p className="mt-4">
          Магазин получил заявку № {order.id}. Мы свяжемся с вами, чтобы
          подтвердить заказ.
        </p>
        <p className="mt-3">
          Сумма заявки <Price kopecks={order.total} />. Стоимость доставки в
          сумму не входит.
        </p>
      </div>
      <section className="flex flex-col gap-3">
        <SectionHeading>Оплата</SectionHeading>
        <ul className="list-disc space-y-2 pl-5">
          {paymentMethods.map((method) => (
            <li key={method}>{method}</li>
          ))}
        </ul>
        <p>Оплата будет доступна после подтверждения заказа.</p>
      </section>
      <Button href="/catalog">В каталог</Button>
    </Container>
  );
}
