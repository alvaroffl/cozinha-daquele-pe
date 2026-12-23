-- Cupom de desconto no pedido (specs/loja.md, seções 2 e 4).
-- Como rodar: painel do Supabase → SQL Editor → New query → colar tudo → Run.
-- Rode depois dos anteriores e ANTES de publicar o site que aceita o cupom.
-- O site antigo continua funcionando depois deste SQL: os dois campos novos têm valor padrão.
-- Pode rodar de novo sem perder nada.

-- O pedido guarda qual cupom foi usado e quanto descontou do subtotal.
alter table public.pedidos add column if not exists cupom text;
alter table public.pedidos add column if not exists desconto_centavos int not null default 0;

alter table public.pedidos drop constraint if exists pedidos_desconto_check;
alter table public.pedidos add constraint pedidos_desconto_check
  check (desconto_centavos >= 0 and desconto_centavos <= subtotal_centavos);

-- criar_pedido passa a receber o cupom (nome e percentual, que o servidor do site
-- já conferiu) e abate o desconto do subtotal. O desconto é calculado aqui, com os
-- preços do banco, nunca recebido pronto. O cupom vale só sobre os potes, não sobre o frete.
drop function if exists public.criar_pedido(text, jsonb, jsonb, jsonb, jsonb);

create or replace function public.criar_pedido(
  p_codigo text, p_cliente jsonb, p_endereco jsonb, p_itens jsonb, p_entrega jsonb,
  p_cupom text default null, p_desconto_pct int default 0
) returns jsonb
language plpgsql set search_path = '' as $$
declare
  v_pedido    uuid;
  v_subtotal  int := 0;
  v_desconto  int := 0;
  v_frete     int;
  v_item      jsonb;
  v_pote      public.potes;
  v_qtd       int;
  v_saida     jsonb := '[]'::jsonb;
begin
  v_frete := (p_entrega->>'frete_centavos')::int;
  if v_frete is null or v_frete < 0 or coalesce(p_entrega->>'tipo', '') not in ('retirada', 'local', 'envio') then
    raise exception 'entrega_invalida';
  end if;
  -- A retirada com a Rosangela não tem frete.
  if p_entrega->>'tipo' = 'retirada' and v_frete <> 0 then
    raise exception 'entrega_invalida';
  end if;

  -- Cupom: sem nome, o percentual tem de ser zero; com nome, entre 1 e 100.
  if p_desconto_pct is null or p_desconto_pct < 0 or p_desconto_pct > 100
     or (coalesce(p_cupom, '') = '') <> (p_desconto_pct = 0) then
    raise exception 'cupom_invalido';
  end if;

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

  -- Mesma conta de src/lib/desconto.ts: arredonda para o centavo mais perto (meio centavo sobe).
  v_desconto := floor((v_subtotal * p_desconto_pct + 50) / 100.0)::int;

  insert into public.pedidos (codigo, cliente_nome, cliente_email, cliente_celular, cliente_cpf, endereco,
                              entrega_tipo, entrega_servico, entrega_servico_id, entrega_prazo_dias,
                              subtotal_centavos, frete_centavos, total_centavos, cupom, desconto_centavos)
  values (p_codigo, p_cliente->>'nome', p_cliente->>'email', p_cliente->>'celular', p_cliente->>'cpf', p_endereco,
          p_entrega->>'tipo', p_entrega->>'servico', p_entrega->>'servico_id', (p_entrega->>'prazo_dias')::int,
          v_subtotal, v_frete, v_subtotal - v_desconto + v_frete, nullif(p_cupom, ''), v_desconto)
  returning id into v_pedido;

  insert into public.itens_pedido (pedido_id, slug, peso_g, nome_produto, preco_unitario_centavos, quantidade)
  select v_pedido, i->>'slug', (i->>'peso_g')::int, i->>'nome', (i->>'preco_centavos')::int, (i->>'quantidade')::int
  from jsonb_array_elements(v_saida) i;

  return jsonb_build_object('codigo', p_codigo, 'subtotal_centavos', v_subtotal, 'frete_centavos', v_frete,
                            'desconto_centavos', v_desconto, 'cupom', nullif(p_cupom, ''),
                            'total_centavos', v_subtotal - v_desconto + v_frete, 'itens', v_saida);
end $$;

revoke execute on function public.criar_pedido(text, jsonb, jsonb, jsonb, jsonb, text, int) from public, anon, authenticated;
grant execute on function public.criar_pedido(text, jsonb, jsonb, jsonb, jsonb, text, int) to service_role;

-- Atualiza a lista de funções da API.
notify pgrst, 'reload schema';
