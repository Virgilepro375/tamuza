
import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  accept?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value = '',
  onChange,
  placeholder = 'URL de l\'image',
  accept = 'image/*'
}) => {
  const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url');
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>(value);

  const handleUrlChange = useCallback((url: string) => {
    setPreview(url);
    onChange(url);
  }, [onChange]);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image valide');
      return;
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Le fichier est trop volumineux. Taille maximale : 5MB');
      return;
    }

    setUploading(true);

    try {
      // Créer une URL temporaire pour la prévisualisation
      const fileUrl = URL.createObjectURL(file);
      setPreview(fileUrl);
      
      // Pour le moment, on utilise l'URL temporaire
      // Dans une implémentation complète, on uploadrait vers Supabase Storage
      onChange(fileUrl);
      
      console.log('File selected:', file.name, file.size, file.type);
      
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      alert('Erreur lors de l\'upload du fichier');
    } finally {
      setUploading(false);
    }
  }, [onChange]);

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
        >
          URL
        </Button>
        <Button
          type="button"
          variant={uploadMethod === 'file' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setUploadMethod('file')}
        >
          <Upload className="h-4 w-4 mr-2" />
          Fichier
        </Button>
      </div>

      {/* Saisie URL */}
      {uploadMethod === 'url' && (
        <div>
          <Input
            type="url"
            placeholder={placeholder}
            value={value}
            onChange={(e) => handleUrlChange(e.target.value)}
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
            <Card className="border-dashed border-2 cursor-pointer hover:border-gray-400 transition-colors">
              <CardContent className="flex flex-col items-center justify-center p-6">
                <Upload className="h-8 w-8 text-gray-400 mb-2" />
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
                    setPreview('');
                  }}
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                  onClick={handleRemove}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Image sélectionnée</p>
                <p className="text-xs text-gray-500 mt-1">
                  {uploadMethod === 'url' ? 'URL' : 'Fichier uploadé'}
                </p>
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
