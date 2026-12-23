-- Banco da loja Cozinha D'aquele pé (specs/loja.md).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Pode rodar de novo sem perder nada: só cria o que ainda não existe e não
-- muda preços nem estoque que a Rosangela já ajustou.
--
-- Segurança: todas as tabelas ficam com RLS ligado e sem nenhuma permissão
-- para o público (anon e authenticated). Só o servidor do site, com a chave
-- secreta (service_role), lê e grava.

-- ---------------------------------------------------------------------------
-- Potes à venda: o que a Rosangela muda no dia a dia.
-- Os textos, as fotos e os potes 3D ficam no código do site.
-- ---------------------------------------------------------------------------
create table if not exists public.potes (
  slug            text not null,
  peso_g          int  not null check (peso_g > 0),
  nome            text not null,
  preco_centavos  int  not null check (preco_centavos > 0),
  disponivel      boolean not null default true,
  estoque         int  check (estoque is null or estoque >= 0),
  atualizado_em   timestamptz not null default now(),
  primary key (slug, peso_g)
);
comment on table  public.potes is 'Preço e disponibilidade de cada pote. Desmarque "disponivel" para mostrar como esgotado.';
comment on column public.potes.preco_centavos is 'Preço em centavos: 3200 = R$ 32,00.';
comment on column public.potes.estoque is 'Vazio = sem limite. Com número, baixa sozinho a cada venda e vira esgotado no zero.';

-- Cidades com entrega da própria Rosangela. Começam desligadas até a taxa chegar.
create table if not exists public.entregas_locais (
  cidade         text primary key,
  uf             text not null default 'RJ',
  taxa_centavos  int  check (taxa_centavos is null or taxa_centavos >= 0),
  ativo          boolean not null default false
);
comment on table public.entregas_locais is 'Entrega própria. Só liga (ativo) com a taxa preenchida, em centavos.';

-- ---------------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.situacao_pedido as enum
    ('aguardando_pagamento', 'pago', 'em_preparo', 'enviado', 'entregue', 'cancelado');
exception when duplicate_object then null; end $$;

create table if not exists public.pedidos (
  id                   uuid primary key default gen_random_uuid(),
  codigo               text not null unique check (codigo ~ '^[A-Z2-9]{8}$'),
  situacao             public.situacao_pedido not null default 'aguardando_pagamento',
  cliente_nome         text not null,
  cliente_email        text not null,
  cliente_celular      text not null,
  cliente_cpf          text not null,
  endereco             jsonb not null,
  entrega_tipo         text not null default 'combinar' check (entrega_tipo in ('combinar', 'local', 'envio')),
  entrega_servico      text,
  entrega_servico_id   int,
  entrega_prazo_dias   int,
  subtotal_centavos    int not null check (subtotal_centavos > 0),
  frete_centavos       int not null default 0 check (frete_centavos >= 0),
  total_centavos       int not null check (total_centavos > 0),
  mp_preferencia_id    text,
  mp_pagamento_id      text,
  rastreio             text,
  observacao_interna   text,
  criado_em            timestamptz not null default now(),
  pago_em              timestamptz,
  atualizado_em        timestamptz not null default now()
);
create index if not exists pedidos_situacao_idx on public.pedidos (situacao, criado_em desc);

create table if not exists public.itens_pedido (
  id                       uuid primary key default gen_random_uuid(),
  pedido_id                uuid not null references public.pedidos (id) on delete cascade,
  slug                     text not null,
  peso_g                   int  not null,
  nome_produto             text not null,
  preco_unitario_centavos  int  not null check (preco_unitario_centavos > 0),
  quantidade               int  not null check (quantidade between 1 and 20)
);
create index if not exists itens_pedido_pedido_idx on public.itens_pedido (pedido_id);

