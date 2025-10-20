import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Separator } from '@/components/ui/separator';

interface ImageMetadata {
  filename: string;
  folder: string;
  description: string;
}

export default function AdminPage() {
  const [batchNumber, setBatchNumber] = useState('1');
  const [lookupFilename, setLookupFilename] = useState('');
  const [descriptions, setDescriptions] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const { data: allImages = [] } = useQuery<ImageMetadata[]>({
    queryKey: ['/api/images'],
  });

  const { data: lookupImage, refetch: refetchLookup } = useQuery<ImageMetadata>({
    queryKey: ['/api/images', lookupFilename],
    enabled: false,
  });

  const updateDescriptionMutation = useMutation({
    mutationFn: async ({ filename, description }: { filename: string; description: string }) => {
      return apiRequest('PATCH', `/api/images/${filename}`, { description });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/images'] });
      toast({
        title: 'Success',
        description: 'Description updated successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update description',
        variant: 'destructive',
      });
    },
  });

  const getImagesForBatch = (batch: string) => {
    const batchNum = parseInt(batch);
    const startIndex = (batchNum - 1) * 5 + 1;
    const endIndex = batchNum * 5;

    const melanomaImages = allImages.filter(img => {
      if (img.folder !== 'melanoma') return false;
      const num = parseInt(img.filename.replace('red', '').replace('.jpg', ''));
      return num >= startIndex && num <= endIndex;
    });

    const nonMelanomaImages = allImages.filter(img => {
      if (img.folder !== 'non-melanoma') return false;
      const num = parseInt(img.filename.replace('blue', '').replace('.jpg', ''));
      return num >= startIndex && num <= endIndex;
    });

    return [...melanomaImages, ...nonMelanomaImages].sort((a, b) => 
      a.filename.localeCompare(b.filename)
    );
  };

  useEffect(() => {
    if (allImages.length > 0) {
      const initialDescriptions: Record<string, string> = {};
      allImages.forEach(img => {
        initialDescriptions[img.filename] = img.description;
      });
      setDescriptions(initialDescriptions);
    }
  }, [allImages]);

  useEffect(() => {
    if (lookupImage) {
      setDescriptions(prev => ({
        ...prev,
        [lookupImage.filename]: lookupImage.description,
      }));
    }
  }, [lookupImage]);

  const handleSave = async (filename: string) => {
    await updateDescriptionMutation.mutateAsync({
      filename,
      description: descriptions[filename] || '',
    });
  };

  const handleLookup = async () => {
    if (lookupFilename.trim()) {
      await refetchLookup();
    }
  };

  const batchImages = getImagesForBatch(batchNumber);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-foreground">
            Image Description Admin
          </h1>
          <p className="text-muted-foreground">
            Manage descriptions for melanoma and non-melanoma images
          </p>
        </div>

        {/* Batch Editor Section */}
        <Card className="p-6 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Batch Editor</h2>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Select Batch
              </label>
              <Select value={batchNumber} onValueChange={setBatchNumber}>
                <SelectTrigger 
                  className="w-full max-w-md h-12 border-2 border-primary"
                  data-testid="select-admin-batch"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4].map(num => (
                    <SelectItem key={num} value={String(num)}>
                      Batch {num} (Images {(num - 1) * 5 + 1}-{num * 5})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {batchImages.map((image) => (
                <Card key={image.filename} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={`/${image.folder}/${image.filename}`}
                      alt={image.filename}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {image.filename}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {image.folder}
                      </p>
                    </div>
                  </div>
                  
                  <Textarea
                    value={descriptions[image.filename] || ''}
                    onChange={(e) => setDescriptions(prev => ({
                      ...prev,
                      [image.filename]: e.target.value,
                    }))}
                    placeholder="Enter image description..."
                    className="resize-none"
                    rows={3}
                    data-testid={`textarea-${image.filename}`}
                  />
                  
                  <Button
                    onClick={() => handleSave(image.filename)}
                    disabled={updateDescriptionMutation.isPending}
                    className="w-full"
                    data-testid={`button-save-${image.filename}`}
                  >
                    {updateDescriptionMutation.isPending ? 'Saving...' : 'Save Description'}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </Card>

        <Separator />

        {/* Image Lookup Section */}
        <Card className="p-6 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Image Lookup</h2>
            <p className="text-sm text-muted-foreground">
              Search for a specific image by filename to view and edit its description
            </p>
            
            <div className="flex gap-3">
              <Input
                value={lookupFilename}
                onChange={(e) => setLookupFilename(e.target.value)}
                placeholder="Enter filename (e.g., red1.jpg or blue5.jpg)"
                className="flex-1"
                data-testid="input-lookup-filename"
              />
              <Button
                onClick={handleLookup}
                data-testid="button-lookup"
              >
                Lookup
              </Button>
            </div>

            {lookupImage && (
              <Card className="p-4 space-y-4">
                <div className="flex items-start gap-4">
                  <img
                    src={`/${lookupImage.folder}/${lookupImage.filename}`}
                    alt={lookupImage.filename}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <div className="flex-1 space-y-2">
                    <div>
                      <p className="text-lg font-medium text-foreground">
                        {lookupImage.filename}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Folder: {lookupImage.folder}
                      </p>
                    </div>
                  </div>
                </div>

                <Textarea
                  value={descriptions[lookupImage.filename] || ''}
                  onChange={(e) => setDescriptions(prev => ({
                    ...prev,
                    [lookupImage.filename]: e.target.value,
                  }))}
                  placeholder="Enter image description..."
                  className="resize-none"
                  rows={4}
                  data-testid={`textarea-lookup-${lookupImage.filename}`}
                />
                
                <Button
                  onClick={() => handleSave(lookupImage.filename)}
                  disabled={updateDescriptionMutation.isPending}
                  className="w-full"
                  data-testid={`button-save-lookup-${lookupImage.filename}`}
                >
                  {updateDescriptionMutation.isPending ? 'Saving...' : 'Save Description'}
                </Button>
              </Card>
            )}
          </div>
        </Card>

        {/* Navigation back to quiz */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => window.location.href = '/'}
            data-testid="button-back-to-quiz"
          >
            Back to Quiz
          </Button>
        </div>
      </div>
    </div>
  );
}
