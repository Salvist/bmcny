"use client";

import { sectionHeader, sectionTitle } from "@/app/components/page-styles";
import { BulletinLoading, useCommunity } from "@/app/components/community-app";
import Image from "next/image";
import { Icon } from "@/app/components/icons";
import { dateLabel, directions, time } from "@/lib/model/bulletin";
import { ServicesNavigation } from "@/app/components/services-navigation";

const eventAction = "inline-flex min-h-[46px] items-center justify-center gap-2.5 px-2 py-2.5 text-[13px] font-[650] hover:brightness-[.94] focus-visible:-outline-offset-4";
const secondaryEventAction = eventAction + " bg-wash text-green";
const primaryEventAction = eventAction + " bg-green text-white";

export default function EventsPage() {
  const { data, demo, setItem } = useCommunity();
  if (!data) return <BulletinLoading />;

  return (
    <section>
      <ServicesNavigation active="events" />
      <div className={sectionHeader}>
        <h2 className={sectionTitle}>Upcoming events</h2>
      </div>
      {data.events.length ? (
        <div className="grid max-w-[1160px] grid-cols-[repeat(auto-fill,minmax(min(100%,max(250px,calc((100%_-_36px)/3))),1fr))] gap-[18px] [@media(max-width:600px)]:grid-cols-1">
          {data.events.map(event => (
            <article key={event.id} className="relative flex flex-col overflow-hidden rounded-xl bg-white">
              {event.image && (
                <div className="relative aspect-video overflow-hidden">
                  <Image className="object-cover" src={event.image} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1050px) 50vw, 33vw" />
                </div>
              )}
              <div className="flex flex-1 flex-col items-start gap-3 p-5">
                <h3 className="leading-[1.1]"><button className="p-0 text-left after:absolute after:inset-0 after:z-[1] after:rounded-xl focus-visible:after:[outline:3px_solid_#b37723] focus-visible:after:-outline-offset-[3px]" onClick={() => setItem(event)}>{event.title}</button></h3>
                <p className="text-muted">{event.text}</p>
                <div className="grid gap-[5px] [&>span]:flex [&>span]:items-center [&>span]:gap-2 [&>span]:text-[13px] [&_svg]:text-green">
                  <span><Icon name="events" size={16} />{dateLabel(event.date, { weekday: "short", month: "short", day: "numeric" })} · {time(event.minutes)} ET</span>
                  <span><Icon name={event.online ? "video" : "pin"} size={16} />{event.place}</span>
                </div>
                {!event.rsvp && <small className="text-green">Drop in · No RSVP required</small>}
              </div>
              <div className="relative z-[2] grid auto-cols-fr grid-flow-col">
                  {!event.online && <a className={secondaryEventAction} href={directions} target="_blank" rel="noreferrer">Get directions <Icon name="arrow" size={15} /></a>}
                  {demo.registrations[event.id] ? (
                    <button className={secondaryEventAction} onClick={() => setItem(event)}><Icon name="check" size={15} /> Registered</button>
                  ) : event.rsvp && (
                    <button className={primaryEventAction} onClick={() => setItem(event, "rsvp")}>RSVP</button>
                  )}
              </div>
            </article>
          ))}
        </div>
      ) : <p>No upcoming events.</p>}
    </section>
  );
}
