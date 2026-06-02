import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Image, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { BasicInfoSchema, BasicInfoFormValues } from '../schemas/courseSchemas';
import { useCourseStore } from '../store/courseStore';
import { Button } from '@/components/ui/button';
import { ChevronRight, Save } from 'lucide-react';
import { RichTextEditor } from '@/components/ui/RichTextEditor';
import { DynamicListField } from '@/components/ui/DynamicListField';

interface Props {
  dropdowns: any;
  onNext: () => void;
  onSaveDraft: () => void;
}

export function BasicInfoTab({ dropdowns, onNext, onSaveDraft }: Props) {
  const meta = useCourseStore((state) => state.meta);
  const setMeta = useCourseStore((state) => state.setMeta);

  const { register, handleSubmit, setValue, watch, control, formState: { errors } } = useForm<BasicInfoFormValues>({
    resolver: zodResolver(BasicInfoSchema),
    values: meta,
  });

  // Watch form values and sync to Zustand store
  useEffect(() => {
    const subscription = watch((value) => {
      setMeta(value as any);
    });
    return () => subscription.unsubscribe();
  }, [watch, setMeta]);

  const onSubmit = (data: BasicInfoFormValues) => {
    setMeta(data as any);
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-3 border-b mb-4 bg-white rounded-t-xl">
            <CardTitle className="text-base font-semibold text-slate-800">Basic Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div>
              <Label className="text-sm font-medium">Course title <span className="text-red-500">*</span></Label>
              <Input {...register('title')} placeholder="e.g. The Complete React Bootcamp" className="mt-1.5" />
              {errors.title && <p className="text-destructive text-[11px] mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <Label className="text-sm font-medium">Subtitle</Label>
              <Input {...register('subtitle')} placeholder="What students will learn in one line" className="mt-1.5" />
              {errors.subtitle && <p className="text-destructive text-[11px] mt-1">{errors.subtitle.message}</p>}
            </div>
            <div>
              <Label className="text-sm font-medium block mb-1.5">Description <span className="text-red-500">*</span></Label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <RichTextEditor value={field.value} onChange={field.onChange} placeholder="Describe what students will achieve..." />
                )}
              />
              {errors.description && <p className="text-destructive text-[11px] mt-1">{errors.description.message}</p>}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <Label className="text-sm font-medium">Category <span className="text-red-500">*</span></Label>
                <Input {...register('category')} placeholder="e.g. AI, Full stack" className="mt-1.5" />
                {errors.category && <p className="text-destructive text-[11px] mt-1">{errors.category.message}</p>}
              </div>
              <div>
                <Label className="text-sm font-medium">Level <span className="text-red-500">*</span></Label>
                <Select value={watch('level')} onValueChange={(v) => setValue('level', v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select Level" /></SelectTrigger>
                  <SelectContent>
                    {dropdowns.levels?.map((item: any) => (
                      <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.level && <p className="text-destructive text-[11px] mt-1">{errors.level.message}</p>}
              </div>
              <div>
                <Label className="text-sm font-medium">Language <span className="text-red-500">*</span></Label>
                <Select value={watch('language')} onValueChange={(v) => setValue('language', v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select Language" /></SelectTrigger>
                  <SelectContent>
                    {dropdowns.languages?.map((item: any) => (
                      <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.language && <p className="text-destructive text-[11px] mt-1">{errors.language.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-3 border-b mb-4 bg-white rounded-t-xl">
            <CardTitle className="text-base font-semibold text-slate-800">Course Outcomes & Requirements</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div>
              <Label className="text-sm font-medium block mb-1.5">What you'll learn</Label>
              <Controller
                name="whatYoullLearn"
                control={control}
                render={({ field }) => (
                  <DynamicListField value={field.value} onChange={field.onChange} placeholder="e.g. Build production-grade React apps" maxItems={15} />
                )}
              />
              {errors.whatYoullLearn && <p className="text-destructive text-[11px] mt-1">{errors.whatYoullLearn.message}</p>}
            </div>
            
            <div>
              <Label className="text-sm font-medium block mb-1.5">Requirements</Label>
              <Controller
                name="requirements"
                control={control}
                render={({ field }) => (
                  <DynamicListField value={field.value} onChange={field.onChange} placeholder="e.g. Basic HTML, CSS, JavaScript" maxItems={15} />
                )}
              />
              {errors.requirements && <p className="text-destructive text-[11px] mt-1">{errors.requirements.message}</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-3 border-b mb-4 bg-white rounded-t-xl"><CardTitle className="text-base font-semibold text-slate-800 flex items-center gap-2"><Image className="h-4 w-4" />Cover image</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div 
                className="relative aspect-video rounded-md border-2 border-dashed flex flex-col items-center justify-center bg-slate-50 cursor-pointer hover:bg-slate-100 overflow-hidden transition-colors border-slate-200"
                onClick={() => document.getElementById('cover-image-upload')?.click()}
              >
                {watch('coverImage') && watch('coverImage').trim() !== '' ? (
                  <img 
                    src={watch('coverImage')} 
                    alt="Cover preview" 
                    className="absolute inset-0 w-full h-full object-cover" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).parentElement?.classList.add('broken-img');
                    }}
                    onLoad={(e) => {
                      (e.target as HTMLImageElement).style.display = 'block';
                    }}
                  />
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-xs text-slate-600 font-medium">Click to upload</p>
                    <p className="text-[10px] text-slate-400 mt-1">1280×720 recommended</p>
                  </>
                )}
                <input 
                  type="file" 
                  id="cover-image-upload" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const formData = new FormData();
                      formData.append('file', file);
                      try {
                        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Upload`, {
                          method: 'POST',
                          body: formData
                        });
                        const data = await res.json();
                        if (data.success) {
                          setValue('coverImage', data.url);
                        }
                      } catch (err) {
                        console.error('Upload failed', err);
                      }
                    }
                  }}
                />
              </div>
              
              <div>
                <Label className="text-xs font-medium text-slate-700">Image URL fallback</Label>
                <Input {...register('coverImage')} placeholder="https://..." className="mt-1.5 h-8 text-xs" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">High-quality covers convert 3× more browsers into students. Make sure it stands out!</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <CardHeader className="pb-3 border-b mb-4 bg-white rounded-t-xl">
            <CardTitle className="text-base font-semibold text-slate-800">Tutor Bio</CardTitle>
          </CardHeader>
          <CardContent>
             <Label className="text-sm font-medium mb-1.5 block">About the instructor</Label>
             <Controller
                name="tutorBio"
                control={control}
                render={({ field }) => (
                  <RichTextEditor value={field.value || ''} onChange={field.onChange} placeholder="Tell students about yourself..." />
                )}
              />
              {errors.tutorBio && <p className="text-destructive text-[11px] mt-1">{errors.tutorBio.message}</p>}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-3 flex justify-between gap-3 mt-4 p-4 border-t bg-slate-50/50 rounded-b-xl border border-slate-200 shadow-sm">
        <div />
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={onSaveDraft}>
            <Save className="mr-2 h-4 w-4" /> Save draft
          </Button>
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
            Next: Curriculum <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}
