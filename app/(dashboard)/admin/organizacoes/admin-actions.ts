"use server"

import { createClient } from "@supabase/supabase-js"
import { slugify } from "@/lib/slugify"

// Usamos a Service Role para operações administrativas
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("ERRO: Variáveis de ambiente do Supabase não encontradas!")
}

const supabaseAdmin = createClient(supabaseUrl!, supabaseServiceKey!)

export async function createOrganizationWithOwner(formData: any) {
  console.log("Iniciando criação de organização para:", formData.name)
  try {
    // 1. Criar o Usuário no Auth
    console.log("Passo 1: Criando usuário no Auth...")
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: formData.ownerEmail,
      password: formData.ownerPassword,
      email_confirm: true,
      user_metadata: {
        full_name: formData.ownerName,
      }
    })

    if (authError) {
      console.error("Erro no Auth:", authError)
      if (authError.code === 'email_exists' || authError.message.includes("already registered")) {
        throw new Error("Este e-mail de responsável já está cadastrado no sistema. Use um e-mail diferente.")
      }
      throw authError
    }
    console.log("Usuário criado com ID:", authUser.user.id)

    // 2. Criar a Organização
    console.log("Passo 2: Criando organização no DB...")
    const { data: org, error: orgError } = await supabaseAdmin
      .from('organizations')
      .insert({
        name: formData.name,
        slug: formData.slug || slugify(formData.name),
        status: formData.status,
        max_stores: formData.max_stores || 1
      })
      .select()
      .single()

    if (orgError) {
      console.error("Erro na tabela organizations:", orgError)
      if (orgError.code === '23505') {
        throw new Error("Já existe uma organização com este nome ou endereço (slug).")
      }
      throw new Error(`Erro no banco: ${orgError.message}`)
    }
    console.log("Organização criada com ID:", org.id)

    // 3. Criar Vínculo de Owner
    console.log("Passo 3: Vinculando dono...")
    const { error: memberError } = await supabaseAdmin
      .from('organization_users')
      .insert({
        organization_id: org.id,
        user_id: authUser.user.id,
        role: 'owner',
        status: 'active',
        is_default: true
      })

    if (memberError) {
      console.error("Erro na tabela organization_users:", memberError)
      throw new Error("Organização criada, mas houve um erro ao vincular o dono.")
    }

    // 4. Salvar features selecionadas
    console.log("Passo 4: Salvando funcionalidades...")
    if (formData.features && formData.features.length > 0) {
      try {
        const { data: featuresData } = await supabaseAdmin
          .from('features')
          .select('id, key')
          .in('key', formData.features)

        if (featuresData && featuresData.length > 0) {
          const featureLinks = featuresData.map(f => ({
            organization_id: org.id,
            feature_id: f.id,
            enabled: true
          }))

          await supabaseAdmin
            .from('organization_features')
            .insert(featureLinks)
        }
      } catch (featErr) {
        console.warn("Aviso: Erro ao salvar funcionalidades (tabela pode estar ausente).", featErr)
        // Não travamos o processo principal por causa das features
      }
    }

    console.log("Sucesso total!")
    return { success: true, orgId: org.id }
  } catch (error: any) {
    console.error("Erro na Server Action:", error)
    return { success: false, error: error.message || "Erro interno no servidor" }
  }
}

export async function updateOrganization(orgId: string, formData: any) {
  console.log("Iniciando atualização da organização:", orgId)
  try {
    const { data: org, error: orgError } = await supabaseAdmin
      .from('organizations')
      .update({
        name: formData.name,
        slug: formData.slug || slugify(formData.name),
        status: formData.status,
        max_stores: formData.max_stores
      })
      .eq('id', orgId)
      .select()
      .single()

    if (orgError) {
      console.error("Erro ao atualizar organização:", orgError)
      throw new Error(`Erro no banco: ${orgError.message}`)
    }

    // Opcional: Atualizar features se necessário
    if (formData.features) {
      // Primeiro remove as existentes
      await supabaseAdmin
        .from('organization_features')
        .delete()
        .eq('organization_id', orgId)

      // Depois insere as novas
      if (formData.features.length > 0) {
        const { data: featuresData } = await supabaseAdmin
          .from('features')
          .select('id, key')
          .in('key', formData.features)

        if (featuresData && featuresData.length > 0) {
          const featureLinks = featuresData.map(f => ({
            organization_id: orgId,
            feature_id: f.id,
            enabled: true
          }))

          await supabaseAdmin
            .from('organization_features')
            .insert(featureLinks)
        }
      }
    }

    return { success: true, org }
  } catch (error: any) {
    console.error("Erro ao atualizar organização:", error)
    return { success: false, error: error.message || "Erro interno ao atualizar" }
  }
}

export async function deleteOrganization(orgId: string) {
  console.log("Iniciando exclusão da organização:", orgId)
  try {
    // 1. Buscar usuários vinculados para remover do Auth se necessário
    // (Pode ser perigoso remover do Auth se o usuário pertencer a outras orgs, 
    // então aqui vamos apenas remover o vínculo e a org por enquanto)
    
    // As tabelas vinculadas (organization_users, organization_features) devem ter 
    // ON DELETE CASCADE. Se não tiverem, precisaremos remover manualmente.
    
    const { error: deleteError } = await supabaseAdmin
      .from('organizations')
      .delete()
      .eq('id', orgId)

    if (deleteError) {
      console.error("Erro ao excluir organização:", deleteError)
      throw new Error(`Erro no banco: ${deleteError.message}`)
    }

    return { success: true }
  } catch (error: any) {
    console.error("Erro ao excluir organização:", error)
    return { success: false, error: error.message || "Erro interno ao excluir" }
  }
}
