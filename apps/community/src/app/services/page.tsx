"use client";

import { metaText, row, rowCopy, rows, rowTitle, sectionHeader, sectionTitle } from "@/app/components/page-styles";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { Icon } from "@/app/components/icons";
import { ServicesNavigation } from "@/app/components/services-navigation";
import { time } from "@/lib/model/bulletin";

export default function ServicesPage() {
  const { data, setItem } = useCommunity();
  if (!data) return <BulletinLoading />;

  return (
    <section>
      <ServicesNavigation active="services" />
      <div className={sectionHeader}>
        <h2 className={sectionTitle}>Weekly services</h2>
        <span className={metaText}>Eastern time</span>
      </div>
      {Array.from(new Set(data.services.map(service => service.recurrence))).map(recurrence => (
        <section className="my-6" key={recurrence}>
          <h3 className="rounded-t-md bg-[#e5eadf] px-3.5 py-2.5 text-green">{recurrence}</h3>
          <div className={rows}>
            {data.services.filter(service => service.recurrence === recurrence)
              .sort((a, b) => a.minutes - b.minutes)
              .map(service => (
                <button className={row} key={service.id} onClick={() => setItem(service)}>
                  <span className="min-w-[6em] pl-2 font-[650] text-green tabular-nums">{time(service.minutes)}</span>
                  <span className={rowCopy}>
                    <strong className={rowTitle}>{service.title}</strong>
                    <span className={metaText}>{service.online ? "Online via Zoom" : service.place}</span>
                  </span>
                  <Icon name="chevron" size={15} />
                </button>
              ))}
          </div>
        </section>
      ))}
    </section>
  );
}
