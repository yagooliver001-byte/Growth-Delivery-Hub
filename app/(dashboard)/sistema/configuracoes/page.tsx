"use client"

import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import { useSettings } from "@/components/settings-provider"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Bell, 
  Globe, 
  Moon, 
  Shield, 
  Mail,
  MessageSquare,
  Smartphone,
  Save
} from "lucide-react"

export default function ConfiguracoesPage() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { language, setLanguage, timezone, setTimezone, isLoaded, t } = useSettings()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    alertasCriticos: true,
    relatoriosSemanal: true,
    novosInsights: true,
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('config.title')}
        description={t('config.description')}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Aparência */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Moon className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">{t('config.aparencia')}</CardTitle>
            </div>
            <CardDescription>{t('config.aparenciaDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('config.temaEscuro')}</Label>
                <p className="text-sm text-muted-foreground">{t('config.ativarModoEscuro')}</p>
              </div>
              <Switch 
                checked={mounted ? (theme === "dark" || resolvedTheme === "dark") : true}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
            </div>
            <Separator className="bg-border" />
            <div className="space-y-2">
              <Label>{t('config.idioma')}</Label>
              <Select value={isLoaded ? language : "pt-BR"} onValueChange={setLanguage}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('config.fusoHorario')}</Label>
              <Select value={isLoaded ? timezone : "America/Sao_Paulo"} onValueChange={setTimezone}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="America/Sao_Paulo">São Paulo (GMT-3)</SelectItem>
                  <SelectItem value="America/Manaus">Manaus (GMT-4)</SelectItem>
                  <SelectItem value="America/Recife">Recife (GMT-3)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notificações */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">{t('config.notificacoes')}</CardTitle>
            </div>
            <CardDescription>{t('config.notificacoesDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <Label>{t('config.email')}</Label>
              </div>
              <Switch 
                checked={notifications.email}
                onCheckedChange={(checked) => setNotifications({...notifications, email: checked})}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <Label>{t('config.pushNavegador')}</Label>
              </div>
              <Switch 
                checked={notifications.push}
                onCheckedChange={(checked) => setNotifications({...notifications, push: checked})}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <Label>{t('config.sms')}</Label>
              </div>
              <Switch 
                checked={notifications.sms}
                onCheckedChange={(checked) => setNotifications({...notifications, sms: checked})}
              />
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('config.alertasCriticos')}</Label>
                <p className="text-sm text-muted-foreground">{t('config.alertasCriticosDesc')}</p>
              </div>
              <Switch 
                checked={notifications.alertasCriticos}
                onCheckedChange={(checked) => setNotifications({...notifications, alertasCriticos: checked})}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('config.relatoriosSemanais')}</Label>
                <p className="text-sm text-muted-foreground">{t('config.relatoriosSemanaisDesc')}</p>
              </div>
              <Switch 
                checked={notifications.relatoriosSemanal}
                onCheckedChange={(checked) => setNotifications({...notifications, relatoriosSemanal: checked})}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('config.novosInsights')}</Label>
                <p className="text-sm text-muted-foreground">{t('config.novosInsightsDesc')}</p>
              </div>
              <Switch 
                checked={notifications.novosInsights}
                onCheckedChange={(checked) => setNotifications({...notifications, novosInsights: checked})}
              />
            </div>
          </CardContent>
        </Card>

        {/* Segurança */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">{t('config.seguranca')}</CardTitle>
            </div>
            <CardDescription>{t('config.segurancaDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('config.autenticacao2fa')}</Label>
                <p className="text-sm text-muted-foreground">{t('config.autenticacao2faDesc')}</p>
              </div>
              <Switch />
            </div>
            <Separator className="bg-border" />
            <div className="space-y-2">
              <Label>{t('config.alterarSenha')}</Label>
              <Input type="password" placeholder={t('config.senhaAtual')} className="bg-background border-border" />
              <Input type="password" placeholder={t('config.novaSenha')} className="bg-background border-border" />
              <Input type="password" placeholder={t('config.confirmarNovaSenha')} className="bg-background border-border" />
            </div>
            <Button variant="outline" className="w-full border-border">
              {t('config.atualizarSenha')}
            </Button>
          </CardContent>
        </Card>

        {/* API e Webhooks */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">{t('config.apiWebhooks')}</CardTitle>
            </div>
            <CardDescription>{t('config.apiWebhooksDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t('config.chaveApi')}</Label>
              <div className="flex gap-2">
                <Input 
                  type="password" 
                  value="sk_live_xxxxxxxxxxxxxxxxxxxxx" 
                  readOnly 
                  className="bg-background border-border font-mono text-sm"
                />
                <Button variant="outline" className="border-border shrink-0">
                  {t('config.copiar')}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{t('config.chaveApiDesc')}</p>
            </div>
            <Separator className="bg-border" />
            <div className="space-y-2">
              <Label>{t('config.urlWebhook')}</Label>
              <Input 
                placeholder={t('config.urlWebhookPlaceholder')} 
                className="bg-background border-border"
              />
              <p className="text-xs text-muted-foreground">{t('config.recebaEventos')}</p>
            </div>
            <Button variant="outline" className="w-full border-border">
              {t('config.testarWebhook')}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button className="bg-primary hover:bg-primary/90">
          <Save className="h-4 w-4 mr-2" />
          {t('config.salvarAlteracoes')}
        </Button>
      </div>
    </div>
  )
}
