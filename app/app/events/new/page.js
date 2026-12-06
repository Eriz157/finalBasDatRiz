import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { has } from '@/lib/permissions';
import EventForm from '@/components/eventform';
import { Panel, PageHead, Flash } from '@/components/ui';
export default async function P({ searchParams }) {
  const u = await requireUser(); if (!has(u, 'events', 'create')) redirect('/app/denied');
  return <><PageHead title="Buat event" /><Flash sp={await searchParams} /><Panel><EventForm cats={await q('SELECT * FROM categories ORDER BY name')} back="/app/events/new" /></Panel></>;
}
