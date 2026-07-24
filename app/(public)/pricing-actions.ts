"use server"

import { createClient } from "@supabase/supabase-js"
import { createClient as createServerClient } from "@/lib/supabase/server"
import { slugify } from "@/lib/slugify"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabaseAdmin = createClient(supabaseUrl!, supabaseServiceKey!)

export async function createOrganizationFromPlan(planName: string, maxStores: number) {
  try {
    // 1. Obter a sessão do usuário atual usando o cliente seguro do servidor (cookies)
    const supabaseUserClient = await createServerClient()
    const { data: { user }, error: authError } = await supabaseUserClient.auth.getUser()

    if (authError || !user) {
      // Usuário não autenticado, avisamos ao frontend para redirecionar ao signup
      return { success: false, redirect: `/signup?plan=${planName}` }
    }

    // 2. Criar Organização no DB (Usando Service Role para bypass de RLS de Admin se necessário)
    // Geramos um nome padrão que o usuário pode alterar depois
    const orgName = `Organização de ${user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuário'}`
    const baseSlug = slugify(orgName)
    const uniqueSlug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`

    const { data: org, error: orgError } = await supabaseAdmin
      .from('organizations')
      .insert({
        name: orgName,
        slug: uniqueSlug,
        status: 'active', // Vamos liberar como ativo para o MVP (ou trial)
        max_stores: maxStores
        // NOTA: plan_id omitido por enquanto se a tabela plans não estiver populada
      })
      .select()
      .single()

    if (orgError) {
      console.error("Erro ao criar organização:", orgError)
      throw new Error("Não foi possível criar a organização no momento.")
    }

    // 3. Vincular o usuário como Owner
    const { error: memberError } = await supabaseAdmin
      .from('organization_users')
      .insert({
        organization_id: org.id,
        user_id: user.id,
        role: 'owner',
        status: 'active',
        is_default: true
      })

    if (memberError) {
      console.error("Erro ao vincular dono:", memberError)
      // Ideal seria fazer rollback da organização aqui num ambiente real
      throw new Error("Organização criada, mas houve erro ao vincular o usuário.")
    }

    return { success: true, redirect: '/dashboard' }
  } catch (error: any) {
    console.error("Erro no Pricing Action:", error)
    return { success: false, error: error.message }
  }
}
