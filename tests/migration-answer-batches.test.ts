// @vitest-environment node
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { packAnswers, packId, PACK_SIZE } from '../src/lib/answerPack'
import type { Review } from '../src/lib/srs'

/**
 * Packed answers on a real Postgres (PGlite): each user reaches only their own
 * rows, the server refuses anything that isn't a well-formed pack, and a pack
 * takes a fraction of the space of a row per answer.
 */

const read = (f: string) => readFileSync(path.resolve(__dirname, '../supabase/migrations', f), 'utf8')
const A = '11111111-1111-4111-8111-111111111111'
const B = '22222222-2222-4222-8222-222222222222'
let db: PGlite

async function as(user: string, sql: string, params: unknown[] = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${user}', false); set role authenticated;`)
  try {
    return await db.query(sql, params)
  } finally {
    await db.exec('reset role;')
  }
}

const answers = (n: number, start = Date.UTC(2026, 11, 1)): Review[] =>
  Array.from({ length: n }, (_, i) => ({
    id: '',
    itemId: i % 3 ? `ayah:${2 + (i % 100)}:${1 + (i % 200)}` : `open:${1 + (i % 240)}`,
    grade: (['missed', 'hesitated', 'perfect'] as const)[i % 3]!,
    mode: i % 3 ? 'ayah' : 'open',
    at: start + i * 61_000,
    synced: 0,
  }))

const insertPack = (user: string, data: string) =>
  as(user, 'insert into public.answer_batches (id, data) values ($1, $2)', [packId(data), data])

beforeAll(async () => {
  db = new PGlite()
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to authenticated, anon;
    grant execute on function auth.uid() to authenticated, anon;
    insert into auth.users values ('${A}'), ('${B}');
  `)
  await db.exec(read('20261106000000_init.sql'))
  await db.exec(read('20261107000000_more_modes.sql'))
  await db.exec(read('20261201000000_answer_batches.sql'))
  await db.exec(read('20261201000000_answer_batches.sql'))
}, 60_000)

describe('packed answers', () => {
  it('are stored for their owner only, and the same pack twice is one row', async () => {
    const data = packAnswers(answers(20))
    await insertPack(A, data)
    await expect(insertPack(A, data)).rejects.toMatchObject({ code: '23505' })
    await insertPack(B, packAnswers(answers(5, Date.UTC(2026, 0, 1))))
    expect((await as(A, 'select data from public.answer_batches')).rows).toEqual([{ data }])
    expect((await as(B, 'select count(*)::int as n from public.answer_batches')).rows).toEqual([{ n: 1 }])
    // Someone else's id in user_id is refused by row-level security.
    await expect(
      as(B, 'insert into public.answer_batches (id, user_id, data) values ($1, $2, $3)', [
        packId('1\nopen:1 p 1'),
        A,
        '1\nopen:1 p 1',
      ]),
    ).rejects.toThrow()
    await as(B, 'delete from public.answer_batches')
    expect((await as(A, 'select count(*)::int as n from public.answer_batches')).rows).toEqual([{ n: 1 }])
  })

  it('accepts every mode and refuses anything malformed', async () => {
    const ok =
      '1\nayah:2:255 p lqx3k9a1\nplace:2:255 h lqx3k9a2\nmeaning:112:1 m 1\npair:26:123:26:141 p 2\nname:1 p 3\nlink:240 m 4'
    await insertPack(A, ok)
    for (const bad of [
      '',
      '1',
      '2\nayah:2:255 p 1',
      '1\nayah:2:255 x 1',
      '1\ntafsir:2:255 p 1',
      '1\nayah:2:255 p 1\n',
      '1\nayah:2:255 p 1; drop table reviews',
      '1\nayah:2:255 P 1',
    ]) {
      await expect(insertPack(A, bad), JSON.stringify(bad)).rejects.toThrow()
    }
  })

  it('refuses a pack over the size limit', async () => {
    const huge = packAnswers(answers(3000))
    expect(huge.length).toBeGreaterThan(60_000)
    await expect(insertPack(A, huge)).rejects.toThrow()
  })

  it('takes far less space than a row per answer', async () => {
    const n = PACK_SIZE * 40
    const list = answers(n, Date.UTC(2025, 0, 1))
    await db.exec('truncate public.reviews; truncate public.answer_batches;')
    for (let k = 0; k < n; k += PACK_SIZE) await insertPack(A, packAnswers(list.slice(k, k + PACK_SIZE)))
    await as(
      A,
      `insert into public.reviews (id, item_id, grade, mode, reviewed_at)
       select gen_random_uuid(), i, g, m, t from unnest($1::text[], $2::text[], $3::text[], $4::timestamptz[]) as u(i, g, m, t)`,
      [
        list.map((r) => r.itemId),
        list.map((r) => r.grade),
        list.map((r) => r.mode),
        list.map((r) => new Date(r.at).toISOString()),
      ],
    )
    await db.query('vacuum full public.reviews')
    await db.query('vacuum full public.answer_batches')
    const size = async (t: string) =>
      Number((await db.query<{ n: string }>(`select pg_total_relation_size('public.${t}')::text as n`)).rows[0]!.n)
    const rows = await size('reviews')
    const packed = await size('answer_batches')
    // Measured here: about 200 bytes an answer as rows, about 25 packed.
    console.info(`bytes per answer: ${Math.round(rows / n)} as rows, ${Math.round(packed / n)} packed`)
    expect(rows / n).toBeGreaterThan(120)
    expect(packed / n).toBeLessThan(40)
    expect(rows / packed).toBeGreaterThan(5)
  }, 60_000)
})
