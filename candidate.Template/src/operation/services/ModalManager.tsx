import { useState, useEffect } from 'react'
import { CreateEventForm, EVENT_TYPES } from '@/components/recruitment/CreateEventForm'
import { Button } from '@/components/ui/button'
import { Calendar, X } from 'lucide-react'

interface ModalManagerProps {
  isOpen: boolean
  onClose: () => void
  onSave: (type: string, data: any) => void
  candidateId: string | number
  candidateName: string
  jobId?: string | number
  jobTitle?: string
}

export function ModalManager({
  isOpen,
  onClose,
  onSave,
  candidateId,
  candidateName,
  jobId,
  jobTitle,
}: ModalManagerProps) {
  const [step, setStep] = useState<'selector' | 'form'>('selector')
  const [selectedType, setSelectedType] = useState<string>('')

  // Log when modal state changes to help debug in browser console
  useEffect(() => {
    console.log(`[ModalManager] isOpen: ${isOpen}, candidateName: ${candidateName}`);
    if (isOpen) {
      setStep('selector');
      setSelectedType('');
    }
  }, [isOpen, candidateName])

  if (!isOpen) return null

  const handleSelectType = (type: string) => {
    console.log(`[ModalManager] selected type: ${type}`);
    setSelectedType(type)
    setStep('form')
  }

  const handleClose = () => {
    console.log(`[ModalManager] closing modal`);
    setStep('selector')
    setSelectedType('')
    onClose()
  }

  const handleSave = (eventData: any) => {
    console.log(`[ModalManager] saving event:`, eventData);
    onSave(selectedType, eventData)
    handleClose()
  }

  const allowedEventTypes = EVENT_TYPES.filter(t => 
    ['interview', 'meeting', 'appointment', 'todo', 'onboarding'].includes(t.key)
  )

  return (
    <div className="absolute inset-0 w-full h-full bg-white dark:bg-zinc-950 flex flex-col z-[999] pointer-events-auto animate-in slide-in-from-right duration-200">
      {step === 'selector' && (
        <div className="flex flex-col h-full bg-white dark:bg-zinc-950 text-foreground">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <h2 className="text-sm font-semibold">Select Event Type</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          {/* List */}
          <div className="flex-1 p-5 space-y-3 overflow-y-auto">
            <p className="text-xs text-muted-foreground mb-4">
              Choose the event type to schedule for <strong>{candidateName}</strong>:
            </p>
            <div className="grid gap-2">
              {allowedEventTypes.map((t) => {
                const Icon = t.icon
                return (
                  <button
                    key={t.key}
                    onClick={() => handleSelectType(t.key)}
                    className="flex w-full items-center gap-3 rounded-lg border p-3 text-sm font-medium hover:bg-accent/50 hover:border-primary/30 transition-all text-left bg-background text-foreground cursor-pointer"
                  >
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${t.color}15` }}>
                      <Icon className="h-4 w-4" style={{ color: t.color }} />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-semibold">{t.label}</span>
                      <p className="text-[10px] text-muted-foreground font-normal">
                        {t.key === 'interview' ? 'Technical, phone, or HR interview' : 
                         t.key === 'meeting' ? 'Brief candidate synchronization' : 
                         t.key === 'appointment' ? 'Video/audio appointment slot' : 
                         t.key === 'todo' ? 'General to-do item for review' : 
                         'Onboarding check-ins and setups'}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {step === 'form' && selectedType && (
        <CreateEventForm
          type={selectedType}
          onClose={handleClose}
          onSave={handleSave}
          preselectedCandidateId={candidateId}
          preselectedJobId={jobId}
        />
      )}
    </div>
  )
}

export default ModalManager;
