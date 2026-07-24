'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, RefreshCw, ServerCrash, Store, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function IFoodIntegrationPage() {
  const { toast } = useToast();
  
  // States
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [hasCredentials, setHasCredentials] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  
  const [availableMerchants, setAvailableMerchants] = useState<any[]>([]);
  const [connectedMerchants, setConnectedMerchants] = useState<any[]>([]);

  // Load initial status
  useEffect(() => {
    checkStatus();
    loadConnectedMerchants();
  }, []);

  const checkStatus = async () => {
    try {
      const res = await fetch('/api/ifood/credentials/status');
      const data = await res.json();
      if (data.status === 'success' && data.hasCredentials) {
        setHasCredentials(true);
        if (data.updated_at) setLastUpdated(data.updated_at);
      }
    } catch (err) {
      console.error('Erro ao verificar status:', err);
    }
  };

  const loadConnectedMerchants = async () => {
    try {
      const res = await fetch('/api/ifood/connected-merchants');
      const data = await res.json();
      if (data.status === 'success') {
        setConnectedMerchants(data.merchants || []);
      }
    } catch (err) {
      console.error('Erro ao carregar lojas conectadas:', err);
    }
  };

  const handleSaveCredentials = async () => {
    if (!clientId || !clientSecret) {
      toast({ title: 'Erro', description: 'Preencha todos os campos.', variant: 'destructive' });
      return;
    }
    
    setIsSaving(true);
    try {
      const res = await fetch('/api/ifood/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, clientSecret })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        toast({ title: 'Sucesso', description: 'Credenciais salvas com sucesso.' });
        setClientId('');
        setClientSecret('');
        setHasCredentials(true); // Immediate UI update
        checkStatus(); // Background verification
      } else {
        toast({ title: 'Erro', description: data.message || JSON.stringify(data.details), variant: 'destructive' });
      }
    } catch (err: any) {
      console.error(err);
      toast({ title: 'Erro', description: err.message || 'Falha técnica ao salvar credenciais.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      const res = await fetch('/api/ifood/test-connection');
      const data = await res.json();
      if (data.status === 'success') {
        toast({ title: 'Conectado!', description: 'Credenciais válidas na API do iFood.' });
      } else {
        toast({ title: 'Erro', description: data.message, variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro', description: 'Falha técnica no teste de conexão.', variant: 'destructive' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSearchMerchants = async () => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/ifood/merchants');
      const data = await res.json();
      if (data.status === 'success') {
        setAvailableMerchants(data.merchants || []);
        toast({ title: 'Sucesso', description: `${data.count || 0} lojas encontradas no iFood.` });
      } else {
        toast({ title: 'Erro', description: data.message, variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro', description: 'Falha técnica ao buscar lojas.', variant: 'destructive' });
    } finally {
      setIsSearching(false);
    }
  };

  const handleConnectMerchant = async (merchant: any) => {
    setConnectingId(merchant.id);
    try {
      const res = await fetch('/api/ifood/connect-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          merchantId: merchant.id, 
          name: merchant.name || merchant.corporateName,
          status: 'AVAILABLE'
        })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        toast({ title: 'Sucesso', description: 'Loja conectada com sucesso!' });
        await loadConnectedMerchants();
        // Remove from available list just for UX
        setAvailableMerchants(prev => prev.filter(m => m.id !== merchant.id));
      } else {
        toast({ title: 'Erro', description: data.message, variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro', description: 'Falha técnica ao conectar loja.', variant: 'destructive' });
    } finally {
      setConnectingId(null);
    }
  };

  const handleDisconnectMerchant = async (merchantId: string) => {
    setDisconnectingId(merchantId);
    try {
      const res = await fetch('/api/ifood/disconnect-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchantId })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        toast({ title: 'Sucesso', description: 'Loja desconectada com sucesso!' });
        await loadConnectedMerchants();
      } else {
        toast({ title: 'Erro', description: data.message, variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro', description: 'Falha técnica ao desconectar loja.', variant: 'destructive' });
    } finally {
      setDisconnectingId(null);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Integração iFood</h1>
        <p className="text-muted-foreground mt-2">
          Configure suas credenciais da API Developer do iFood e vincule suas lojas ao Growth Delivery Hub.
        </p>
        {/* Debug Visual temporário solicitado */}
        <p className="text-xs font-mono bg-muted p-2 rounded inline-block mt-4">
          Debug - Credenciais detectadas: {hasCredentials ? 'true' : 'false'}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Bloco A: Credenciais */}
        <Card>
          <CardHeader>
            <CardTitle>Credenciais da API</CardTitle>
            <CardDescription>
              Insira o Client ID e Client Secret obtidos no Portal do Desenvolvedor iFood.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasCredentials && (
              <Alert className="bg-green-50 text-green-800 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertTitle>Credenciais ativas</AlertTitle>
                <AlertDescription>
                  Suas chaves estão salvas e prontas para uso. Você pode substituí-las preenchendo abaixo.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="clientId">Client ID</Label>
              <Input 
                id="clientId" 
                placeholder="Ex: 5b4c1..." 
                value={clientId}
                onChange={e => setClientId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientSecret">Client Secret</Label>
              <Input 
                id="clientSecret" 
                type="password" 
                placeholder="Insira para atualizar" 
                value={clientSecret}
                onChange={e => setClientSecret(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t bg-muted/50 px-6 py-4">
            <Button variant="outline" onClick={handleTestConnection} disabled={isTesting}>
              {isTesting ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <ServerCrash className="mr-2 h-4 w-4" />}
              Testar Conexão
            </Button>
            <Button onClick={handleSaveCredentials} disabled={isSaving || !clientId || !clientSecret}>
              {isSaving && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
              Salvar Credenciais
            </Button>
          </CardFooter>
        </Card>

        {/* Bloco C: Lojas Conectadas */}
        <Card>
          <CardHeader>
            <CardTitle>Lojas Conectadas</CardTitle>
            <CardDescription>
              Lojas já vinculadas e ativas no sistema.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {connectedMerchants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">
                <Store className="h-8 w-8 mx-auto mb-3 opacity-50" />
                Nenhuma loja conectada ainda.
              </div>
            ) : (
              <div className="space-y-3">
                {connectedMerchants.map((merchant, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border rounded-lg bg-card group">
                    <div>
                      <p className="font-medium text-sm">{merchant.name}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">{merchant.merchant_id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                        Ativa
                      </span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-red-600 transition-colors"
                        disabled={disconnectingId === merchant.merchant_id}
                        onClick={() => handleDisconnectMerchant(merchant.merchant_id)}
                      >
                        {disconnectingId === merchant.merchant_id ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t bg-muted/50 px-6 py-4">
            <Button variant="outline" className="w-full" onClick={loadConnectedMerchants}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Atualizar lista
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Bloco B: Buscar Novas Lojas */}
      <Card>
        <CardHeader>
          <CardTitle>Buscar Lojas no iFood</CardTitle>
          <CardDescription>
            Encontre as lojas autorizadas para as suas credenciais atuais e vincule ao sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {availableMerchants.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-4">
              {availableMerchants.map((merchant, idx) => {
                const isAlreadyConnected = connectedMerchants.some(cm => cm.merchant_id === merchant.id);
                const isConnecting = connectingId === merchant.id;
                
                return (
                  <div key={idx} className="border rounded-lg p-4 flex flex-col justify-between">
                    <div>
                      <h3 className="font-medium">{merchant.name || merchant.corporateName}</h3>
                      <p className="text-xs text-muted-foreground font-mono mt-1 mb-4">{merchant.id}</p>
                    </div>
                    <Button 
                      onClick={() => handleConnectMerchant(merchant)}
                      disabled={isAlreadyConnected || isConnecting}
                      variant={isAlreadyConnected ? "secondary" : "default"}
                    >
                      {isConnecting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                      {isAlreadyConnected ? 'Já Conectada' : 'Conectar loja'}
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
             <div className="text-center py-12 border border-dashed rounded-lg bg-muted/20">
               <p className="text-muted-foreground mb-4">Clique abaixo para buscar as lojas vinculadas à sua conta de desenvolvedor.</p>
               <Button onClick={handleSearchMerchants} disabled={isSearching || !hasCredentials}>
                 {isSearching ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Store className="mr-2 h-4 w-4" />}
                 Buscar Lojas no iFood
               </Button>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
