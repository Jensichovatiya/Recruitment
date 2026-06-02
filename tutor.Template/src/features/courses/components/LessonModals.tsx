import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Video, FileText, Upload, Plus, Trash2, Link as LinkIcon, Youtube, ListChecks, CheckCircle2, Circle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCourseStore, Lesson } from '../store/courseStore';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sectionId: string | null;
  lessonId: string | null;
  isFinalExam?: boolean;
  existingTestId?: number | null;
  onSaveExam?: (testId: number) => void;
}

export function VideoLessonModal({ open, onOpenChange, sectionId, lessonId }: Props) {
  const [sourceType, setSourceType] = useState('upload');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [resources, setResources] = useState<{name: string, url: string}[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  const sections = useCourseStore(state => state.sections);
  const updateLessonData = useCourseStore(state => state.updateLessonData);
  const addLessonWithData = useCourseStore(state => state.addLessonWithData);

  useEffect(() => {
    if (open && sectionId && lessonId) {
      const sec = sections.find(s => s.id === sectionId);
      const les = sec?.lessons?.find(l => l.id === lessonId);
      if (les) {
        setTitle(les.title || '');
        setDuration(les.duration || '');
        setIsFreePreview(les.isFreePreview || false);
        setUrl(les.url || '');
        setDescription(les.description || '');
        setResources(les.resources || []);
      }
    } else if (open && !lessonId) {
      setTitle('');
      setDuration('');
      setIsFreePreview(false);
      setUrl('');
      setDescription('');
      setResources([]);
    }
  }, [open, sectionId, lessonId]);  // ⚠️ removed 'sections' from deps — prevents form reset during save

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Lesson title is required.');
      return;
    }
    const targetSectionId = sectionId || sections[0]?.id;
    if (!targetSectionId) {
      toast.error('No section available to add this lesson.');
      return;
    }
    
    const data = { title: title.trim(), duration, isFreePreview, url, type: 'VIDEO' as const, description, resources };
    
    if (lessonId) {
      updateLessonData(targetSectionId, lessonId, data);
      toast.success('Lesson updated!');
    } else {
      addLessonWithData?.(targetSectionId, data);
      toast.success('Lesson added!');
    }
    onOpenChange(false);
  };
    const handleFileUpload = async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Upload`, {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (data.success) {
          setUrl(data.url);
        }
      } catch (err) {
        console.error('Upload failed', err);
      }
    };

    return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="max-w-2xl w-[600px] p-0 gap-0 overflow-hidden bg-slate-50 flex flex-col sm:max-w-xl">
        <SheetHeader className="p-4 border-b bg-white">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-blue-50 flex items-center justify-center">
              <Video className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <SheetTitle className="text-base text-left">Video lesson</SheetTitle>
              <p className="text-xs text-muted-foreground mt-0.5 text-left">Edit lesson details below</p>
            </div>
          </div>
        </SheetHeader>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="space-y-4">
            <div>
              <Label className="text-xs text-red-500">Lesson title *</Label>
              <Input placeholder="Welcome to the course" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 h-9 text-xs bg-white" />
            </div>
            
            <div>
              <Label className="text-xs">Short description</Label>
              <Textarea placeholder="What will the student learn in this lesson?" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 text-xs bg-white h-20" />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
              <div className="flex gap-2">
                <Video className="h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Free preview</p>
                  <p className="text-[10px] text-muted-foreground">Anyone can view this lesson before enrolling</p>
                </div>
              </div>
              <Switch checked={isFreePreview} onCheckedChange={setIsFreePreview} />
            </div>

            <div>
              <Label className="text-xs mb-2 block">Video source</Label>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  { id: 'upload', label: 'Upload video', icon: Upload },
                  { id: 'external', label: 'Video link', icon: LinkIcon }
                ].map(src => (
                  <button 
                    key={src.id}
                    className={`flex flex-col items-center justify-center gap-2 p-3 border rounded-lg text-xs transition-colors ${sourceType === src.id ? 'border-blue-500 bg-blue-50 text-blue-700' : 'bg-white hover:bg-slate-50'}`}
                    onClick={() => setSourceType(src.id)}
                  >
                    <src.icon className="h-4 w-4" />
                    {src.label}
                  </button>
                ))}
              </div>

              {sourceType === 'upload' && (
                <div 
                  className={`border-2 border-dashed rounded-lg p-1 bg-white flex flex-col items-center justify-center text-center cursor-pointer transition-colors relative overflow-hidden min-h-[160px] ${isDragging ? 'border-blue-500 bg-blue-50' : 'hover:bg-slate-50'}`}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'VIDEO') {
                      document.getElementById('video-upload-input')?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith('video/')) {
                      handleFileUpload(file);
                    }
                  }}
                >
                  <input 
                    type="file" 
                    id="video-upload-input" 
                    className="hidden" 
                    accept="video/mp4,video/webm,video/quicktime" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file);
                      }
                    }}
                  />
                  {url ? (
                    <video src={url} controls className="w-full max-h-48 object-contain rounded bg-black" />
                  ) : (
                    <div className="p-8 flex flex-col items-center">
                      <Upload className={`h-8 w-8 mb-3 ${isDragging ? 'text-blue-500' : 'text-slate-400'}`} />
                      <p className="text-sm font-semibold">Drop video file here or click to upload</p>
                      <p className="text-xs text-muted-foreground mt-1 mb-4">MP4, MOV, WebM · up to 4GB · 1080p recommended</p>
                    </div>
                  )}
                </div>
              )}
              {sourceType !== 'upload' && (
                <div className="mt-4">
                   <Input placeholder={`Paste ${sourceType} URL here...`} value={url} onChange={e => setUrl(e.target.value)} className="h-9 text-xs" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs">Duration (mm:ss)</Label>
                <Input placeholder="5:00" value={duration} onChange={e => setDuration(e.target.value)} className="mt-1 h-9 text-xs bg-white" />
              </div>
              <div>
                <Label className="text-xs">Thumbnail URL</Label>
                <Input placeholder="https://... (optional)" className="mt-1 h-9 text-xs bg-white" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs">Transcript / captions</Label>
                <button className="text-xs text-blue-600 flex items-center hover:underline">
                  <span className="text-xl leading-none mr-1">✧</span> Auto-generate
                </button>
              </div>
              <Textarea placeholder="Paste transcript here for accessibility & search. AI can generate this after upload." className="h-24 text-xs bg-white" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs flex items-center gap-2">
                  <span className="transform rotate-45">📎</span> Downloadable resources
                </Label>
                <button type="button" className="text-xs font-semibold flex items-center hover:text-blue-600" onClick={() => setResources([...resources, { name: '', url: '' }])}>
                  <Plus className="h-3 w-3 mr-1" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {resources.map((res, index) => (
                  <div key={index} className="flex gap-2">
                    <Input 
                      placeholder="Resource name" 
                      className="h-9 text-xs bg-white flex-1" 
                      value={res.name}
                      onChange={(e) => {
                        const newResources = [...resources];
                        newResources[index].name = e.target.value;
                        setResources(newResources);
                      }}
                    />
                    <Input 
                      placeholder="URL" 
                      className="h-9 text-xs bg-white flex-1" 
                      value={res.url}
                      onChange={(e) => {
                        const newResources = [...resources];
                        newResources[index].url = e.target.value;
                        setResources(newResources);
                      }}
                    />
                    <Button 
                      type="button"
                      size="icon" 
                      variant="ghost" 
                      className="text-red-500 h-9 w-9 border bg-white hover:bg-red-50"
                      onClick={() => setResources(resources.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {resources.length === 0 && (
                  <p className="text-xs text-muted-foreground italic text-center py-2 border border-dashed rounded bg-white">No resources added yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t bg-white flex justify-end gap-2 mt-auto">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>Save lesson</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ReadingLessonModal({ open, onOpenChange, sectionId, lessonId }: Props) {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [resources, setResources] = useState<{name: string, url: string}[]>([]);

  const sections = useCourseStore(state => state.sections);
  const updateLessonData = useCourseStore(state => state.updateLessonData);
  const addLessonWithData = useCourseStore(state => state.addLessonWithData);

  useEffect(() => {
    if (open && sectionId && lessonId) {
      const sec = sections.find(s => s.id === sectionId);
      const les = sec?.lessons?.find(l => l.id === lessonId);
      if (les) {
        setTitle(les.title || '');
        setDuration(les.duration || '');
        setIsFreePreview(les.isFreePreview || false);
        setContent(les.content || '');
        setDescription(les.description || '');
        setResources(les.resources || []);
      }
    } else if (open && !lessonId) {
      setTitle('');
      setDuration('');
      setIsFreePreview(false);
      setContent('');
      setDescription('');
      setResources([]);
    }
  }, [open, sectionId, lessonId]);  // ⚠️ removed 'sections' from deps — prevents form reset during save

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Lesson title is required.');
      return;
    }
    const targetSectionId = sectionId || sections[0]?.id;
    if (!targetSectionId) {
      toast.error('No section available to add this lesson.');
      return;
    }
    
    const data = { title: title.trim(), duration, isFreePreview, content, type: 'READING' as const, description, resources };
    
    if (lessonId) {
      updateLessonData(targetSectionId, lessonId, data);
      toast.success('Lesson updated!');
    } else {
      addLessonWithData?.(targetSectionId, data);
      toast.success('Lesson added!');
    }
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="max-w-2xl w-[600px] p-0 gap-0 overflow-hidden bg-slate-50 flex flex-col sm:max-w-xl">
        <SheetHeader className="p-4 border-b bg-white">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-blue-50 flex items-center justify-center">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <SheetTitle className="text-base text-left">Reading lesson</SheetTitle>
              <p className="text-xs text-muted-foreground mt-0.5 text-left">Fill in the details to create a lesson</p>
            </div>
          </div>
        </SheetHeader>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="space-y-4">
            <div>
              <Label className="text-xs text-red-500">Lesson title *</Label>
              <Input placeholder="e.g. Introduction to React Hooks" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 h-9 text-xs bg-white" />
            </div>
            
            <div>
              <Label className="text-xs">Short description</Label>
              <Textarea placeholder="What will the student learn in this lesson?" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 text-xs bg-white h-20" />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
              <div className="flex gap-2">
                <FileText className="h-4 w-4 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Free preview</p>
                  <p className="text-[10px] text-muted-foreground">Anyone can view this lesson before enrolling</p>
                </div>
              </div>
              <Switch checked={isFreePreview} onCheckedChange={setIsFreePreview} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs block">Lesson content</Label>
                <span className="text-[10px] text-muted-foreground">0 words · ~1 min read</span>
              </div>
              <div className="border rounded-md bg-white overflow-hidden">
                <div className="border-b px-2 py-1 flex items-center gap-1 bg-slate-50">
                  {/* Fake Toolbar */}
                  <button className="p-1 hover:bg-slate-200 rounded font-serif font-bold text-sm">B</button>
                  <button className="p-1 hover:bg-slate-200 rounded font-serif italic text-sm">I</button>
                  <button className="p-1 hover:bg-slate-200 rounded font-serif underline text-sm">U</button>
                  <div className="w-px h-4 bg-slate-300 mx-1"></div>
                  <button className="p-1 hover:bg-slate-200 rounded text-sm font-semibold">H2</button>
                  <button className="p-1 hover:bg-slate-200 rounded text-sm font-semibold">H3</button>
                  <div className="w-px h-4 bg-slate-300 mx-1"></div>
                  <button className="p-1 hover:bg-slate-200 rounded text-sm font-serif">"</button>
                  <button className="p-1 hover:bg-slate-200 rounded text-sm font-mono">{`<>`}</button>
                </div>
                <Textarea 
                  placeholder="Write your lesson content. Use headings to break up sections, lists for steps, and code blocks for snippets." 
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="border-0 focus-visible:ring-0 rounded-none min-h-[200px] text-xs resize-y" 
                />
              </div>
            </div>

            <div className="max-w-[200px]">
              <Label className="text-xs">Estimated reading time (minutes)</Label>
              <Input placeholder="5" value={duration} onChange={e => setDuration(e.target.value)} className="mt-1 h-9 text-xs bg-white" />
              <p className="text-[10px] text-muted-foreground mt-1">Auto-estimate from word count: ~1 min</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-xs flex items-center gap-2">
                  <span className="transform rotate-45">📎</span> Downloadable resources
                </Label>
                <button type="button" className="text-xs font-semibold flex items-center hover:text-blue-600" onClick={() => setResources([...resources, { name: '', url: '' }])}>
                  <Plus className="h-3 w-3 mr-1" /> Add
                </button>
              </div>
              <div className="space-y-2">
                {resources.map((res, index) => (
                  <div key={index} className="flex gap-2">
                    <Input 
                      placeholder="Resource name" 
                      className="h-9 text-xs bg-white flex-1" 
                      value={res.name}
                      onChange={(e) => {
                        const newResources = [...resources];
                        newResources[index].name = e.target.value;
                        setResources(newResources);
                      }}
                    />
                    <Input 
                      placeholder="URL" 
                      className="h-9 text-xs bg-white flex-1" 
                      value={res.url}
                      onChange={(e) => {
                        const newResources = [...resources];
                        newResources[index].url = e.target.value;
                        setResources(newResources);
                      }}
                    />
                    <Button 
                      type="button"
                      size="icon" 
                      variant="ghost" 
                      className="text-red-500 h-9 w-9 border bg-white hover:bg-red-50"
                      onClick={() => setResources(resources.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {resources.length === 0 && (
                  <p className="text-xs text-muted-foreground italic text-center py-2 border border-dashed rounded bg-white">No resources attached. Add slides, code samples, or PDFs.</p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t bg-white flex justify-end gap-2 mt-auto">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>Save lesson</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface Question {
  id: string;
  text: string;
  type: 'SingleChoice' | 'MultipleChoice' | 'TrueFalse' | 'ShortAnswer' | 'Rating';
  options: string[];
  correctOptions: number[];
  correctAnswerText?: string;
  ratingScale?: number;
}

export function QuizLessonModal({ open, onOpenChange, sectionId, lessonId, isFinalExam, existingTestId, onSaveExam }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number | ''>('');
  const [difficulty, setDifficulty] = useState('');
  const [passMark, setPassMark] = useState<number | ''>('');
  const [pointsPerQuestion, setPointsPerQuestion] = useState<number | ''>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [testId, setTestId] = useState<number | null>(null);

  const sections = useCourseStore(state => state.sections);
  const updateLessonData = useCourseStore(state => state.updateLessonData);
  const addLessonWithData = useCourseStore(state => state.addLessonWithData);

  useEffect(() => {
    if (open) {
      let currentTestId: number | null = null;
      
      if (isFinalExam) {
        currentTestId = existingTestId || null;
        setTestId(currentTestId);
      } else if (sectionId && lessonId) {
        const sec = sections.find(s => s.id === sectionId);
        const les = sec?.lessons?.find(l => l.id === lessonId);
        if (les) {
          setTitle(les.title || '');
          setDescription(les.description || '');
          currentTestId = les.testId || null;
          setTestId(currentTestId);
        }
      } else if (!lessonId) {
        setTitle('');
        setDescription('');
        setCategory('');
        setDurationMinutes('');
        setDifficulty('');
        setPassMark('');
        setPointsPerQuestion('');
        setQuestions([]);
        setTestId(null);
      }
      
      if (currentTestId) {
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/MockTest/GetById/${currentTestId}`)
            .then(res => res.json())
            .then(data => {
              if (data.success && (data.data || data.testDetail)) {
                 const details = data.data || data.testDetail;
                 setCategory(details.category || '');
                 setDurationMinutes(details.durationMinutes || '');
                 setDifficulty(details.difficulty || '');
                 setPassMark(details.passMark || '');
                 setPointsPerQuestion(details.pointsPerQuestion || '');
                 if (details.questionsData) {
                   try {
                     setQuestions(JSON.parse(details.questionsData));
                   } catch (e) {}
                 }
              }
            });
      }
    }
  }, [open, sectionId, lessonId, isFinalExam, existingTestId]); // ⚠️ removed 'sections' from deps

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Quiz title is required.');
      return;
    }
    const targetSectionId = sectionId || sections[0]?.id;
    if (!isFinalExam && !targetSectionId) {
      toast.error('No section available to add this quiz.');
      return;
    }

    const request = {
      testID: testId || 0,
      title: title || 'Untitled Quiz',
      category: category,
      durationMinutes: durationMinutes ? Number(durationMinutes) : null,
      difficulty: difficulty,
      passMark: passMark ? Number(passMark) : null,
      pointsPerQuestion: pointsPerQuestion ? Number(pointsPerQuestion) : null,
      questionsData: JSON.stringify(questions),
      questionsCount: questions.length,
      isActive: true,
      isDeleted: false,
      createdByTutorID: 1
    };

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/MockTest/AddEdit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      const data = await res.json();
      if (data.success) {
        const savedTestId = data.data?.testID || (data.data || data.testDetail)?.testID || data.testID || testId;
        
        if (isFinalExam && onSaveExam) {
          onSaveExam(savedTestId);
        } else {
          const lessonData = { title, description, type: 'QUIZ' as const, testId: savedTestId, duration: '' };
          
          if (lessonId) {
            updateLessonData(targetSectionId!, lessonId, lessonData);
            toast.success('Quiz updated!');
          } else {
            addLessonWithData?.(targetSectionId!, lessonData);
            toast.success('Quiz added!');
          }
        }
        onOpenChange(false);
      } else {
        toast.error('Failed to save quiz API');
        console.error('Failed to save quiz API:', data);
      }
    } catch (e) {
      toast.error('Error saving quiz');
      console.error('Save quiz error:', e);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      id: 'q' + Date.now(),
      text: '',
      type: 'SingleChoice',
      options: ['', '', '', ''],
      correctOptions: [0]
    }]);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="max-w-2xl w-[600px] p-0 gap-0 overflow-hidden bg-slate-50 flex flex-col sm:max-w-xl">
        <SheetHeader className="p-4 border-b bg-white">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-blue-50 flex items-center justify-center">
              <ListChecks className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <SheetTitle className="text-base text-left">Quiz lesson</SheetTitle>
              <p className="text-xs text-muted-foreground mt-0.5 text-left">Create a multiple choice quiz to test students</p>
            </div>
          </div>
        </SheetHeader>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="space-y-4">
            <div>
              <Label className="text-xs text-red-500">Quiz title *</Label>
              <Input placeholder="e.g. React Fundamentals Quiz" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 h-9 text-xs bg-white" />
            </div>
            
            <div>
              <Label className="text-xs">Short description</Label>
              <Textarea placeholder="What will the student learn in this quiz?" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 text-xs bg-white h-20" />
            </div>
            
            <div>
              <Label className="text-xs">Quiz Type (Category)</Label>
              <Input placeholder="e.g. Assessment" value={category} onChange={e => setCategory(e.target.value)} className="mt-1 h-9 text-xs bg-white" />
            </div>

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-sm font-semibold text-slate-800">Questions ({questions.length})</Label>
                <Button type="button" size="sm" variant="outline" className="h-8 text-xs bg-white" onClick={addQuestion}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add question
                </Button>
              </div>

              <div className="space-y-6">
                {questions.map((q, qIndex) => (
                  <div key={q.id} className="p-4 bg-white border rounded-lg shadow-sm space-y-4 relative">
                    <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-7 w-7 text-red-500 hover:bg-red-50" onClick={() => setQuestions(questions.filter((_, i) => i !== qIndex))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    
                    <div className="pr-8">
                      <Label className="text-xs text-slate-500 font-semibold mb-1 block">Question {qIndex + 1}</Label>
                      <Input placeholder="Enter your question here..." value={q.text} onChange={e => {
                        const newQ = [...questions];
                        newQ[qIndex].text = e.target.value;
                        setQuestions(newQ);
                      }} className="h-9 text-xs" />
                    </div>

                    <div>
                      <Label className="text-xs mb-1 block">Question Type</Label>
                      <select 
                        className="w-full h-9 text-xs rounded-md border border-input bg-background px-3 py-1 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        value={q.type}
                        onChange={(e) => {
                          const newQ = [...questions];
                          const t = e.target.value as any;
                          newQ[qIndex].type = t;
                          if (t === 'SingleChoice') {
                            newQ[qIndex].correctOptions = [newQ[qIndex].correctOptions[0] || 0];
                          } else if (t === 'TrueFalse') {
                            newQ[qIndex].options = ['True', 'False'];
                            newQ[qIndex].correctOptions = [0];
                          } else if (t === 'ShortAnswer') {
                            newQ[qIndex].options = [];
                            newQ[qIndex].correctAnswerText = newQ[qIndex].correctAnswerText || '';
                          } else if (t === 'Rating') {
                            newQ[qIndex].options = [];
                            newQ[qIndex].ratingScale = newQ[qIndex].ratingScale || 5;
                          }
                          setQuestions(newQ);
                        }}
                      >
                        <option value="SingleChoice">Single Choice</option>
                        <option value="MultipleChoice">Multiple Choice</option>
                        <option value="TrueFalse">True / False</option>
                        <option value="ShortAnswer">Short Answer</option>
                        <option value="Rating">Rating</option>
                      </select>
                    </div>

                    {q.type === 'SingleChoice' || q.type === 'MultipleChoice' || q.type === 'TrueFalse' ? (
                      <div className="space-y-2">
                        <Label className="text-xs text-slate-500 font-semibold block">Options & Right Answer</Label>
                        {q.options.map((opt, optIndex) => (
                          <div key={optIndex} className="flex items-center gap-2">
                            <button 
                              type="button"
                              className="flex-shrink-0 focus:outline-none"
                              onClick={() => {
                                const newQ = [...questions];
                                if (q.type === 'SingleChoice' || q.type === 'TrueFalse') {
                                  newQ[qIndex].correctOptions = [optIndex];
                                } else {
                                  if (newQ[qIndex].correctOptions.includes(optIndex)) {
                                    newQ[qIndex].correctOptions = newQ[qIndex].correctOptions.filter(i => i !== optIndex);
                                  } else {
                                    newQ[qIndex].correctOptions.push(optIndex);
                                  }
                                }
                                setQuestions(newQ);
                              }}
                            >
                              {q.correctOptions.includes(optIndex) ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <Circle className="h-5 w-5 text-slate-300 hover:text-slate-400" />
                              )}
                            </button>
                            <Input 
                              placeholder={`Option ${optIndex + 1}`} 
                              value={opt} 
                              readOnly={q.type === 'TrueFalse'}
                              onChange={(e) => {
                                const newQ = [...questions];
                                newQ[qIndex].options[optIndex] = e.target.value;
                                setQuestions(newQ);
                              }} 
                              className={`h-8 text-xs flex-1 ${q.type === 'TrueFalse' ? 'bg-slate-50' : ''}`} 
                            />
                            {q.type !== 'TrueFalse' && (
                              <Button 
                                type="button"
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 flex-shrink-0"
                                onClick={() => {
                                  const newQ = [...questions];
                                  newQ[qIndex].options = newQ[qIndex].options.filter((_, i) => i !== optIndex);
                                  newQ[qIndex].correctOptions = newQ[qIndex].correctOptions.filter(i => i !== optIndex).map(i => i > optIndex ? i - 1 : i);
                                  setQuestions(newQ);
                                }}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        ))}
                        {q.type !== 'TrueFalse' && (
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm" 
                            className="text-xs text-blue-600 h-8 mt-1 px-2"
                            onClick={() => {
                              const newQ = [...questions];
                              newQ[qIndex].options.push('');
                              setQuestions(newQ);
                            }}
                          >
                            <Plus className="h-3 w-3 mr-1" /> Add option
                          </Button>
                        )}
                      </div>
                    ) : q.type === 'ShortAnswer' ? (
                      <div className="space-y-2">
                        <Label className="text-xs text-slate-500 font-semibold block">Correct Answer / Keyword</Label>
                        <Input 
                          placeholder="Type the exact expected answer..." 
                          value={q.correctAnswerText || ''} 
                          onChange={e => {
                            const newQ = [...questions];
                            newQ[qIndex].correctAnswerText = e.target.value;
                            setQuestions(newQ);
                          }}
                          className="h-9 text-xs"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">Students must type this text (case-insensitive) to pass.</p>
                      </div>
                    ) : q.type === 'Rating' ? (
                      <div className="space-y-2">
                        <Label className="text-xs text-slate-500 font-semibold block">Rating Scale (Max Value)</Label>
                        <div className="flex items-center gap-2">
                          <Input 
                            type="number"
                            min="2"
                            max="10"
                            value={q.ratingScale || 5} 
                            onChange={e => {
                              const newQ = [...questions];
                              newQ[qIndex].ratingScale = parseInt(e.target.value) || 5;
                              setQuestions(newQ);
                            }}
                            className="h-9 text-xs w-24"
                          />
                          <span className="text-xs text-slate-500">Stars</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">Students will rate from 1 to {q.ratingScale || 5}. No correct answer applies.</p>
                      </div>
                    ) : null}
                  </div>
                ))}
                
                {questions.length === 0 && (
                  <div className="py-12 text-center border-2 border-dashed rounded-lg bg-slate-50/50">
                    <ListChecks className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-600">No questions added</p>
                    <p className="text-xs text-slate-400 mt-1">Click the Add question button above to start building your quiz.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t bg-white flex justify-end gap-2 mt-auto">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>Save Quiz</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