-- Cada aviso do Mercado Pago, para auditoria e para não processar o mesmo duas vezes.
create table if not exists public.eventos_pagamento (
  id               uuid primary key default gen_random_uuid(),
  pedido_id        uuid references public.pedidos (id) on delete set null,
  mp_pagamento_id  text not null,
  status_mp        text not null,
  resultado        text,
  recebido_em      timestamptz not null default now(),
  unique (mp_pagamento_id, status_mp)
);

-- atualizado_em sozinho
create or replace function public.marcar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end $$;

drop trigger if exists potes_atualizacao on public.potes;
create trigger potes_atualizacao before update on public.potes
  for each row execute function public.marcar_atualizacao();
drop trigger if exists pedidos_atualizacao on public.pedidos;
create trigger pedidos_atualizacao before update on public.pedidos
  for each row execute function public.marcar_atualizacao();

-- ---------------------------------------------------------------------------
-- criar_pedido: confere preços e disponibilidade NO BANCO e grava o pedido
-- com os itens numa transação só. Nada do que vem do navegador define preço.
-- Erros: 'sacola_vazia' e 'esgotado' (com o pote em DETAIL, no formato slug/peso).
-- ---------------------------------------------------------------------------
create or replace function public.criar_pedido(
  p_codigo text, p_cliente jsonb, p_endereco jsonb, p_itens jsonb
) returns jsonb
language plpgsql set search_path = '' as $$
declare
  v_pedido   uuid;
  v_subtotal int := 0;
  v_item     jsonb;
  v_pote     public.potes;
  v_qtd      int;
  v_saida    jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) = 0 then
    raise exception 'sacola_vazia';
  end if;

  for v_item in select * from jsonb_array_elements(p_itens) loop
    v_qtd := (v_item->>'quantidade')::int;
    select * into v_pote from public.potes
      where slug = v_item->>'slug' and peso_g = (v_item->>'peso_g')::int;
    if not found or not v_pote.disponivel or v_qtd is null or v_qtd < 1 or v_qtd > 20
       or (v_pote.estoque is not null and v_pote.estoque < v_qtd) then
      raise exception 'esgotado' using detail = concat(v_item->>'slug', '/', v_item->>'peso_g');
    end if;
    v_subtotal := v_subtotal + v_pote.preco_centavos * v_qtd;
    v_saida := v_saida || jsonb_build_object(
      'slug', v_pote.slug, 'peso_g', v_pote.peso_g, 'nome', v_pote.nome,
      'preco_centavos', v_pote.preco_centavos, 'quantidade', v_qtd);
  end loop;

  insert into public.pedidos (codigo, cliente_nome, cliente_email, cliente_celular, cliente_cpf,
                              endereco, subtotal_centavos, total_centavos)
  values (p_codigo, p_cliente->>'nome', p_cliente->>'email', p_cliente->>'celular', p_cliente->>'cpf',
          p_endereco, v_subtotal, v_subtotal)
  returning id into v_pedido;

  insert into public.itens_pedido (pedido_id, slug, peso_g, nome_produto, preco_unitario_centavos, quantidade)
  select v_pedido, i->>'slug', (i->>'peso_g')::int, i->>'nome', (i->>'preco_centavos')::int, (i->>'quantidade')::int
  from jsonb_array_elements(v_saida) i;

  return jsonb_build_object('codigo', p_codigo, 'subtotal_centavos', v_subtotal,
                            'total_centavos', v_subtotal, 'itens', v_saida);
end $$;

-- ---------------------------------------------------------------------------
-- registrar_pagamento: chamado pelo webhook depois de conferir a assinatura e
-- consultar o pagamento na API do Mercado Pago. Tudo numa transação só.
-- Devolve: repetido | sem_pedido | valor_diferente | pago | ja_estava_pago |
--          cancelado | sem_efeito
-- ---------------------------------------------------------------------------
create or replace function public.registrar_pagamento(
  p_codigo text, p_mp_pagamento_id text, p_status text, p_valor_centavos int
) returns text
language plpgsql set search_path = '' as $$
declare
  v_pedido    public.pedidos;
  v_evento    uuid;
  v_resultado text;
  v_falta     text;
