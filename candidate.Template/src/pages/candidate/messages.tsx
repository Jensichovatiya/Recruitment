import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Send, Paperclip, MoreVertical, CheckCheck } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CandidatePortalLayout } from '@/components/layout/candidate-portal-layout'
import { cn } from '@/lib/utils'
import { HubConnectionBuilder, HubConnection, LogLevel } from '@microsoft/signalr'
import { toast } from 'sonner'

export default function CandidateMessagesPage() {
  const [searchParams] = useSearchParams()
  const queryId = searchParams.get('cid')
  if (queryId) {
    window.localStorage.setItem('candidateId', queryId)
  }
  const savedId = window.localStorage.getItem('candidateId')
  const authRaw = window.localStorage.getItem('auth')
  let authUserId = null
  if (authRaw) {
    try {
      const auth = JSON.parse(authRaw)
      authUserId = auth.candidateId || auth.id
    } catch { }
  }
  const myUserId = parseInt(queryId || savedId || authUserId || '0', 10)

  const [threads, setThreads] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [active, setActive] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [connection, setConnection] = useState<HubConnection | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!myUserId) return;

    const API_URL = import.meta.env.VITE_TUTOR_API_URL;

    // 1. Fetch Threads
    fetch(`${API_URL}/api/Message/threads/${myUserId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setThreads(data.data)
          if (data.data.length > 0) setActive(data.data[0].threadId.toString())
        }
      })
      .catch(console.error)

    // 2. Setup SignalR Connection
    const connect = new HubConnectionBuilder()
      .withUrl(`${API_URL}/chathub?userId=${myUserId}`)
      .configureLogging(LogLevel.Information)
      .withAutomaticReconnect()
      .build()

    setConnection(connect)

    connect.start().catch((err: any) => console.error("SignalR Connection Error: ", err))

    connect.on("ReceiveMessage", (msg: any) => {
      setMessages(prev => [...prev, {
        from: msg.senderId === myUserId ? 'me' : 'them',
        text: msg.messageText,
        when: new Date(msg.sentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    })

    return () => {
      connect.stop()
    }
  }, [myUserId])

  useEffect(() => {
    if (active && myUserId) {
      const API_URL = import.meta.env.VITE_TUTOR_API_URL;
      // Fetch messages for active thread
      fetch(`${API_URL}/api/Message/history/${active}`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            const formatted = data.data.map((m: any) => ({
              from: m.senderId === myUserId ? 'me' : 'them',
              text: m.messageText,
              when: new Date(m.sentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }))
            setMessages(formatted)
          }
        })
        .catch(console.error)
    }
  }, [active, myUserId])

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!newMessage.trim() || !active || !myUserId) return
    const activeThread = threads.find(t => t.threadId.toString() === active)
    if (!activeThread) return

    const payload = {
      senderId: myUserId,
      receiverId: activeThread.otherUserId,
      messageText: newMessage
    }

    // Optimistic UI update
    setMessages(prev => [...prev, {
      from: 'me',
      text: newMessage,
      when: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
    setNewMessage('')

    try {
      const API_URL = import.meta.env.VITE_TUTOR_API_URL;
      await fetch(`${API_URL}/api/Message/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } catch (error) {
      toast.error('Failed to send message')
    }
  }

  const thread = threads.find(t => t.threadId.toString() === active)

  if (!myUserId) {
    return (
      <CandidatePortalLayout title="Messages" subtitle="Direct chat with your tutors">
        <div className="flex items-center justify-center h-[50vh] text-muted-foreground">
          Please login to view messages.
        </div>
      </CandidatePortalLayout>
    )
  }

  return (
    <CandidatePortalLayout title="Messages" subtitle="Direct chat with your tutors">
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
            {threads.length === 0 ? (
              <div className="p-4 text-center text-xs text-muted-foreground">No conversations yet</div>
            ) : threads.map((t) => (
              <button
                key={t.threadId}
                onClick={() => setActive(t.threadId.toString())}
                className={cn(
                  'w-full flex items-center gap-2 p-3 border-b text-left hover:bg-accent',
                  active === t.threadId.toString() && 'bg-primary/5',
                )}
              >
                <div className="relative">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="text-[10px]">
                      {t.otherUserName ? t.otherUserName.split(' ').map((s: string) => s[0]).join('') : 'U'}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold truncate">{t.otherUserName || `User ${t.otherUserId}`}</p>
                    <span className="text-[9px] text-muted-foreground shrink-0">
                      {new Date(t.lastMessageDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] text-muted-foreground truncate">{t.lastMessageText}</p>
                    {t.unreadCount > 0 && <Badge className="text-[8px] h-4 min-w-4 px-1">{t.unreadCount}</Badge>}
                  </div>
                </div>
              </button>
            ))}
          </ScrollArea>
        </div>

        {/* Chat */}
        <div className="flex flex-col">
          {thread ? (
            <>
              <div className="h-14 px-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-[10px]">
                      {thread.otherUserName ? thread.otherUserName.split(' ').map((s:string) => s[0]).join('') : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{thread.otherUserName || `User ${thread.otherUserId}`}</p>
                    <p className="text-[10px] text-muted-foreground">Active</p>
                  </div>
                </div>
                <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
              </div>
              <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-2 max-w-2xl mx-auto">
                  {messages.map((m, i) => (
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
                <Input 
                  placeholder="Type a message…" 
                  className="h-9 text-xs flex-1" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <Button size="sm" onClick={handleSend}><Send className="h-3.5 w-3.5" /></Button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
              Select a conversation to start messaging
            </div>
          )}
        </div>
      </Card>
    </CandidatePortalLayout>
  )
}
