import Link from 'next/link'

import Image from 'next/image'

import type { PastorHomily } from '../lib/getLatestPastorHomily'

const LOI_NHAP_THE_URL = 'https://loi-nhap-the.com/'

type PastorDailyHomilyCardProps = {
    homily?: PastorHomily | null
}

function formatHomilyDate(value: string | null): string | null {
    if (!value) {
        return null
    }

    const date = new Date(`${value}T12:00:00Z`)

    if (Number.isNaN(date.getTime())) {
        return null
    }

    return new Intl.DateTimeFormat('vi-VN', {
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
        year: 'numeric',
    }).format(date)
}

export function PastorDailyHomilyCard({
    homily,
}: PastorDailyHomilyCardProps) {
    const formattedDate = formatHomilyDate(homily?.date ?? null)

    return (
        <aside className="mt-7 overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.035] text-left">
            <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                        Lời Chúa Mỗi Ngày
                    </p>

                    {homily?.isToday ? (
                        <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary-foreground">
                            Today
                        </span>
                    ) : formattedDate ? (
                        <span className="text-xs font-semibold text-muted-foreground">
                            {formattedDate}
                        </span>
                    ) : null}
                </div>

                {homily ? (
                    <>
                        <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-foreground">
                            {homily.title}
                        </h3>

                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Suy niệm Lời Chúa cùng LM Anthony Đinh Minh Tiên, O.P.
                        </p>

                        {homily.imageURL ? (
                            <Link
                                href={homily.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`Đọc bài giảng: ${homily.title}`}
                                className="mt-5 block overflow-hidden rounded-xl border border-border bg-muted/30 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                <div className="relative aspect-[4/3] w-full overflow-hidden">
                                    <Image
                                        src={homily.imageURL}
                                        alt={homily.imageAlt}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 420px"
                                        className="object-cover transition duration-300 hover:scale-[1.015]"
                                    />
                                </div>
                            </Link>
                        ) : null}

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <Link
                                href={homily.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                {homily.videoURL ? '▶ Đọc / Nghe Bài Giảng' : 'Đọc Bài Giảng'}
                            </Link>

                            <Link
                                href={LOI_NHAP_THE_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                            >
                                Lời Nhập Thể →
                            </Link>
                        </div>
                    </>
                ) : (
                    <>
                        <p className="mt-4 text-sm leading-6 text-muted-foreground">
                            Những bài suy niệm Lời Chúa của LM Anthony Đinh Minh Tiên, O.P.
                        </p>

                        <Link
                            href={LOI_NHAP_THE_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full border border-primary/20 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary/5"
                        >
                            Visit Lời Nhập Thể →
                        </Link>
                    </>
                )}
            </div>
        </aside>
    )
}