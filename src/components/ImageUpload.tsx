
import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ImageUploadProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  accept?: string;
  bucketName?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value = '',
  onChange,
  placeholder = 'URL de l\'image',
  accept = 'image/*',
  bucketName = 'restaurant-images'
}) => {
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>(value);

  const handleUrlChange = useCallback((url: string) => {
    setPreview(url);
    onChange(url);
  }, [onChange]);

  const uploadFileToSupabase = useCallback(async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      console.log('Uploading file to Supabase Storage:', {
        bucket: bucketName,
        path: filePath,
        size: file.size,
        type: file.type
      });

      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Storage upload error:', error);
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      console.log('File uploaded successfully:', {
        path: data.path,
        publicUrl: publicUrl
      });

      return publicUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      return null;
    }
  }, [bucketName]);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validation du fichier
    if (!file.type.startsWith('image/')) {
      toast.error('Veuillez sélectionner un fichier image valide');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Le fichier est trop volumineux. Taille maximale : 5MB');
      return;
    }

    setUploading(true);

    try {
      const publicUrl = await uploadFileToSupabase(file);
      
      if (publicUrl) {
        setPreview(publicUrl);
        onChange(publicUrl);
        toast.success('Image uploadée avec succès');
      } else {
        throw new Error('Échec de l\'upload');
      }
      
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      toast.error('Erreur lors de l\'upload du fichier');
    } finally {
      setUploading(false);
    }
  }, [uploadFileToSupabase, onChange]);

  const handleRemove = useCallback(() => {
    setPreview('');
    onChange('');
  }, [onChange]);

  return (
    <div className="space-y-4">
      {/* Sélecteur de méthode */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant={uploadMethod === 'url' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setUploadMethod('url')}
          disabled={uploading}
        >
          URL
        </Button>
        <Button
          type="button"
          variant={uploadMethod === 'file' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setUploadMethod('file')}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Upload className="h-4 w-4 mr-2" />
          )}
          Fichier
        </Button>
      </div>

      {/* Saisie URL */}
      {uploadMethod === 'url' && (
        <div>
          <Input
            type="url"
            placeholder={placeholder}
            value={uploadMethod === 'url' ? value : ''}
            onChange={(e) => handleUrlChange(e.target.value)}
            disabled={uploading}
          />
        </div>
      )}

      {/* Upload fichier */}
      {uploadMethod === 'file' && (
        <div>
          <input
            type="file"
            accept={accept}
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
            id="file-upload"
          />
          <Label htmlFor="file-upload">
            <Card className={`border-dashed border-2 cursor-pointer hover:border-gray-400 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <CardContent className="flex flex-col items-center justify-center p-6">
                {uploading ? (
                  <Loader2 className="h-8 w-8 text-gray-400 mb-2 animate-spin" />
                ) : (
                  <Upload className="h-8 w-8 text-gray-400 mb-2" />
                )}
                <p className="text-sm text-gray-600">
                  {uploading ? 'Upload en cours...' : 'Cliquez pour sélectionner une image'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  PNG, JPG, GIF jusqu'à 5MB
                </p>
              </CardContent>
            </Card>
          </Label>
        </div>
      )}

      {/* Prévisualisation */}
      {preview && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <div className="relative">
                <img
                  src={preview}
                  alt="Prévisualisation"
                  className="w-20 h-20 object-cover rounded-lg"
                  onError={() => {
                    console.log('Erreur de chargement de l\'image');
                    toast.error('Erreur de chargement de l\'image');
                    setPreview('');
                    onChange('');
                  }}
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                  onClick={handleRemove}
                  disabled={uploading}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Image sélectionnée</p>
                <p className="text-xs text-gray-500 mt-1">
                  {uploadMethod === 'url' ? 'URL externe' : 'Fichier uploadé'}
                </p>
                {preview.startsWith('https://') && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Image hébergée correctement
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Placeholder si pas d'image */}
      {!preview && (
        <Card className="border-dashed">
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <ImageIcon className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Aucune image sélectionnée</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
