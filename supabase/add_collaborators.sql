-- =============================================
-- MIGRATION: Add Collaborators Feature
-- Run this in your Supabase SQL Editor
-- =============================================

-- Collaborators table
CREATE TABLE IF NOT EXISTS public.collaborators (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE NOT NULL,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  collaborator_email TEXT NOT NULL,
  collaborator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('viewer', 'editor')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  UNIQUE(assignment_id, collaborator_email)
);

-- Enable RLS
ALTER TABLE public.collaborators ENABLE ROW LEVEL SECURITY;

-- Collaborator policies
CREATE POLICY "Owners can view collaborators"
  ON public.collaborators FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Collaborators can view own invitations"
  ON public.collaborators FOR SELECT
  USING (auth.uid() = collaborator_id);

CREATE POLICY "Users can see invitations for their email"
  ON public.collaborators FOR SELECT
  USING (
    collaborator_email IN (
      SELECT email FROM public.profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Owners can create collaborators"
  ON public.collaborators FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update collaborators"
  ON public.collaborators FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Collaborators can update own invitation"
  ON public.collaborators FOR UPDATE
  USING (auth.uid() = collaborator_id);

CREATE POLICY "Users can accept invitations by email"
  ON public.collaborators FOR UPDATE
  USING (
    collaborator_email IN (
      SELECT email FROM public.profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Owners can delete collaborators"
  ON public.collaborators FOR DELETE
  USING (auth.uid() = owner_id);

CREATE POLICY "Collaborators can remove themselves"
  ON public.collaborators FOR DELETE
  USING (auth.uid() = collaborator_id);

-- Trigger for updated_at
CREATE TRIGGER set_collaborators_updated_at
  BEFORE UPDATE ON public.collaborators
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Allow collaborators to view shared assignments
CREATE POLICY "Collaborators can view shared assignments"
  ON public.assignments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.collaborators
      WHERE collaborators.assignment_id = assignments.id
      AND collaborators.collaborator_id = auth.uid()
      AND collaborators.status = 'accepted'
    )
  );

-- Allow editor collaborators to update shared assignments
CREATE POLICY "Editor collaborators can update shared assignments"
  ON public.assignments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.collaborators
      WHERE collaborators.assignment_id = assignments.id
      AND collaborators.collaborator_id = auth.uid()
      AND collaborators.status = 'accepted'
      AND collaborators.role = 'editor'
    )
  );

-- Allow collaborators to view subtasks of shared assignments
CREATE POLICY "Collaborators can view subtasks of shared assignments"
  ON public.subtasks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.collaborators
      WHERE collaborators.assignment_id = subtasks.assignment_id
      AND collaborators.collaborator_id = auth.uid()
      AND collaborators.status = 'accepted'
    )
  );

-- Allow editor collaborators to manage subtasks
CREATE POLICY "Editor collaborators can create subtasks"
  ON public.subtasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.collaborators
      WHERE collaborators.assignment_id = subtasks.assignment_id
      AND collaborators.collaborator_id = auth.uid()
      AND collaborators.status = 'accepted'
      AND collaborators.role = 'editor'
    )
  );

CREATE POLICY "Editor collaborators can update subtasks"
  ON public.subtasks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.collaborators
      WHERE collaborators.assignment_id = subtasks.assignment_id
      AND collaborators.collaborator_id = auth.uid()
      AND collaborators.status = 'accepted'
      AND collaborators.role = 'editor'
    )
  );

CREATE POLICY "Editor collaborators can delete subtasks"
  ON public.subtasks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.collaborators
      WHERE collaborators.assignment_id = subtasks.assignment_id
      AND collaborators.collaborator_id = auth.uid()
      AND collaborators.status = 'accepted'
      AND collaborators.role = 'editor'
    )
  );

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_collaborators_assignment_id ON public.collaborators(assignment_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_collaborator_id ON public.collaborators(collaborator_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_collaborator_email ON public.collaborators(collaborator_email);
CREATE INDEX IF NOT EXISTS idx_collaborators_status ON public.collaborators(status);
