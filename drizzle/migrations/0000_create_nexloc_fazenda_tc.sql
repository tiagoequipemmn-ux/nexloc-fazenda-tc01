CREATE TABLE public.maquinas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL,
  nome text NOT NULL DEFAULT '',
  marca_modelo text NOT NULL DEFAULT '',
  ano integer,
  horimetro numeric NOT NULL DEFAULT 0,
  foto_url text,
  observacoes text NOT NULL DEFAULT '',
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.sistemas_manutencao (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  maquina_id uuid NOT NULL REFERENCES public.maquinas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  intervalo_horas numeric NOT NULL DEFAULT 250,
  ultima_troca_h numeric,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sistemas_manutencao_maquina_idx ON public.sistemas_manutencao (maquina_id);
CREATE TABLE public.leituras_horimetro (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  maquina_id uuid NOT NULL REFERENCES public.maquinas(id) ON DELETE CASCADE,
  horas numeric NOT NULL,
  data date NOT NULL DEFAULT current_date,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX leituras_horimetro_maquina_idx ON public.leituras_horimetro (maquina_id);
CREATE TABLE public.servicos_maquina (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  maquina_id uuid NOT NULL REFERENCES public.maquinas(id) ON DELETE CASCADE,
  sistema_id uuid REFERENCES public.sistemas_manutencao(id) ON DELETE SET NULL,
  descricao text NOT NULL DEFAULT '',
  data date NOT NULL DEFAULT current_date,
  horimetro numeric,
  valor numeric NOT NULL DEFAULT 0,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX servicos_maquina_maquina_idx ON public.servicos_maquina (maquina_id);
CREATE INDEX servicos_maquina_sistema_idx ON public.servicos_maquina (sistema_id);
CREATE TABLE public.checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  maquina_id uuid NOT NULL REFERENCES public.maquinas(id) ON DELETE CASCADE,
  data date NOT NULL DEFAULT current_date,
  itens jsonb NOT NULL DEFAULT '[]'::jsonb,
  observacoes text NOT NULL DEFAULT '',
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX checklists_maquina_idx ON public.checklists (maquina_id);
CREATE TABLE public.custos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  maquina_id uuid REFERENCES public.maquinas(id) ON DELETE SET NULL,
  categoria text NOT NULL DEFAULT 'outros',
  descricao text NOT NULL DEFAULT '',
  quantidade numeric NOT NULL DEFAULT 1,
  preco_unitario numeric NOT NULL DEFAULT 0,
  data date NOT NULL DEFAULT current_date,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX custos_maquina_idx ON public.custos (maquina_id);
CREATE TABLE public.lotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  hectares numeric NOT NULL DEFAULT 0,
  capim text NOT NULL DEFAULT '',
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.fazenda_lancamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL DEFAULT 'insumos',
  descricao text NOT NULL DEFAULT '',
  valor numeric NOT NULL DEFAULT 0,
  pago boolean NOT NULL DEFAULT false,
  lote_id uuid REFERENCES public.lotes(id) ON DELETE SET NULL,
  data date NOT NULL DEFAULT current_date,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX fazenda_lancamentos_lote_idx ON public.fazenda_lancamentos (lote_id);
CREATE TABLE public.gado_grupos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  lote_id uuid REFERENCES public.lotes(id) ON DELETE SET NULL,
  quantidade integer NOT NULL DEFAULT 0,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gado_grupos_lote_idx ON public.gado_grupos (lote_id);
CREATE TABLE public.gado_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grupo_id uuid NOT NULL REFERENCES public.gado_grupos(id) ON DELETE CASCADE,
  tipo text NOT NULL,
  quantidade integer NOT NULL DEFAULT 0,
  peso_medio numeric,
  grupo_destino_id uuid REFERENCES public.gado_grupos(id) ON DELETE SET NULL,
  observacao text NOT NULL DEFAULT '',
  data date NOT NULL DEFAULT current_date,
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gado_eventos_grupo_idx ON public.gado_eventos (grupo_id);
CREATE INDEX gado_eventos_destino_idx ON public.gado_eventos (grupo_destino_id);
CREATE TABLE public.implementos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  foto_url text,
  nota_url text,
  observacoes text NOT NULL DEFAULT '',
  autor text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.atividades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  autor text NOT NULL DEFAULT '',
  area text NOT NULL DEFAULT 'geral',
  mensagem text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX atividades_created_idx ON public.atividades (created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.maquinas, public.sistemas_manutencao, public.leituras_horimetro, public.servicos_maquina, public.checklists, public.custos, public.lotes, public.fazenda_lancamentos, public.gado_grupos, public.gado_eventos, public.implementos, public.atividades TO anon, authenticated;
GRANT ALL ON public.maquinas, public.sistemas_manutencao, public.leituras_horimetro, public.servicos_maquina, public.checklists, public.custos, public.lotes, public.fazenda_lancamentos, public.gado_grupos, public.gado_eventos, public.implementos, public.atividades TO service_role;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['maquinas','sistemas_manutencao','leituras_horimetro','servicos_maquina','checklists','custos','lotes','fazenda_lancamentos','gado_grupos','gado_eventos','implementos','atividades'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Equipe pode ver" ON public.%I FOR SELECT TO anon, authenticated USING (true)', t);
    EXECUTE format('CREATE POLICY "Equipe pode criar" ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (true)', t);
    EXECUTE format('CREATE POLICY "Equipe pode editar" ON public.%I FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true)', t);
    EXECUTE format('CREATE POLICY "Equipe pode excluir" ON public.%I FOR DELETE TO anon, authenticated USING (true)', t);
    EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
  END LOOP;
END $$;

-- Contagem do gado acompanha os eventos
CREATE OR REPLACE FUNCTION public.aplicar_evento_gado()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  ev public.gado_eventos;
  sinal integer;
  delta integer := 0;
BEGIN
  IF TG_OP = 'INSERT' THEN ev := NEW; sinal := 1; ELSE ev := OLD; sinal := -1; END IF;
  IF TG_OP = 'DELETE' AND NOT EXISTS (SELECT 1 FROM public.gado_grupos g WHERE g.id = ev.grupo_id) THEN
    RETURN NULL;
  END IF;
  IF ev.tipo IN ('nascimento', 'compra') THEN delta := ev.quantidade;
  ELSIF ev.tipo IN ('venda', 'morte', 'transferencia') THEN delta := -ev.quantidade;
  END IF;
  IF delta <> 0 THEN
    UPDATE public.gado_grupos SET quantidade = GREATEST(0, quantidade + sinal * delta) WHERE id = ev.grupo_id;
    IF ev.tipo = 'transferencia' AND ev.grupo_destino_id IS NOT NULL THEN
      UPDATE public.gado_grupos SET quantidade = GREATEST(0, quantidade - sinal * delta) WHERE id = ev.grupo_destino_id;
    END IF;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER gado_eventos_contagem AFTER INSERT OR DELETE ON public.gado_eventos
  FOR EACH ROW EXECUTE FUNCTION public.aplicar_evento_gado();

-- Fotos
CREATE POLICY "Equipe pode ver fotos" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'fotos');
CREATE POLICY "Equipe pode enviar fotos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'fotos');

-- Dados iniciais
INSERT INTO public.maquinas (id, codigo, nome, marca_modelo, ano, horimetro, observacoes, autor) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'NX-01', 'Retroescavadeira', 'CASE 580N', 2023, 8912.9, '', 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a2', 'TR-01', 'Trator de pneu', '', NULL, 0, 'Trator bem antigo — dados a completar.', 'Sistema');
INSERT INTO public.sistemas_manutencao (maquina_id, nome, intervalo_horas, ultima_troca_h, autor) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'Óleo do motor', 250, 8886.1, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Filtros de ar', 250, NULL, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Filtros de combustível', 500, NULL, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Óleo hidráulico', 1000, NULL, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Transmissão', 1000, NULL, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Eixos', 1000, NULL, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Arrefecimento', 2000, NULL, 'Sistema');
INSERT INTO public.servicos_maquina (maquina_id, descricao, valor, autor) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'Serviço 1 — completar descrição', 60, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Serviço 2 — completar descrição', 50, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Serviço 3 — completar descrição', 70, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Serviço 4 — completar descrição', 46, 'Sistema'),
  ('00000000-0000-0000-0000-0000000000a1', 'Serviço 5 — completar descrição', 60, 'Sistema');
INSERT INTO public.implementos (nome, autor) VALUES
  ('Roçadeira de arrasto', 'Sistema'), ('Grade aradora', 'Sistema'), ('Perfuradeira de solo', 'Sistema'), ('Motosserra', 'Sistema'), ('Roçadeira', 'Sistema');