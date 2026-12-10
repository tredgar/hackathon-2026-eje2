-- =====================================================================
-- 02_vectores.sql — Base de datos vectorial con pgvector
-- Embeddings: Voyage AI "voyage-4" (multilingüe), 1024 dimensiones.
-- =====================================================================

create extension if not exists vector with schema extensions;

create table if not exists public.casos_vectores (
  caso_id    bigint primary key references public.casos_historicos(id) on delete cascade,
  contenido  text not null,                        -- texto exacto que se vectorizó (sin nombres ni contactos)
  modelo     text not null default 'voyage-4',
  embedding  extensions.vector(1024) not null
);

-- Índice HNSW para búsqueda por similitud coseno.
create index if not exists casos_vectores_embedding_idx
  on public.casos_vectores
  using hnsw (embedding extensions.vector_cosine_ops);

alter table public.casos_vectores enable row level security;

drop policy if exists casos_vectores_leer on public.casos_vectores;
create policy casos_vectores_leer on public.casos_vectores
  for select to anon, authenticated using (true);

revoke all on public.casos_vectores from anon, authenticated;
grant select on public.casos_vectores to anon, authenticated;

-- ---------------------------------------------------------------------
-- buscar_casos: devuelve los casos históricos más parecidos por significado.
-- security invoker => respeta los permisos (RLS) de quien la llama.
-- similitud = 1 - distancia coseno (1 = idéntico, 0 = nada que ver).
-- ---------------------------------------------------------------------
create or replace function public.buscar_casos(
  consulta        extensions.vector(1024),
  cantidad        int   default 3,
  similitud_min   float default 0.3
)
returns table (
  caso_id            bigint,
  codigo             text,
  sector             text,
  causa              text,
  accion             text,
  resultado          text,
  renovo             boolean,
  caida_puntualidad  numeric,
  quejas             int,
  caida_nps          int,
  relato             text,
  similitud          float
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  select h.id, h.codigo, h.sector, h.causa, h.accion, h.resultado, h.renovo,
         h.caida_puntualidad, h.quejas, h.caida_nps, h.relato,
         1 - (v.embedding <=> consulta) as similitud
  from casos_vectores v
  join casos_historicos h on h.id = v.caso_id
  where 1 - (v.embedding <=> consulta) >= similitud_min
  order by v.embedding <=> consulta
  limit least(greatest(cantidad, 1), 10);
$$;

revoke all on function public.buscar_casos(extensions.vector, int, float) from public;
grant execute on function public.buscar_casos(extensions.vector, int, float) to anon, authenticated;
