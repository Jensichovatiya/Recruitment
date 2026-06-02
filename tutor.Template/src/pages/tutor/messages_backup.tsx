import { useState } from 'react'
import { Search, Send, Paperclip, MoreVertical, MessageSquare, CheckCheck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { cn } from '@/lib/utils'

const THREADS = [
  { id: 't1', name: 'Aisha Nair', last: 'Thanks! That solved it.', when: '2m', unread: 0, online: true },
  { id: 't2', name: 'Vikram Tiwari', last: 'Question on useEffect deps', when: '1h', unread: 2 },
  { id: 't3', name: 'Priya M.', last: 'Loved the system design lesson', when: '3h', unread: 0 },
  { id: 't4', name: 'Karan Mehra', last: 'When is the next live class?', when: '1d', unread: 1 },
  { id: 't5', name: 'Sneha Reddy', last: 'Project review request', when: '2d', unread: 0 },
]

const MSGS = [
  { from: 'them', text: 'Hey Rohan, quick question about useEffect deps array', when: '12:08' },
  { from: 'them', text: 'Why does it run twice in dev?', when: '12:09' },
  { from: 'me', text: 'Hey Vikram! That\'s React 18 strict mode — it intentionally double-invokes effects in dev to surface bugs.', when: '12:14' },
  { from: 'me', text: 'It will only run once in production.', when: '12:14' },
  { from: 'them', text: 'Ohh got it. Thanks!', when: '12:15' },
]

export default function TutorMessagesPage() {
  const [active, setActive] = useState('t2')
  const thread = THREADS.find(t => t.id === active)!

  return (
    <TutorPortalLayout title="Messages" subtitle="Direct chat with your students">
      <Card className="h-[calc(100vh-12rem)] grid grid-cols-1 md:grid-cols-[280px_1fr] overflow-hidden">
        {/* Threads */}
        <div className="border-r flex flex-col">
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search…" className="h-8 pl-8 text-xs" />
            </div>
          </div>
          <ScrollArea className="flex-1">
            {THREADS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={cn(
                  'w-full flex items-center gap-2 p-3 border-b text-left hover:bg-accent',
                  active === t.id && 'bg-primary/5',
                )}
              >
                <div className="relative">
                  <Avatar className="h-9 w-9"><AvatarFallback className="text-[10px]">{t.name.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
                  {t.online && <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-green-500 ring-2 ring-card" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold truncate">{t.name}</p>
                    <span className="text-[9px] text-muted-foreground shrink-0">{t.when}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] text-muted-foreground truncate">{t.last}</p>
                    {t.unread > 0 && <Badge className="text-[8px] h-4 min-w-4 px-1">{t.unread}</Badge>}
                  </div>
                </div>
              </button>
            ))}
          </ScrollArea>
        </div>

        {/* Chat */}
        <div className="flex flex-col">
          <div className="h-14 px-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8"><AvatarFallback className="text-[10px]">{thread.name.split(' ').map(s => s[0]).join('')}</AvatarFallback></Avatar>
              <div><p className="text-sm font-semibold">{thread.name}</p><p className="text-[10px] text-muted-foreground">React.js Pro · Active now</p></div>
            </div>
            <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
          </div>
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-2 max-w-2xl mx-auto">
              {MSGS.map((m, i) => (
                <div key={i} className={cn('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}>
                  <div className={cn('max-w-[70%] rounded-lg px-3 py-2 text-xs',
                    m.from === 'me' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    {m.text}
                    <p className={cn('text-[9px] mt-0.5', m.from === 'me' ? 'opacity-80' : 'text-muted-foreground')}>
                      {m.when}{m.from === 'me' && <CheckCheck className="inline h-2.5 w-2.5 ml-1" />}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="border-t p-3 flex items-center gap-2">
            <Button size="icon-sm" variant="ghost"><Paperclip className="h-4 w-4" /></Button>
            <Input placeholder="Type a message…" className="h-9 text-xs flex-1" />
            <Button size="sm"><Send className="h-3.5 w-3.5" /></Button>
          </div>
        </div>
      </Card>
    </TutorPortalLayout>
  )
}