begin
  insert into public.eventos_pagamento (mp_pagamento_id, status_mp)
  values (p_mp_pagamento_id, p_status)
  on conflict (mp_pagamento_id, status_mp) do nothing
  returning id into v_evento;
  if v_evento is null then return 'repetido'; end if;

  select * into v_pedido from public.pedidos where codigo = p_codigo for update;
  if not found then
    v_resultado := 'sem_pedido';
  elsif p_status = 'approved' then
    if p_valor_centavos <> v_pedido.total_centavos then
      update public.pedidos set observacao_interna = concat_ws(E'\n', observacao_interna,
        format('Pagamento %s aprovado com valor diferente do pedido (%s centavos). Conferir no Mercado Pago.',
               p_mp_pagamento_id, p_valor_centavos))
      where id = v_pedido.id;
      v_resultado := 'valor_diferente';
    elsif v_pedido.situacao <> 'aguardando_pagamento' then
      v_resultado := 'ja_estava_pago';
    else
      -- Baixa de estoque. Se faltar, o pedido fica pago e a Rosangela é avisada.
      select string_agg(format('%s (%s g)', p.nome, p.peso_g), ', ') into v_falta
      from public.itens_pedido i join public.potes p on p.slug = i.slug and p.peso_g = i.peso_g
      where i.pedido_id = v_pedido.id and p.estoque is not null and p.estoque < i.quantidade;

      update public.potes p set estoque = greatest(p.estoque - i.quantidade, 0)
      from public.itens_pedido i
      where i.pedido_id = v_pedido.id and p.slug = i.slug and p.peso_g = i.peso_g and p.estoque is not null;

      update public.pedidos set situacao = 'pago', pago_em = now(), mp_pagamento_id = p_mp_pagamento_id,
        observacao_interna = case when v_falta is null then observacao_interna
          else concat_ws(E'\n', observacao_interna, 'Estoque acabou antes deste pedido: ' || v_falta) end
      where id = v_pedido.id;
      v_resultado := 'pago';
    end if;
  elsif p_status in ('refunded', 'charged_back') then
    update public.pedidos set situacao = 'cancelado',
      observacao_interna = concat_ws(E'\n', observacao_interna,
        format('Pagamento %s %s pelo Mercado Pago.', p_mp_pagamento_id,
               case p_status when 'refunded' then 'devolvido' else 'contestado' end))
    where id = v_pedido.id;
    v_resultado := 'cancelado';
  else
    v_resultado := 'sem_efeito';
  end if;

  update public.eventos_pagamento set pedido_id = v_pedido.id, resultado = v_resultado where id = v_evento;
  return v_resultado;
end $$;

-- ---------------------------------------------------------------------------
-- Permissões: nada para o público; tudo só para o servidor do site.
-- ---------------------------------------------------------------------------
alter table public.potes             enable row level security;
alter table public.entregas_locais   enable row level security;
alter table public.pedidos           enable row level security;
alter table public.itens_pedido      enable row level security;
alter table public.eventos_pagamento enable row level security;

revoke all on public.potes, public.entregas_locais, public.pedidos, public.itens_pedido, public.eventos_pagamento
  from anon, authenticated;
grant select, insert, update, delete on public.potes, public.entregas_locais, public.pedidos,
  public.itens_pedido, public.eventos_pagamento to service_role;

