import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { GripVertical, Plus, Trash2, Video, FileText, ListChecks, Edit2, Copy, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { useCourseStore, Section, Lesson } from '../store/courseStore';
import { VideoLessonModal, ReadingLessonModal, QuizLessonModal } from './LessonModals';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Props {
  onNext: () => void;
  onBack: () => void;
  onSaveDraft: () => void;
}

// Helper
const isLessonComplete = (lesson: Lesson): boolean => {
  if (!lesson.title?.trim()) return false;
  if (lesson.type === 'VIDEO') return !!(lesson.url?.trim());
  if (lesson.type === 'READING') return !!(lesson.content?.trim());
  if (lesson.type === 'QUIZ') return !!(lesson.testId);
  return false;
};

// SortableLesson Component
function SortableLesson({ lesson, sectionId, onEdit, onCopy, onRemove }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lesson.id,
    data: { type: 'Lesson', sectionId, lesson },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
    zIndex: isDragging ? 2 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-3 p-3 rounded-md border border-slate-200 bg-white shadow-sm hover:border-blue-200 transition-colors group">
      <div {...attributes} {...listeners} className="cursor-move outline-none">
        <GripVertical className="h-4 w-4 text-slate-300 hover:text-slate-500" />
      </div>
      <div className="h-7 w-7 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
        {lesson.type === 'VIDEO' ? <Video className="h-3.5 w-3.5 text-blue-600" /> : 
         lesson.type === 'READING' ? <FileText className="h-3.5 w-3.5 text-blue-600" /> : 
         <ListChecks className="h-3.5 w-3.5 text-blue-600" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-slate-800 truncate">{lesson.title}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] text-slate-500 font-medium">{lesson.duration}</span>
          {lesson.type === 'VIDEO' && !lesson.url && <Badge variant="outline" className="text-[9px] text-emerald-600 border-emerald-200 bg-emerald-50 h-4.5 px-1.5 font-medium rounded-sm">Preview</Badge>}
          {isLessonComplete(lesson)
            ? <Badge variant="outline" className="text-[9px] text-green-600 border-green-200 bg-green-50 h-4.5 px-1.5 font-medium rounded-sm">Complete</Badge>
            : <Badge variant="outline" className="text-[9px] text-amber-600 border-amber-200 bg-amber-50 h-4.5 px-1.5 font-medium rounded-sm">Incomplete</Badge>
          }
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-[11px] text-slate-400 font-medium capitalize mr-1">{lesson.type?.toLowerCase() || 'video'}</span>
        <Button
          size="icon" variant="ghost" className="h-7 w-7 rounded-sm hover:bg-blue-50" title="Edit lesson"
          onClick={(e) => { e.stopPropagation(); onEdit(sectionId, lesson); }}
        >
          <Edit2 className="h-3.5 w-3.5 text-slate-500" />
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7 rounded-sm hover:bg-slate-100" title="Duplicate lesson"
          onClick={(e) => { e.stopPropagation(); onCopy(sectionId, lesson); }}
        >
          <Copy className="h-3.5 w-3.5 text-slate-500" />
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7 rounded-sm text-red-400 hover:text-red-600 hover:bg-red-50"
          onClick={(e) => { e.stopPropagation(); onRemove(sectionId, lesson.id); }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

// SortableSection Component
function SortableSection({ sec, onRename, onRemove, onAddLesson, onEditLesson, onCopyLesson, onRemoveLesson }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sec.id,
    data: { type: 'Section', section: sec },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <div ref={setNodeRef} style={style} className="rounded-lg border border-slate-200 bg-slate-50/50 shadow-sm overflow-hidden mb-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 p-3.5 border-b bg-white">
        <div {...attributes} {...listeners} className="cursor-move outline-none">
          <GripVertical className="h-5 w-5 text-slate-300 hover:text-slate-500" />
        </div>
        <Input
          className="font-semibold text-sm flex-1 text-slate-800 border-transparent hover:border-slate-200 focus:border-blue-500 transition-colors bg-transparent px-2 h-8"
          value={sec.title}
          onChange={(e) => onRename(sec.id, e.target.value)}
        />
        <div className="text-center px-2 flex flex-col items-center">
          <div className="font-bold text-xs text-slate-700">{sec?.lessons?.length || 0}</div>
          <div className="text-[10px] text-slate-500 font-medium">lessons</div>
        </div>
        <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => onRemove(sec.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Lessons List */}
      <div className="p-4 space-y-3">
        {!sec?.lessons || sec.lessons.length === 0 ? (
          <div className="text-center text-xs text-slate-400 italic py-4">
            No lessons yet — add one below
          </div>
        ) : (
          <SortableContext items={(sec.lessons || []).map((l: any) => l.id)} strategy={verticalListSortingStrategy}>
            {(sec.lessons || []).map((l: any) => (
              <SortableLesson key={l.id} lesson={l} sectionId={sec.id} onEdit={onEditLesson} onCopy={onCopyLesson} onRemove={onRemoveLesson} />
            ))}
          </SortableContext>
        )}

        {/* Add Lesson Buttons */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 mt-4">
          <span className="text-[11px] text-slate-500 mr-2 font-medium">Add:</span>
          <Button size="sm" variant="outline" className="h-7 px-3 text-xs bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-md" onClick={() => onAddLesson(sec.id, 'video')}>
            <Video className="h-3.5 w-3.5 mr-1.5 text-slate-400" />Video
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-3 text-xs bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-md" onClick={() => onAddLesson(sec.id, 'reading')}>
            <FileText className="h-3.5 w-3.5 mr-1.5 text-slate-400" />Reading
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-3 text-xs bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm rounded-md" onClick={() => onAddLesson(sec.id, 'quiz')}>
            <ListChecks className="h-3.5 w-3.5 mr-1.5 text-slate-400" />Quiz
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CurriculumTab({ onNext, onBack, onSaveDraft }: Props) {
  const sections = useCourseStore(state => state.sections);
  const addSection = useCourseStore(state => state.addSection);
  const removeSection = useCourseStore(state => state.removeSection);
  const renameSection = useCourseStore(state => state.renameSection);
  const removeLesson = useCourseStore(state => state.removeLesson);
  const addLessonWithData = useCourseStore(state => state.addLessonWithData);
  const reorderSections = useCourseStore(state => state.reorderSections);
  const reorderLessons = useCourseStore(state => state.reorderLessons);

  const [activeModal, setActiveModal] = useState<{ type: 'VIDEO' | 'READING' | 'QUIZ', sectionId: string, lessonId: string | null } | null>(null);

  const totalLessons = (sections || []).reduce((acc, sec) => acc + (sec?.lessons?.length || 0), 0);

  const handleAddLesson = (sectionId: string, type: 'VIDEO' | 'READING' | 'QUIZ') => {
    setActiveModal({ type: type.toLowerCase() as any, sectionId, lessonId: null });
  };

  const handleEditLesson = (sectionId: string, lesson: Lesson) => {
    const normalizedType = lesson.type?.toLowerCase();
    const lessonType = (normalizedType === 'video' || normalizedType === 'reading' || normalizedType === 'quiz')
      ? normalizedType
      : 'video';
    setActiveModal({ type: lessonType as any, sectionId, lessonId: lesson.id });
  };

  const handleCopyLesson = (sectionId: string, lesson: Lesson) => {
    addLessonWithData(sectionId, {
      ...lesson,
      id: `l${Date.now()}`,
      title: `${lesson.title} (Copy)`,
    });
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 }, // 5px distance constraint allows clicking buttons without triggering drag
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'Section' && overData?.type === 'Section') {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      reorderSections(oldIndex, newIndex);
    } 
    else if (activeData?.type === 'Lesson' && overData?.type === 'Lesson') {
      if (activeData.sectionId !== overData.sectionId) return; // Disallow cross-section dragging
      const sectionId = activeData.sectionId;
      const section = sections.find(s => s.id === sectionId);
      if (!section || !section.lessons) return;

      const oldIndex = section.lessons.findIndex(l => l.id === active.id);
      const newIndex = section.lessons.findIndex(l => l.id === over.id);
      reorderLessons(sectionId, oldIndex, newIndex);
    }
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
      <CardContent className="space-y-0">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={(sections || []).map(s => s.id)} strategy={verticalListSortingStrategy}>
            {(sections || []).map((sec) => (
              <SortableSection 
                key={sec.id} 
                sec={sec} 
                onRename={renameSection}
                onRemove={removeSection}
                onAddLesson={handleAddLesson}
                onEditLesson={handleEditLesson}
                onCopyLesson={handleCopyLesson}
                onRemoveLesson={removeLesson}
              />
            ))}
          </SortableContext>
        </DndContext>
        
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
