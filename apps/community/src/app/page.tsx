"use client";

import { actionLink, actions, iconTile, metaText, rowTitle, sectionHeader, sectionTitle } from "@/app/components/page-styles";
import Link from "next/link";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import { Icon } from "@/app/components/icons";
import { Rows } from "@/app/components/rows";
import { compare, dateLabel, time, type Gathering } from "@/lib/model/bulletin";

function ServiceLinks({
  items,
  open,
}: {
  items: Gathering[];
  open: (i: Gathering) => void;
}) {
  return (
    <div>
      {items.map((i) => (
        <button className="flex w-full items-center gap-3 border-b border-rule px-0 py-3.5 text-left text-[14px] hover:bg-[#e9edde80] [&>svg]:ml-auto [&>svg]:text-muted" key={i.id} onClick={() => open(i)}>
          <span className={iconTile}>
            <Icon
              name={
                i.online
                  ? "sun"
                  : i.category === "Kids"
                    ? "group"
                    : i.category === "Youth"
                      ? "week"
                      : "services"
              }
            />
          </span>
          <span>
            <strong className={rowTitle}>{i.title}</strong>
            <small className={metaText + " mt-0.5"}>
              {i.recurrence} · {time(i.minutes)}
            </small>
          </span>
          <Icon name="chevron" size={14} />
        </button>
      ))}
    </div>
  );
}
export default function HomePage() {
  const { data, demo, provider, personalShifts, scheduleItems, setItem } = useCommunity();
  if (!data) return <BulletinLoading />;
  const { worship } = data;
  const agenda = [...data.events, ...data.services].sort(compare);
  const upcoming = (entry: { date: string; arrival?: number; minutes: number }) =>
    entry.date > data.today || (entry.date === data.today && (entry.arrival ?? entry.minutes) >= data.minute);
  const nextGathering = scheduleItems.find((entry) => entry.kind !== "Assignment" && upcoming(entry));
  const nextShift = demo.volunteer
    ? personalShifts.find((entry) => upcoming(entry) && demo.shifts[entry.id] !== "Declined")
    : undefined;
  return (
    <>
      <article className="hero-art relative isolate flex min-h-[268px] items-end overflow-hidden rounded-xl text-white min-[1500px]:min-h-[330px] mobile:min-h-[252px]">
        <div className="px-[clamp(22px,3vw,44px)] py-[30px] mobile:px-5 mobile:py-6">
          <span className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[.13em] text-[#f0f3dc] uppercase">
            <i className="bg-[#cfddab]" /> Sunday gathering
          </span>
          <h2 className="my-2.5 text-[clamp(38px,4.5vw,67px)] leading-[1.1] tracking-[-.05em] mobile:text-[42px]">Sunday Worship</h2>
          <div className="flex flex-wrap items-center gap-[17px] text-[13px] mobile:gap-[9px] mobile:text-[12px] [&>span]:flex [&>span]:items-center [&>span]:gap-[7px]">
            <span>
              <Icon name="events" size={15} />
              {dateLabel(worship.date, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}{" "}
              · {time(worship.minutes)}
            </span>
            <span>
              <Icon name="pin" size={15} />
              Rego Park
            </span>
          </div>
          <button className="mt-[23px] inline-flex items-center justify-center gap-2.5 rounded-md bg-[#f7f7ed] px-4 py-2.5 text-[13px] font-[650] text-green hover:bg-[#e1ecd9]" onClick={() => setItem(worship)}>
            View service <Icon name="arrow" size={17} />
          </button>
        </div>
      </article>
      {provider && (
        <div className="mt-[31px] grid grid-cols-2 items-start gap-[clamp(20px,3vw,44px)] mobile:mt-[23px] mobile:grid-cols-1">
          <section>
            <h2 className="mb-3.5 text-[clamp(26px,2.3vw,35px)] tracking-[-.045em]">My Schedule</h2>
            {nextGathering ? <Rows items={[nextGathering]} demo={demo} open={setItem} /> : (
              <div className="border-t border-rule py-[22px]">
                <Icon name="schedule" />
                <h3 className="my-2 text-[23px]">No upcoming gatherings</h3>
                <div className={actions}><Link className="text-green underline underline-offset-4" href="/events">Browse events</Link></div>
              </div>
            )}
            <Link className="mt-[15px] inline-flex items-center gap-2 text-green underline underline-offset-4" href="/schedule">View schedule <Icon name="arrow" size={16} /></Link>
          </section>
          {demo.volunteer && (
            <section>
              <h2 className="mb-3.5 text-[clamp(26px,2.3vw,35px)] tracking-[-.045em]">Serving</h2>
              {nextShift ? <Rows items={[nextShift]} demo={demo} open={setItem} /> : (
                <div className="border-t border-rule py-[22px]">
                  <Icon name="schedule" />
                  <h3 className="my-2 text-[23px]">No upcoming assignments</h3>
                </div>
              )}
              <Link className="mt-[15px] inline-flex items-center gap-2 text-green underline underline-offset-4" href="/serving">View serving schedule <Icon name="arrow" size={16} /></Link>
            </section>
          )}
        </div>
      )}
      <div className="mt-[31px] grid grid-cols-[minmax(0,1.55fr)_minmax(250px,1fr)] items-start gap-[clamp(20px,3vw,44px)] compact:grid-cols-[minmax(0,1.3fr)_minmax(220px,1fr)] compact:gap-5 mobile:mt-[23px] mobile:grid-cols-1">
        <section>
          <div className={sectionHeader}>
            <h2 className={sectionTitle}>Coming up</h2>
            <Link className={actionLink} href="/events">
              All events <Icon name="arrow" size={14} />
            </Link>
          </div>
          <Rows items={agenda.slice(0, 4)} demo={demo} open={setItem} />
        </section>
        <section className="rounded-[10px] border border-rule bg-[#f1f2e9] px-[22px] py-5 compact:p-[15px]">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <h2 className="text-[27px] tracking-[-.045em] mobile:text-[29px]">Weekly services</h2>
          </div>
          <ServiceLinks
            items={[worship, data.services[4], data.services[1]]}
            open={setItem}
          />
          <Link href="/services" className={actionLink + " mt-[17px]"}>
            Explore services <Icon name="arrow" size={15} />
          </Link>
        </section>
      </div>
    </>
  );
}
