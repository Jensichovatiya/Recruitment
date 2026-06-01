import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Image, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { BasicInfoSchema, BasicInfoFormValues } from '../schemas/courseSchemas';
import { useCourseStore } from '../store/courseStore';
import { Button } from '@/components/ui/button';
import { ChevronRight, Save } from 'lucide-react';

interface Props {
  dropdowns: any;
  onNext: () => void;
  onSaveDraft: () => void;
}

export function BasicInfoTab({ dropdowns, onNext, onSaveDraft }: Props) {
  const meta = useCourseStore((state) => state.meta);
  const setMeta = useCourseStore((state) => state.setMeta);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<BasicInfoFormValues>({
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
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="pb-2"><CardTitle className="text-sm">Course details</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          <div>
            <Label className="text-xs">Course title</Label>
            <Input {...register('title')} placeholder="e.g. The Complete React Bootcamp" className="mt-1 h-9 text-xs" />
            {errors.title && <p className="text-destructive text-[10px] mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <Label className="text-xs">Subtitle</Label>
            <Input {...register('subtitle')} placeholder="What students will learn in one line" className="mt-1 h-9 text-xs" />
            {errors.subtitle && <p className="text-destructive text-[10px] mt-1">{errors.subtitle.message}</p>}
          </div>
          <div>
            <Label className="text-xs">Description</Label>
            <Textarea {...register('description')} rows={4} placeholder="Describe what students will achieve…" className="mt-1 text-xs" />
            {errors.description && <p className="text-destructive text-[10px] mt-1">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Category</Label>
              <Input {...register('category')} placeholder="e.g. AI, Full stack" className="mt-1 h-9 text-xs" />
              {errors.category && <p className="text-destructive text-[10px] mt-1">{errors.category.message}</p>}
            </div>
            <div>
              <Label className="text-xs">Level</Label>
              <Select value={watch('level')} onValueChange={(v) => setValue('level', v)}>
                <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dropdowns.levels?.map((item: any) => (
                    <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.level && <p className="text-destructive text-[10px] mt-1">{errors.level.message}</p>}
            </div>
            <div>
              <Label className="text-xs">Language</Label>
              <Select value={watch('language')} onValueChange={(v) => setValue('language', v)}>
                <SelectTrigger className="mt-1 h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dropdowns.languages?.map((item: any) => (
                    <SelectItem key={item.value} value={item.value}>{item.text}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.language && <p className="text-destructive text-[10px] mt-1">{errors.language.message}</p>}
            </div>
          </div>

        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Image className="h-4 w-4" />Cover image</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div 
              className="relative aspect-video rounded-md border-2 border-dashed flex flex-col items-center justify-center bg-muted/30 cursor-pointer hover:bg-muted/50 overflow-hidden"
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
                  <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-xs text-muted-foreground">Click to upload (Preview only)</p>
                  <p className="text-[10px] text-muted-foreground">1280×720 recommended</p>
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
                      const res = await fetch('http://localhost:5238/api/Upload', {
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
              <Label className="text-[10px] text-muted-foreground">Or provide an image URL to save to database (since uploads aren't wired up yet)</Label>
              <Input {...register('coverImage')} placeholder="https://images.unsplash.com/..." className="h-8 text-xs mt-1" />
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-3">High-quality covers convert 3× more browsers into students.</p>
        </CardContent>
      </Card>

      <div className="lg:col-span-3 flex justify-end gap-3 mt-4 border-t pt-4">
        <Button type="button" variant="outline" onClick={onSaveDraft}>
          <Save className="mr-2 h-4 w-4" /> Save draft
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          Next: Curriculum <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
