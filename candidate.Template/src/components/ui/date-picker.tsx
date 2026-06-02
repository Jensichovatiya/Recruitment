import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface DatePickerProps {
  value?: Date
  onValueChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  formatStr?: string
  minDate?: Date
  maxDate?: Date
  onBlur?: (e: React.FocusEvent<HTMLButtonElement>) => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void
}

function DatePicker({
  value,
  onValueChange,
  placeholder = 'Pick a date',
  disabled = false,
  className,
  formatStr = 'PPP',
  minDate,
  maxDate,
  onBlur,
  onKeyDown,
}: DatePickerProps) {
  const disabledMatcher = (date: Date) => {
    if (minDate && date < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())) return true
    if (maxDate && date > new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate())) return true
    return false
  }

  const isValidDate = (d: any) => d instanceof Date && !isNaN(d.getTime())

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal',
            (!value || !isValidDate(value)) && 'text-muted-foreground',
            className,
          )}
          disabled={disabled}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value && isValidDate(value) ? format(value, formatStr) : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value && isValidDate(value) ? value : undefined}
          onSelect={onValueChange}
          disabled={(minDate || maxDate) ? disabledMatcher : undefined}
          initialFocus
          captionLayout="dropdown"
          startMonth={minDate || new Date(1900, 0)}
          endMonth={maxDate || new Date()}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }

