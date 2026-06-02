import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GripVertical, Plus, Trash2, Video, FileText, ListChecks, Edit2, Copy } from 'lucide-react';
import { useCourseStore, Section, Lesson } from '../store/courseStore';
import { VideoLessonModal, ReadingLessonModal, QuizLessonModal } from './LessonModals';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';

interface Props {
  onNext: () => void;
  onBack: () => void;
  onSaveDraft: () => void;
}

export function CurriculumTab({ onNext, onBack, onSaveDraft }: Props) {
  const sections = useCourseStore(state => state.sections);
  const addSection = useCourseStore(state => state.addSection);
  const removeSection = useCourseStore(state => state.removeSection);
  const renameSection = useCourseStore(state => state.renameSection);
  const addLesson = useCourseStore(state => state.addLesson);
  const removeLesson = useCourseStore(state => state.removeLesson);
  const renameLesson = useCourseStore(state => state.renameLesson);

  const [activeModal, setActiveModal] = useState<{ type: 'video' | 'reading' | 'quiz', sectionId: string, lessonId: string | null } | null>(null);

  const totalLessons = sections.reduce((acc, sec) => acc + sec.lessons.length, 0);

  const handleAddLesson = (sectionId: string, type: 'video' | 'reading' | 'quiz') => {
    // Usually, we'd add it to the store after the modal is saved.
    // For now, we open the modal and let the modal handle saving it if it's new.
    setActiveModal({ type, sectionId, lessonId: null });
  };

  const handleEditLesson = (sectionId: string, lesson: Lesson) => {
    setActiveModal({ type: lesson.type, sectionId, lessonId: lesson.id });
  };

  return (
    <Card className="mt-4 shadow-sm border-slate-200">
      <CardHeader className="pb-3 flex flex-row items-center justify-between border-b mb-4 bg-white rounded-t-xl">
        <div>
          <CardTitle className="text-base font-semibold text-slate-800">Course curriculum</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">{sections.length} sections · {totalLessons} lessons · 21 min total</p>
        </div>
        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 h-8" onClick={addSection}>
          <Plus className="mr-1 h-4 w-4" /> Add section
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {sections.map((sec) => (
          <div key={sec.id} className="rounded-lg border border-slate-200 bg-slate-50/50 shadow-sm overflow-hidden">
            {/* Section Header */}
            <div className="flex items-center gap-3 p-3.5 border-b bg-white">
              <GripVertical className="h-5 w-5 text-slate-300 hover:text-slate-500 cursor-move" />
              <div className="font-semibold text-sm flex-1 text-slate-800">{sec.title}</div>
              <div className="text-center px-2 flex flex-col items-center">
                <div className="font-bold text-xs text-slate-700">{sec.lessons.length}</div>
                <div className="text-[10px] text-slate-500 font-medium">lessons</div>
              </div>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => removeSection(sec.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Lessons List */}
            <div className="p-4 space-y-3">
              {sec.lessons.length === 0 ? (
                <div className="text-center text-xs text-slate-400 italic py-4">
                  No lessons yet — add one below
                </div>
              ) : (
                sec.lessons.map((l) => (
                  <div key={l.id} className="flex items-center gap-3 p-3 rounded-md border border-slate-200 bg-white shadow-sm hover:border-blue-200 transition-colors group">
                    <GripVertical className="h-4 w-4 text-slate-300 hover:text-slate-500 cursor-move" />
                    <div className="h-7 w-7 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                      {l.type === 'video' ? <Video className="h-3.5 w-3.5 text-blue-600" /> : 
                       l.type === 'reading' ? <FileText className="h-3.5 w-3.5 text-blue-600" /> : 
                       <ListChecks className="h-3.5 w-3.5 text-blue-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{l.title}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-slate-500 font-medium">{l.duration}</span>
                        {l.type === 'video' && <Badge variant="outline" className="text-[9px] text-emerald-600 border-emerald-200 bg-emerald-50 h-4.5 px-1.5 font-medium rounded-sm">Preview</Badge>}
                        <Badge variant="outline" className="text-[9px] text-amber-600 border-amber-200 bg-amber-50 h-4.5 px-1.5 font-medium rounded-sm">Incomplete</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[11px] text-slate-400 font-medium capitalize mr-2">{l.type}</span>
                      <Button size="icon" variant="ghost" className="h-7 w-7 rounded-sm" onClick={() => handleEditLesson(sec.id, l)}>
                        <Edit2 className="h-3.5 w-3.5 text-slate-600" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 rounded-sm">
                        <Copy className="h-3.5 w-3.5 text-slate-600" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 rounded-sm text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => removeLesson(sec.id, l.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}

              {/* Add Lesson Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 mt-4">
                <span className="text-[11px] text-slate-500 mr-2 font-medium">Add:</span>
                <Button size="sm" variant="outline" className="h-7 px-3 text-xs bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-md" onClick={() => handleAddLesson(sec.id, 'video')}>
                  <Video className="h-3.5 w-3.5 mr-1.5 text-slate-400" />Video
                </Button>
                <Button size="sm" variant="outline" className="h-7 px-3 text-xs bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-md" onClick={() => handleAddLesson(sec.id, 'reading')}>
                  <FileText className="h-3.5 w-3.5 mr-1.5 text-slate-400" />Reading
                </Button>
                <Button size="sm" variant="outline" className="h-7 px-3 text-xs bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-md" onClick={() => handleAddLesson(sec.id, 'quiz')}>
                  <ListChecks className="h-3.5 w-3.5 mr-1.5 text-slate-400" />Quiz
                </Button>
              </div>
            </div>
          </div>
        ))}
        
        {/* Modals */}
        <VideoLessonModal 
          open={activeModal?.type === 'video'} 
          onOpenChange={(open) => !open && setActiveModal(null)} 
          sectionId={activeModal?.sectionId || null}
          lessonId={activeModal?.lessonId || null}
        />
        <ReadingLessonModal 
          open={activeModal?.type === 'reading'} 
          onOpenChange={(open) => !open && setActiveModal(null)} 
          sectionId={activeModal?.sectionId || null}
          lessonId={activeModal?.lessonId || null}
        />
        <QuizLessonModal 
          open={activeModal?.type === 'quiz'} 
          onOpenChange={(open) => !open && setActiveModal(null)} 
          sectionId={activeModal?.sectionId || null}
          lessonId={activeModal?.lessonId || null}
        />
      </CardContent>
      
      <div className="flex justify-between items-center p-4 border-t bg-slate-50/50 rounded-b-xl">
        <Button variant="outline" onClick={onBack}>
          <ChevronLeft className="mr-1 h-4 w-4" /> Back: Basic Info
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onSaveDraft}>
            <Save className="mr-2 h-4 w-4" /> Save draft
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700" onClick={onNext}>
            Next: Final Exam <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
