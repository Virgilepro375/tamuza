
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { MessageCircle, Eye, Edit2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useWhatsAppRedirection } from '@/hooks/useWhatsAppRedirection';
import { useLanguage } from '@/hooks/useLanguage';

interface WhatsAppRedirectionOptionProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  restaurantName: string;
  restaurantWhatsApp: string;
  messagePreview: string;
  onMessageChange?: (message: string) => void;
  canEdit?: boolean;
}

export const WhatsAppRedirectionOption = ({
  enabled,
  onToggle,
  restaurantName,
  restaurantWhatsApp,
  messagePreview,
  onMessageChange,
  canEdit = true
}: WhatsAppRedirectionOptionProps) => {
  const [showPreview, setShowPreview] = useState(false);
  const [editableMessage, setEditableMessage] = useState(messagePreview);
  const { loading } = useWhatsAppRedirection();
  const { t } = useLanguage();

  const handleSaveMessage = () => {
    if (onMessageChange) {
      onMessageChange(editableMessage);
    }
    setShowPreview(false);
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            <Label htmlFor="whatsapp-toggle" className="text-sm font-medium">
              {t('whatsapp.redirectOption')}
            </Label>
          </div>
          <Switch
            id="whatsapp-toggle"
            checked={enabled}
            onCheckedChange={onToggle}
          />
        </div>
        
        {enabled && (
          <div className="space-y-3">
            <div className="text-sm text-muted-foreground">
              <p>✅ {t('whatsapp.benefits.direct')}</p>
              <p>✅ {t('whatsapp.benefits.fast')}</p>
              <p>✅ {t('whatsapp.benefits.track')}</p>
            </div>
            
            <div className="text-xs text-muted-foreground">
              {t('whatsapp.restaurant')}: {restaurantName}
              <br />
              {t('whatsapp.number')}: {restaurantWhatsApp}
            </div>
            
            <div className="flex space-x-2">
              <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    {t('whatsapp.preview')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>{t('whatsapp.messagePreview')}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    {canEdit ? (
                      <div className="space-y-2">
                        <Label>{t('whatsapp.message')}</Label>
                        <Textarea
                          value={editableMessage}
                          onChange={(e) => setEditableMessage(e.target.value)}
                          rows={8}
                          className="text-sm"
                        />
                      </div>
                    ) : (
                      <div className="bg-muted p-3 rounded-lg">
                        <pre className="text-sm whitespace-pre-wrap">
                          {messagePreview}
                        </pre>
                      </div>
                    )}
                    
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowPreview(false)}>
                        {t('common.cancel')}
                      </Button>
                      {canEdit && (
                        <Button onClick={handleSaveMessage}>
                          {t('common.save')}
                        </Button>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
