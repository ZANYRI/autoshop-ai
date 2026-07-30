export default function AboutPage() {
  return (
    <div className="shell rounded-[36px] px-6 py-10 sm:px-8">
      <p className="eyebrow text-xs text-brand">О нас</p>
      <h1 className="mt-3 text-4xl font-bold text-foreground">Сервис, построенный вокруг точного подбора и реальной доступности.</h1>
      <div className="mt-6 max-w-3xl space-y-5 text-sm leading-7 text-muted">
        <p>
          AutoParts Shop создан для сервисов, магазинов и владельцев автомобилей, которым важно
          быстро находить нужные запчасти без ошибок по совместимости.
        </p>
        <p>
          Мы делаем упор на понятный каталог, прозрачное наличие, проверку по артикулу и помощь
          специалистов, которые ориентируются в кодах двигателей, аналогах и регламенте ТО.
        </p>
      </div>
    </div>
  );
}
