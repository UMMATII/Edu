-- Fix the user_roles policies to allow bootstrapping the first admin

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Admins can manage user roles" ON public.user_roles;

-- Allow users to insert their own role if they're authenticated
-- This allows the first admin to be created
CREATE POLICY "Users can insert own roles during setup"
ON public.user_roles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow admins to manage all roles
CREATE POLICY "Admins can manage all roles"
ON public.user_roles
FOR ALL
USING (has_role(auth.uid(), 'admin'));