revoke execute on function public.criar_pedido(text, jsonb, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.registrar_pagamento(text, text, text, int) from public, anon, authenticated;
revoke execute on function public.marcar_atualizacao() from public, anon, authenticated;
grant execute on function public.criar_pedido(text, jsonb, jsonb, jsonb) to service_role;
grant execute on function public.registrar_pagamento(text, text, text, int) to service_role;

-- ---------------------------------------------------------------------------
-- Dados iniciais (não sobrescreve o que já existe)
-- ---------------------------------------------------------------------------
insert into public.potes (slug, peso_g, nome, preco_centavos) values
  ('frutas-vermelhas', 150, 'Geleia Artesanal de Frutas Vermelhas', 2000),
  ('frutas-vermelhas', 250, 'Geleia Artesanal de Frutas Vermelhas', 3200),
  ('frutas-amarelas', 150, 'Geleia Artesanal de Frutas Amarelas', 2000),
  ('frutas-amarelas', 250, 'Geleia Artesanal de Frutas Amarelas', 3200),
  ('laranja', 150, 'Geleia Artesanal de Laranja', 2000),
  ('laranja', 250, 'Geleia Artesanal de Laranja', 3200),
  ('manga-cardamomo', 150, 'Geleia de Manga com Cardamomo', 2000),
  ('manga-cardamomo', 250, 'Geleia de Manga com Cardamomo', 3200),
  ('mexirica', 150, 'Geleia Artesanal de Mexirica', 2000),
  ('mexirica', 250, 'Geleia Artesanal de Mexirica', 3200),
  ('laranja-baia-casquinhas', 150, 'Geleia de Laranja Baía com Casquinhas', 2000),
  ('laranja-baia-casquinhas', 250, 'Geleia de Laranja Baía com Casquinhas', 3200),
  ('damasco-laranja', 150, 'Geleia de Damasco com Laranja', 2000),
  ('damasco-laranja', 250, 'Geleia de Damasco com Laranja', 3200),
  ('abacaxi', 150, 'Geleia Artesanal de Abacaxi', 2000),
  ('abacaxi', 250, 'Geleia Artesanal de Abacaxi', 3200),
  ('amora', 150, 'Geleia Artesanal de Amora', 2000),
  ('amora', 250, 'Geleia Artesanal de Amora', 3200),
  ('goiaba', 150, 'Geleia Artesanal de Goiaba', 2000),
  ('goiaba', 250, 'Geleia Artesanal de Goiaba', 3200),
  ('pessego', 150, 'Geleia Artesanal de Pêssego', 2000),
  ('pessego', 250, 'Geleia Artesanal de Pêssego', 3200),
  ('pimenta-agridoce', 150, 'Geleia Artesanal de Pimenta Agridoce', 2000),
  ('pimenta-agridoce', 250, 'Geleia Artesanal de Pimenta Agridoce', 3200),
  ('limao-siciliano-pimenta', 150, 'Geleia de Limão Siciliano, Pimenta e Tomilho', 2000),
  ('limao-siciliano-pimenta', 250, 'Geleia de Limão Siciliano, Pimenta e Tomilho', 3200),
  ('abacaxi-pimenta', 150, 'Geleia de Abacaxi com Pimenta', 2000),
  ('abacaxi-pimenta', 250, 'Geleia de Abacaxi com Pimenta', 3200),
  ('abacaxi-hortela', 150, 'Geleia de Abacaxi com Hortelã', 2000),
  ('abacaxi-hortela', 250, 'Geleia de Abacaxi com Hortelã', 3200),
  ('peras-ao-vinho', 150, 'Geleia de Peras ao Vinho', 2000),
  ('peras-ao-vinho', 250, 'Geleia de Peras ao Vinho', 3200),
  ('laranja-gengibre', 150, 'Geleia de Laranja com Gengibre', 2000),
  ('laranja-gengibre', 250, 'Geleia de Laranja com Gengibre', 3200),
  ('caponata-berinjela', 200, 'Caponata de Berinjela', 2800)
on conflict (slug, peso_g) do nothing;

insert into public.entregas_locais (cidade) values
  ('Três Rios'), ('Areal'), ('Comendador Levy Gasparian'), ('Sapucaia'), ('Posse')
on conflict (cidade) do nothing;

-- Atualiza a lista de tabelas da API depois das mudanças.
notify pgrst, 'reload schema';
