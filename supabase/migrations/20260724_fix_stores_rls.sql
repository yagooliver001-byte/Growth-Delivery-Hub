-- ==============================================================
-- RLS Fix for Stores Table
-- ==============================================================

-- Habilita RLS na tabela (caso não esteja habilitado)
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

-- ==============================================================
-- Org Member Policies
-- ==============================================================

-- Política de SELECT para membros da organização
DROP POLICY IF EXISTS "Stores: org member view" ON public.stores;
CREATE POLICY "Stores: org member view" 
  ON public.stores 
  FOR SELECT
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM public.organization_users 
      WHERE user_id = auth.uid()
    )
  );

-- Política de INSERT para membros da organização
DROP POLICY IF EXISTS "Stores: org member insert" ON public.stores;
CREATE POLICY "Stores: org member insert"
  ON public.stores 
  FOR INSERT
  WITH CHECK (
    organization_id IN (
      SELECT organization_id 
      FROM public.organization_users 
      WHERE user_id = auth.uid()
    )
  );

-- Política de UPDATE para membros da organização
DROP POLICY IF EXISTS "Stores: org member update" ON public.stores;
CREATE POLICY "Stores: org member update"
  ON public.stores 
  FOR UPDATE
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM public.organization_users 
      WHERE user_id = auth.uid()
    )
  );

-- Política de DELETE para membros da organização
DROP POLICY IF EXISTS "Stores: org member delete" ON public.stores;
CREATE POLICY "Stores: org member delete"
  ON public.stores 
  FOR DELETE
  USING (
    organization_id IN (
      SELECT organization_id 
      FROM public.organization_users 
      WHERE user_id = auth.uid()
    )
  );

-- ==============================================================
-- Super Admin Policies
-- ==============================================================

-- Política para super admin (opcional, mantendo o padrão do sistema)
DROP POLICY IF EXISTS "Stores: super admin all" ON public.stores;
CREATE POLICY "Stores: super admin all" 
  ON public.stores 
  FOR ALL
  USING (public.is_super_admin());
