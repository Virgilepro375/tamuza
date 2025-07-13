
-- Créer des politiques pour permettre aux administrateurs d'uploader des images de restaurant
CREATE POLICY "Admins can upload restaurant images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'restaurant-images' 
  AND is_admin()
);

CREATE POLICY "Admins can view restaurant images" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'restaurant-images' 
  AND is_admin()
);

CREATE POLICY "Admins can update restaurant images" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'restaurant-images' 
  AND is_admin()
);

CREATE POLICY "Admins can delete restaurant images" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'restaurant-images' 
  AND is_admin()
);

-- Permettre aussi aux propriétaires de restaurants d'uploader leurs images
CREATE POLICY "Restaurant owners can upload their restaurant images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'restaurant-images' 
  AND EXISTS (
    SELECT 1 FROM restaurants 
    WHERE restaurants.owner_id = auth.uid()
  )
);

CREATE POLICY "Restaurant owners can view their restaurant images" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'restaurant-images' 
  AND (
    is_admin() 
    OR EXISTS (
      SELECT 1 FROM restaurants 
      WHERE restaurants.owner_id = auth.uid()
    )
  )
);
