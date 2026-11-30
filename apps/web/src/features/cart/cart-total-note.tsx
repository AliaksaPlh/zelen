import Link from 'next/link';

export function CartTotalNote() {
  return (
    <p className="text-ink/70 text-sm">
      Стоимость может увеличиться в зависимости от выбранного способа получения
      заказа. Ознакомиться с правилами доставки можно{' '}
      <Link href="/delivery">здесь</Link>.
    </p>
  );
}
