-- Fix security issues from previous migration

-- 1. Fix function search_path issue
CREATE OR REPLACE FUNCTION update_deliverer_earnings_balance()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Update balance based on earning type
    IF NEW.type IN ('delivery_fee', 'tip', 'bonus') THEN
      UPDATE deliverers 
      SET earnings_balance = earnings_balance + NEW.amount,
          total_earnings = total_earnings + NEW.amount,
          updated_at = now()
      WHERE id = NEW.deliverer_id;
    ELSIF NEW.type IN ('penalty', 'payout') THEN
      UPDATE deliverers 
      SET earnings_balance = earnings_balance - NEW.amount,
          updated_at = now()
      WHERE id = NEW.deliverer_id;
      
      -- Update last payout date for payout type
      IF NEW.type = 'payout' THEN
        UPDATE deliverers 
        SET last_earnings_payout = now()
        WHERE id = NEW.deliverer_id;
      END IF;
    END IF;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$;