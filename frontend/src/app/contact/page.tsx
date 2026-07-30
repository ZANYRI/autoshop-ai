import { SupportChat } from '@/components/SupportChat';

export default function ContactPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="shell rounded-[36px] px-6 py-10 sm:px-8">
        <p className="eyebrow text-xs text-brand">Контакты</p>
        <h1 className="mt-3 text-4xl font-bold text-foreground">Расскажите, какая деталь вам нужна.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-muted">
          Отправьте VIN, артикул или краткое описание ремонта. Мы поможем подобрать совместимые
          варианты и уточним сроки поставки.
        </p>
      </section>
      <section className="shell rounded-[36px] px-6 py-10 sm:px-8">
        <div className="space-y-4 text-sm text-muted">
          <p>
            <span className="font-semibold text-foreground">Email:</span> info@autocore.shop
          </p>
          <p>
            <span className="font-semibold text-foreground">Телефон:</span> +7 (495) 123-45-67
          </p>
          <p>
            <span className="font-semibold text-foreground">Часы работы:</span> Пн-Пт, 9:00-18:00 мск
          </p>
          <p>
            <span className="font-semibold text-foreground">Офис:</span> Москва, ул. Автосервисная, 12
          </p>
        </div>
      </section>
      <section className="lg:col-span-2">
        <SupportChat />
      </section>
    </div>
  );
}
