
-- Fix RLS policies for categories table to allow restaurant owners to create categories
DROP POLICY IF EXISTS "Only admins can manage categories" ON categories;

-- Create new policies for categories
CREATE POLICY "Anyone can view categories" ON categories
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage all categories" ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

CREATE POLICY "Restaurant owners can manage categories" ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_type = 'restaurant'
    )
  );

-- Fix menu_items table policies
DROP POLICY IF EXISTS "Anyone can view available menu items" ON menu_items;
DROP POLICY IF EXISTS "Restaurant owners can manage their menu" ON menu_items;

-- Create comprehensive policies for menu_items
CREATE POLICY "Anyone can view available menu items" ON menu_items
  FOR SELECT USING (is_available = true);

CREATE POLICY "Restaurant owners can view all their menu items" ON menu_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE id = menu_items.restaurant_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Restaurant owners can manage their menu items" ON menu_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE id = menu_items.restaurant_id AND owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM restaurants 
      WHERE id = menu_items.restaurant_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all menu items" ON menu_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );
