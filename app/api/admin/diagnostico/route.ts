import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
  try {
    const { action, query } = await request.json();

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    
    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: 'Variáveis de ambiente não configuradas' }, { status: 500 });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    if (action === 'list_tables') {
      const { data, error } = await supabaseAdmin.rpc('get_tables_structure'); // Se existir rpc
      // Fallback: consulta direta via SQL se permitido
      const { data: tables, error: tableError } = await supabaseAdmin.from('stores').select('id').limit(1);
      
      return NextResponse.json({ 
        status: 'online', 
        tables_accessible: !tableError,
        auth_user: (await supabaseAdmin.auth.getUser()).data.user?.email
      });
    }

    if (action === 'execute_sql') {
      // Nota: O Supabase-js não permite rodar SQL arbitrário facilmente sem RPC.
      // Vamos usar este endpoint para testar a existência de colunas específicas.
      const { data, error } = await supabaseAdmin.from(query.table).select(query.columns).limit(1);
      if (error) return NextResponse.json({ error }, { status: 400 });
      return NextResponse.json({ data });
    }

    return NextResponse.json({ message: 'Ação não reconhecida' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
