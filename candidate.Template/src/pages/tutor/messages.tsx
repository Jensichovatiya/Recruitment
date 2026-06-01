import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Send, Paperclip, MoreVertical, CheckCheck, Check, ArrowLeft } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TutorPortalLayout } from '@/components/layout/tutor-portal-layout'
import { cn } from '@/lib/utils'
import { HubConnectionBuilder, HubConnection, LogLevel } from '@microsoft/signalr'
import { toast } from 'sonner'

const formatRelativeDate = (dateStr: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

const groupMessagesByDate = (msgs: any[]) => {
  const groups: { dateLabel: string; messages: any[] }[] = [];
  let currentDate = '';
  
  msgs.forEach(m => {
    if (!m.rawDate) return;
    const d = new Date(m.rawDate);
    const dateStr = d.toDateString(); 
    if (dateStr !== currentDate) {
      currentDate = dateStr;
      groups.push({ dateLabel: formatRelativeDate(m.rawDate), messages: [m] });
    } else {
      groups[groups.length - 1].messages.push(m);
    }
  });
  return groups;
}

export default function TutorMessagesPage() {
  const [searchParams] = useSearchParams()
  const resolveUserId = () => {
    const queryId = searchParams.get('cid')
    if (queryId) window.localStorage.setItem('tutorId', queryId)
    const savedId = window.localStorage.getItem('tutorId')
    if (queryId) return parseInt(queryId, 10)
    if (savedId) return parseInt(savedId, 10)

    const authRaw = window.localStorage.getItem('auth')
    if (authRaw) {
      try {
        const auth = JSON.parse(authRaw)
        const id = auth.tutorId || auth.userId || auth.id
        if (id) return parseInt(id, 10)
      } catch { }
    }
    return 2 // Default fallback
  }

  const myUserId = resolveUserId()

  const [threads, setThreads] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [active, setActive] = useState<string | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const [connection, setConnection] = useState<HubConnection | null>(null)

  // WhatsApp-style scroll & pagination state
  const scrollRef = useRef<HTMLDivElement>(null)
  const prevScrollHeight = useRef<number | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [isNearBottom, setIsNearBottom] = useState(true)

  useEffect(() => {
    if (!myUserId) return;

    let isMounted = true;
    const API_URL = import.meta.env.VITE_TUTOR_API_URL;

    // 1. Fetch Threads
    fetch(`${API_URL}/api/Message/threads/${myUserId}`)
      .then(res => res.json())
      .then(data => {
        if (!isMounted) return;
        if (data.success && data.data) {
          setThreads(data.data)
          if (data.data.length > 0) setActive(data.data[0].threadId.toString())
        }
      })
      .catch(console.error)

    // 2. Setup SignalR Connection
    const connect = new HubConnectionBuilder()
      .withUrl(`${API_URL}/chathub?userId=${myUserId}`)
      .configureLogging(LogLevel.Warning)
      .withAutomaticReconnect()
      .build()

    connect.on("ReceiveMessage", (msg: any) => {
      if (!isMounted) return;
      setMessages(prev => {
        // Only auto-scroll to bottom if user is currently near bottom
        const isNearBottomNow = scrollRef.current ? (scrollRef.current.scrollHeight - scrollRef.current.scrollTop - scrollRef.current.clientHeight < 100) : true;
        if (isNearBottomNow) {
           setTimeout(() => {
              if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
           }, 50)
        }
        return [...prev, {
          senderId: Number(msg.senderId),
          text: msg.messageText,
          when: new Date(msg.sentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          rawDate: msg.sentDate,
          isRead: msg.isRead || false
        }]
      })
    })

    connect.start()
      .then(() => { if (isMounted) setConnection(connect) })
      .catch((err: any) => {
        if (err?.message?.includes('stopped during negotiation')) return;
        console.error("SignalR Connection Error: ", err)
      })

    return () => {
      isMounted = false;
      if (connect.state === 'Connected') {
        connect.stop()
      }
    }
  }, [myUserId])

  const fetchMessages = async (pageNum: number, threadId: string) => {
    if (!myUserId || !threadId) return
    setIsLoading(true)
    const API_URL = import.meta.env.VITE_TUTOR_API_URL;
    try {
      const res = await fetch(`${API_URL}/api/Message/history/${threadId}?page=${pageNum}&pageSize=50`)
      const data = await res.json()
      if (data.success && data.data) {
        const formatted = data.data.map((m: any) => ({
          senderId: Number(m.senderId),
          text: m.messageText,
          when: new Date(m.sentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          rawDate: m.sentDate,
          isRead: m.isRead || false
        }))

        if (formatted.length < 50) setHasMore(false)

        if (scrollRef.current && pageNum > 1) {
          prevScrollHeight.current = scrollRef.current.scrollHeight;
        }

        setMessages(prev => pageNum === 1 ? formatted : [...formatted, ...prev])

        if (pageNum === 1) {
          setTimeout(() => {
            if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
          }, 100)
          fetch(`${API_URL}/api/Message/read/${threadId}?userId=${myUserId}`, { method: 'POST' })
            .then(() => setThreads(prev => prev.map(t => t.threadId.toString() === threadId ? { ...t, unreadCount: 0 } : t)))
            .catch(console.error)
        }
      }
    } catch(err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  // Load initial page
  useEffect(() => {
    if (active && myUserId) {
      setPage(1)
      setHasMore(true)
      setMessages([])
      fetchMessages(1, active)
    }
  }, [active, myUserId])

  // Load older pages on scroll
  useEffect(() => {
    if (page > 1 && active) {
      fetchMessages(page, active)
    }
  }, [page])

  // Preserve scroll position for pagination
  useEffect(() => {
    if (scrollRef.current && page > 1 && prevScrollHeight.current !== null) {
      const newHeight = scrollRef.current.scrollHeight;
      scrollRef.current.scrollTop += (newHeight - prevScrollHeight.current);
      prevScrollHeight.current = null;
    }
  }, [messages])

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setIsNearBottom(scrollHeight - scrollTop - clientHeight < 100);

    if (scrollTop <= 10 && hasMore && !isLoading) {
      setPage(p => p + 1);
    }
  }

  const handleSend = async () => {
    if (!newMessage.trim() || !active || !myUserId) return
    const activeThread = threads.find(t => t.threadId.toString() === active)
    if (!activeThread) return

    const payload = {
      senderId: myUserId,
      receiverId: activeThread.otherUserId,
      messageText: newMessage
    }

    const newMsg = {
      senderId: myUserId,
      text: newMessage,
      when: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rawDate: new Date().toISOString(),
      isRead: false
    }

    setMessages(prev => [...prev, newMsg])
    setNewMessage('')
    setTimeout(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, 50)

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
      <TutorPortalLayout title="Messages" subtitle="Direct chat with your students">
        <div className="flex items-center justify-center h-[50vh] text-muted-foreground">
          Please login to view messages.
        </div>
      </TutorPortalLayout>
    )
  }

  return (
    <TutorPortalLayout title="Messages" subtitle="Direct chat with your tutors">
      <Card className="h-[calc(100vh-12rem)] flex md:grid md:grid-cols-[280px_1fr] overflow-hidden">
        {/* Threads */}
        <div className={cn("border-r flex-col w-full md:w-auto", active ? "hidden md:flex" : "flex")}>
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
        <div className={cn("flex-col w-full md:w-auto flex-1 min-h-0 bg-white dark:bg-card", active ? "flex" : "hidden md:flex")}>
          {thread ? (
            <>
              <div className="h-14 px-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8 md:hidden -ml-2 mr-1" onClick={() => setActive(null)}>
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-[10px]">
                      {thread.otherUserName ? thread.otherUserName.split(' ').map((s: string) => s[0]).join('') : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{thread.otherUserName || `User ${thread.otherUserId}`}</p>
                    <p className="text-[10px] text-muted-foreground">Active</p>
                  </div>
                </div>
                <Button size="icon-sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 min-h-0" ref={scrollRef} onScroll={handleScroll}>
                <div className="space-y-4 w-full">
                  {isLoading && page > 1 && (
                     <div className="text-center text-xs text-muted-foreground my-2">Loading older messages...</div>
                  )}
                  {groupMessagesByDate(messages).map((group, groupIdx) => (
                    <div key={groupIdx} className="space-y-2">
                      <div className="flex justify-center my-4">
                        <span className="bg-muted/50 text-muted-foreground text-[10px] font-medium px-2 py-1 rounded-full">
                          {group.dateLabel}
                        </span>
                      </div>
                      {group.messages.map((m: any, i: number) => {
                        const isMe = Number(m.senderId) === Number(myUserId);
                        return (
                          <div key={i} className={cn('flex w-full', isMe ? 'justify-end' : 'justify-start')}>
                            <div className={cn(
                              'flex flex-col max-w-[75%] md:max-w-[65%]',
                              isMe ? 'items-end' : 'items-start'
                            )}>
                              <div className={cn(
                                'px-4 py-2.5 text-[14px] leading-relaxed relative w-fit',
                                isMe
                                  ? 'bg-[#2563EB] text-white rounded-2xl rounded-tr-sm shadow-sm'
                                  : 'bg-[#F1F5F9] text-[#1F2937] rounded-2xl rounded-tl-sm shadow-sm'
                              )}>
                                {m.text}
                              </div>
                              <div className={cn('flex items-center gap-1 mt-1 px-1', isMe ? 'justify-end' : 'justify-start')}>
                                <span className="text-[11px] text-muted-foreground font-medium">{m.when}</span>
                                {isMe && (
                                  m.isRead
                                    ? <CheckCheck className="h-3.5 w-3.5 text-blue-500" />
                                    : <Check className="h-3 w-3 text-muted-foreground" />
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t p-3 flex items-center gap-2 bg-white dark:bg-card">
                <Button size="icon-sm" variant="ghost" className="rounded-full text-muted-foreground shrink-0"><Paperclip className="h-4 w-4" /></Button>
                <Input
                  placeholder="Type a message…"
                  className="h-10 text-sm flex-1 rounded-full px-4 bg-muted/50 focus-visible:ring-1 border-transparent shadow-none"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <Button size="icon" className="h-10 w-10 rounded-full shrink-0 shadow-sm" onClick={handleSend}>
                  <Send className="h-4 w-4 ml-0.5" />
                </Button>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground flex-col gap-2">
              <p>Select a conversation to start chatting</p>
              <Button variant="outline" className="md:hidden mt-2" onClick={() => setActive(null)}>View Threads</Button>
            </div>
          )}
        </div>
      </Card>
    </TutorPortalLayout>
  )
}
