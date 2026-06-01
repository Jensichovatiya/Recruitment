import { useState, useEffect, useCallback } from 'react'
import { Save, CreditCard, Loader2, Plus, Trash2, Edit2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Checkbox } from '@/components/ui/checkbox'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Gateway {
  gatewayID: number
  gatewayName: string
  keyId: string
  keySecret?: string
  webhookKey: string | null
  environmentMode: string
  isActive: boolean
  lastSyncDate: string | null
  gatewayMetadata: string | null
  enabledMethods?: PaymentMethodItem[]
}

interface PaymentMethodItem {
  methodKey: string
  methodLabel: string
  isEnabled: boolean
}

const apiBase = import.meta.env.VITE_CANDIDATE_API_URL || ''

// ─── Component ────────────────────────────────────────────────────────────────

export default function PaymentGatewaysPage() {
  const [gateways, setGateways] = useState<Gateway[]>([])
  const [isLiveMode, setIsLiveMode] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Dialog & Saving states
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [editingGateway, setEditingGateway] = useState<Partial<Gateway> | null>(null)
  const [gatewayToDelete, setGatewayToDelete] = useState<number | null>(null)

  // Payment Methods state
  const [methodsMap, setMethodsMap] = useState<Record<number, PaymentMethodItem[]>>({})
  const [syncingMap, setSyncingMap] = useState<Record<number, boolean>>({})

  const getActiveSubItems = (gatewayMetadata: string | null, methodKey: string): string[] => {
    if (!gatewayMetadata) return []
    try {
      const meta = JSON.parse(gatewayMetadata)
      const val = meta[methodKey]
      if (typeof val === 'object' && val !== null) {
        const activeKeys = Object.keys(val).filter(k => val[k] === true)
        return activeKeys.map(k => {
          const nameMap: Record<string, string> = {
            'SBIN': 'SBI',
            'HDFC': 'HDFC Bank',
            'ICIC': 'ICICI Bank',
            'AXIS': 'Axis Bank',
            'UTIB': 'Axis Bank',
            'BARB_R': 'Bank of Baroda',
            'paytm': 'Paytm',
            'phonepe': 'PhonePe',
            'amazonpay': 'Amazon Pay',
            'simpl': 'Simpl',
            'lazypay': 'LazyPay',
            'estash': 'EarlySalary'
          }
          return nameMap[k] || (k.toUpperCase())
        })
      }
    } catch (e) {
      console.error(e)
    }
    return []
  }

  const populateMethodsMap = (gatewaysList: Gateway[]) => {
    const initialMethods: Record<number, PaymentMethodItem[]> = {}
    gatewaysList.forEach(g => {
      const savedEnabledState: Record<string, boolean> = {}
      if (g.enabledMethods) {
        g.enabledMethods.forEach(em => {
          savedEnabledState[em.methodKey] = em.isEnabled
        })
      }

      if (g.gatewayMetadata) {
        try {
          const meta = JSON.parse(g.gatewayMetadata)
          const methods: PaymentMethodItem[] = []
          
          Object.keys(meta).forEach(key => {
            if (key === 'entity') return
            
            const value = meta[key]
            
            if (typeof value === 'boolean' || (value && typeof value === 'object')) {
              let label = key.charAt(0).toUpperCase() + key.slice(1)
              if (key === 'card') label = 'Credit/Debit Card'
              else if (key === 'netbanking') label = 'Net Banking'
              else if (key === 'wallet') label = 'Wallets'
              else if (key === 'upi') label = 'UPI'
              else if (key === 'emi') label = 'EMI Options'
              else if (key === 'paylater') label = 'Pay Later'
              else if (key === 'cardless_emi') label = 'Cardless EMI'

              let isEnabled = savedEnabledState[key] ?? false

              methods.push({
                methodKey: key,
                methodLabel: label,
                isEnabled
              })
            }
          })
          
          initialMethods[g.gatewayID] = methods
        } catch (e) {
          console.error('Error parsing metadata for gateway', g.gatewayID, e)
        }
      } else if (g.enabledMethods && g.enabledMethods.length > 0) {
        initialMethods[g.gatewayID] = g.enabledMethods
      }
    })
    setMethodsMap(initialMethods)
  }

  const fetchGateways = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${apiBase}/api/PaymentGateway`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success && result.data) {
          const fetchedGateways = result.data || []
          setGateways(fetchedGateways)
          
          if (fetchedGateways.length > 0) {
            setIsLiveMode(fetchedGateways[0].environmentMode === 'Live')
          }
          
          populateMethodsMap(fetchedGateways)
        } else {
          setError(result.message || 'Error loading data')
        }
      } else {
        setError('Failed to fetch payment gateways')
      }
    } catch (err) {
      console.error('Error fetching gateways:', err)
      setError('Failed to load payment gateways. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGateways()
  }, [fetchGateways])

  const fetchMethodsForGateway = async (gatewayId: number) => {
    setSyncingMap(prev => ({ ...prev, [gatewayId]: true }))
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${apiBase}/api/PaymentGateway/sync/${gatewayId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const result = await response.json()
      if (response.ok && result.success) {
        toast.success('Payment methods synced with Razorpay API successfully')
        fetchGateways()
      } else {
        toast.error(result.message || 'Failed to sync payment methods')
      }
    } catch (err) {
      console.error('Error syncing methods:', err)
      toast.error('Error syncing payment methods')
    } finally {
      setSyncingMap(prev => ({ ...prev, [gatewayId]: false }))
    }
  }

  const handleToggleMethod = (gatewayId: number, methodKey: string) => {
    setMethodsMap(prev => {
      const methods = prev[gatewayId] || []
      return {
        ...prev,
        [gatewayId]: methods.map(m => m.methodKey === methodKey ? { ...m, isEnabled: !m.isEnabled } : m)
      }
    })
  }

  const handleSaveMethods = async (gatewayId: number) => {
    const methods = methodsMap[gatewayId]
    if (!methods) return

    const gateway = gateways.find(g => g.gatewayID === gatewayId)
    if (!gateway) return

    setIsSaving(true)
    try {
      const token = localStorage.getItem('token')
      
      const payload = {
        gatewayID: gateway.gatewayID,
        gatewayName: gateway.gatewayName,
        keyId: gateway.keyId,
        keySecret: gateway.keySecret || '••••••••••••••••••••••••', 
        webhookKey: gateway.webhookKey,
        environmentMode: isLiveMode ? 'Live' : 'Test',
        isActive: gateway.isActive,
        gatewayMetadata: gateway.gatewayMetadata,
        enabledMethods: methods
      }

      const response = await fetch(`${apiBase}/api/PaymentGateway`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()
      if (response.ok && result.success) {
        toast.success('Payment methods updated successfully')
        fetchGateways()
      } else {
        toast.error(result.message || 'Failed to update methods')
      }
    } catch (err) {
      toast.error('Error saving payment methods')
    } finally {
      setIsSaving(false)
    }
  }

  const handleGlobalSave = async () => {
    setIsSaving(true)
    try {
      const token = localStorage.getItem('token')
      let allSuccess = true
      
      for (const gateway of gateways) {
        const payload = {
          gatewayID: gateway.gatewayID,
          gatewayName: gateway.gatewayName,
          keyId: gateway.keyId,
          keySecret: gateway.keySecret || '••••••••••••••••••••••••',
          webhookKey: gateway.webhookKey,
          environmentMode: isLiveMode ? 'Live' : 'Test',
          isActive: gateway.isActive,
          gatewayMetadata: gateway.gatewayMetadata,
          enabledMethods: methodsMap[gateway.gatewayID] || gateway.enabledMethods || []
        }

        const response = await fetch(`${apiBase}/api/PaymentGateway`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        })

        const result = await response.json()
        if (!response.ok || !result.success) {
          allSuccess = false
        }
      }

      if (allSuccess) {
        toast.success('Payment settings updated successfully')
        fetchGateways()
      } else {
        toast.error('Failed to update some settings')
      }
    } catch (err) {
      toast.error('Network error. Failed to save changes.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSingleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingGateway?.gatewayName) {
      toast.error('Gateway name is required')
      return
    }

    setIsSaving(true)
    try {
      const token = localStorage.getItem('token')
      const isEdit = !!editingGateway.gatewayID
      const url = `${apiBase}/api/PaymentGateway`
      const method = isEdit ? 'PUT' : 'POST'

      const payload = {
        gatewayID: editingGateway.gatewayID || null,
        gatewayName: editingGateway.gatewayName,
        keyId: editingGateway.keyId || '',
        keySecret: editingGateway.keySecret || '••••••••••••••••••••••••',
        webhookKey: editingGateway.webhookKey || null,
        environmentMode: isLiveMode ? 'Live' : 'Test',
        isActive: editingGateway.isActive ?? true,
        gatewayMetadata: editingGateway.gatewayMetadata || null,
        enabledMethods: editingGateway.gatewayID ? (methodsMap[editingGateway.gatewayID] || editingGateway.enabledMethods || []) : []
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()
      if (response.ok && result.success) {
        toast.success(`Gateway ${isEdit ? 'updated' : 'added'} successfully`)
        setIsDialogOpen(false)
        fetchGateways()
      } else {
        toast.error(result.message || 'Failed to save gateway')
      }
    } catch (err) {
      toast.error('Network error. Failed to save gateway.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!gatewayToDelete) return
    setIsDeleting(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${apiBase}/api/PaymentGateway/${gatewayToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const result = await response.json()
      if (response.ok && result.success) {
        toast.success('Gateway deleted successfully')
        setGateways(prev => prev.filter(g => g.gatewayID !== gatewayToDelete))
        setGatewayToDelete(null)
      } else {
        toast.error(result.message || 'Failed to delete gateway')
      }
    } catch (err) {
      toast.error('Network error. Failed to delete gateway.')
    } finally {
      setIsDeleting(false)
    }
  }

  const toggleGatewayStatus = (id: number) => {
    setGateways(prev => prev.map(g =>
      g.gatewayID === id ? { ...g, isActive: !g.isActive } : g
    ))
  }

  const openAddDialog = () => {
    setEditingGateway({
      gatewayName: '',
      keyId: '',
      keySecret: '',
      webhookKey: '',
      isActive: true,
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (gateway: Gateway) => {
    setEditingGateway({
      ...gateway,
      keySecret: '••••••••••••••••••••••••'
    })
    setIsDialogOpen(true)
  }

  if (loading && gateways.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground text-sm font-medium">Loading payment gateways...</p>
      </div>
    )
  }

  if (error && gateways.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="p-4 rounded-full bg-destructive/10 text-destructive">
          <CreditCard className="h-10 w-10" />
        </div>
        <p className="text-destructive font-medium">{error}</p>
        <Button onClick={() => fetchGateways()}>Try Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 md:p-6 text-slate-800 dark:text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment Gateways</h1>
          <p className="text-muted-foreground text-sm mt-1">Configure payment methods and API credentials for your store.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-9 text-xs" onClick={openAddDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Add Gateway
          </Button>
          <Button onClick={handleGlobalSave} disabled={isSaving} className="bg-blue-650 hover:bg-blue-600 text-white h-9 text-xs">
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
        </div>
      </div>

      {/* Mode Toggle */}
      <Card>
        <CardHeader>
          <CardTitle>Environment Mode</CardTitle>
          <CardDescription>Switch between test and live mode for payment processing.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between py-2">
            <div>
              <Label className="text-sm font-medium">
                {isLiveMode ? 'Live Mode' : 'Test Mode'}
              </Label>
              <p className="text-xs text-muted-foreground mt-1">
                {isLiveMode
                  ? 'Payments are being processed with real transactions.'
                  : 'Payments are simulated. No real charges will be made.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">Test</span>
              <Switch
                checked={isLiveMode}
                onCheckedChange={(checked) => {
                  setIsLiveMode(checked)
                  toast.info(`Switched to ${checked ? 'Live' : 'Test'} mode. Click 'Save Changes' to apply.`)
                }}
              />
              <span className="text-xs text-muted-foreground">Live</span>
            </div>
          </div>
          {!isLiveMode && (
            <div className="mt-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 p-3">
              <p className="text-xs text-yellow-800 dark:text-yellow-200 font-medium">
                You are in test mode. Use test API keys from your payment provider to simulate transactions.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gateway Cards */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle>Payment Methods</CardTitle>
              <CardDescription>Enable and configure payment gateways for your store.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {gateways.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm font-medium">
              No payment gateways configured. Click "Add Gateway" to get started.
            </div>
          ) : (
            gateways.map((gateway) => (
              <div key={gateway.gatewayID} className="rounded-lg border p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-md bg-muted flex items-center justify-center text-xs font-bold uppercase">
                      {gateway.gatewayName?.substring(0, 2)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{gateway.gatewayName}</p>
                        <Badge variant={gateway.isActive ? 'success' : 'secondary'} className="text-[10px] h-4 px-1.5 font-bold">
                          {gateway.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {gateway.gatewayName?.toLowerCase().includes('razorpay') 
                          ? 'Razorpay Payment Gateway integration for credit cards, netbanking, wallets and UPI.'
                          : 'General gateway integration.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => openEditDialog(gateway)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setGatewayToDelete(gateway.gatewayID)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="h-4 w-[1px] bg-border mx-2" />
                    <Switch
                      checked={gateway.isActive}
                      onCheckedChange={() => toggleGatewayStatus(gateway.gatewayID)}
                    />
                  </div>
                </div>
                {gateway.isActive && (
                  <>
                    <Separator />
                    <div className="grid sm:grid-cols-2 gap-4 pt-1">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Publishable Key (Key ID)</Label>
                        <Input
                          type="text"
                          value={gateway.keyId || ''}
                          onChange={(e) => {
                            const newVal = e.target.value
                            setGateways(prev => prev.map(g => g.gatewayID === gateway.gatewayID ? { ...g, keyId: newVal } : g))
                          }}
                          placeholder="Enter Publishable Key (Key ID)"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Secret Key (Key Secret)</Label>
                        <Input
                          type="password"
                          value={gateway.keySecret || '••••••••••••••••••••••••'}
                          onChange={(e) => {
                            const newVal = e.target.value
                            setGateways(prev => prev.map(g => g.gatewayID === gateway.gatewayID ? { ...g, keySecret: newVal } : g))
                          }}
                          placeholder="Enter Secret Key"
                        />
                      </div>

                      {gateway.gatewayName?.toLowerCase().includes('razorpay') && (
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Webhook Key</Label>
                          <Input
                            type="password"
                            value={gateway.webhookKey || ''}
                            onChange={(e) => {
                              const newVal = e.target.value
                              setGateways(prev => prev.map(g => g.gatewayID === gateway.gatewayID ? { ...g, webhookKey: newVal } : g))
                            }}
                            placeholder="Enter Webhook Key"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-2 space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold">Enabled Payment Methods</Label>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 text-xs font-bold text-blue-650 hover:text-blue-700 flex items-center gap-1.5" 
                          onClick={() => fetchMethodsForGateway(gateway.gatewayID)}
                          disabled={syncingMap[gateway.gatewayID]}
                        >
                          {syncingMap[gateway.gatewayID] ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                          Refresh Methods
                        </Button>
                      </div>
                      
                      {methodsMap[gateway.gatewayID] && methodsMap[gateway.gatewayID].length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-slate-50 dark:bg-slate-900 border">
                          {methodsMap[gateway.gatewayID].map((method) => {
                            const activeSubs = getActiveSubItems(gateway.gatewayMetadata, method.methodKey)
                            return (
                              <div key={method.methodKey} className="space-y-1.5 p-3 rounded-md bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                                <div className="flex items-center space-x-2">
                                  <Checkbox 
                                    id={`method-${gateway.gatewayID}-${method.methodKey}`}
                                    checked={method.isEnabled}
                                    onCheckedChange={() => handleToggleMethod(gateway.gatewayID, method.methodKey)}
                                  />
                                  <Label 
                                    htmlFor={`method-${gateway.gatewayID}-${method.methodKey}`}
                                    className="text-xs font-semibold cursor-pointer"
                                  >
                                    {method.methodLabel}
                                  </Label>
                                </div>
                                {method.isEnabled && activeSubs.length > 0 && (
                                  <div className="pl-6 flex flex-wrap gap-1">
                                    {activeSubs.map(sub => (
                                      <Badge key={sub} variant="secondary" className="text-[9px] font-medium px-1.5 py-0.5 h-auto bg-slate-100 dark:bg-slate-800 hover:bg-slate-150 text-slate-600 dark:text-slate-350 border-none">
                                        {sub}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                          <div className="col-span-full pt-2 flex justify-end">
                            <Button 
                              size="sm" 
                              className="bg-blue-650 hover:bg-blue-600 text-white h-7 text-[10px] px-3 font-semibold rounded" 
                              onClick={() => handleSaveMethods(gateway.gatewayID)}
                              disabled={isSaving}
                            >
                              Update Methods
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground italic pl-1">
                          No payment methods configured. Click "Refresh Methods" to sync from Razorpay API.
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingGateway?.gatewayID ? 'Edit Gateway' : 'Add New Payment Gateway'}</DialogTitle>
            <DialogDescription>
              Enter the details and API credentials for the payment provider.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSingleSave} className="space-y-4 py-2">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Gateway Name</Label>
                <Input
                  id="name"
                  value={editingGateway?.gatewayName || ''}
                  onChange={(e) => setEditingGateway(prev => ({ ...prev, gatewayName: e.target.value }))}
                  placeholder="e.g. RazorPay, Stripe"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="keyId">Key ID / Publishable Key</Label>
                <Input
                  id="keyId"
                  value={editingGateway?.keyId || ''}
                  onChange={(e) => setEditingGateway(prev => ({ ...prev, keyId: e.target.value }))}
                  placeholder="Enter Key ID"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="keySecret">Key Secret / Secret Key</Label>
                <Input
                  id="keySecret"
                  type="password"
                  value={editingGateway?.keySecret || ''}
                  onChange={(e) => setEditingGateway(prev => ({ ...prev, keySecret: e.target.value }))}
                  placeholder="Enter Key Secret"
                  required={!editingGateway?.gatewayID}
                />
              </div>
              
              {editingGateway?.gatewayName?.toLowerCase().includes('razorpay') && (
                <div className="grid gap-2">
                  <Label htmlFor="webhookKey">Webhook Secret Key (Optional)</Label>
                  <Input
                    id="webhookKey"
                    type="password"
                    value={editingGateway?.webhookKey || ''}
                    onChange={(e) => setEditingGateway(prev => ({ ...prev, webhookKey: e.target.value }))}
                    placeholder="Enter Webhook Key"
                  />
                </div>
              )}
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" className="h-9 text-xs" onClick={() => setIsDialogOpen(false)} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving} className="bg-blue-650 hover:bg-blue-600 text-white h-9 text-xs">
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                Save Gateway
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={gatewayToDelete !== null} onOpenChange={(open) => !open && setGatewayToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the payment gateway and its credentials from your store.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete Gateway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
