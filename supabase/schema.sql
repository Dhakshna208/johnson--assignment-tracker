-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Assignments table
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'not-started' CHECK (status IN ('not-started', 'in-progress', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Enable RLS on assignments
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- Assignments policies
CREATE POLICY "Users can view own assignments"
  ON public.assignments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own assignments"
  ON public.assignments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assignments"
  ON public.assignments FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own assignments"
  ON public.assignments FOR DELETE
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on assignments
CREATE TRIGGER set_assignments_updated_at
  BEFORE UPDATE ON public.assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Subtasks table
CREATE TABLE IF NOT EXISTS public.subtasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Enable RLS on subtasks
ALTER TABLE public.subtasks ENABLE ROW LEVEL SECURITY;

-- Subtasks policies (users can access subtasks through their assignments)
CREATE POLICY "Users can view subtasks of own assignments"
  ON public.subtasks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.assignments
      WHERE assignments.id = subtasks.assignment_id
      AND assignments.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create subtasks for own assignments"
  ON public.subtasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.assignments
      WHERE assignments.id = subtasks.assignment_id
      AND assignments.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update subtasks of own assignments"
  ON public.subtasks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.assignments
      WHERE assignments.id = subtasks.assignment_id
      AND assignments.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete subtasks of own assignments"
  ON public.subtasks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.assignments
      WHERE assignments.id = subtasks.assignment_id
      AND assignments.user_id = auth.uid()
    )
  );

-- Trigger to update updated_at on subtasks
CREATE TRIGGER set_subtasks_updated_at
  BEFORE UPDATE ON public.subtasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- =============================================
-- Collaborators table for inviting others
-- =============================================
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

-- Enable RLS on collaborators
ALTER TABLE public.collaborators ENABLE ROW LEVEL SECURITY;

-- Owner can view all collaborators for their assignments
CREATE POLICY "Owners can view collaborators"
  ON public.collaborators FOR SELECT
  USING (auth.uid() = owner_id);

-- Collaborators can view their own invitations
CREATE POLICY "Collaborators can view own invitations"
  ON public.collaborators FOR SELECT
  USING (auth.uid() = collaborator_id);

-- Also let collaborators find pending invites by checking their email in profiles
CREATE POLICY "Users can see invitations for their email"
  ON public.collaborators FOR SELECT
  USING (
    collaborator_email IN (
      SELECT email FROM public.profiles WHERE id = auth.uid()
    )
  );

-- Owners can invite collaborators
CREATE POLICY "Owners can create collaborators"
  ON public.collaborators FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- Owners can update collaborators (e.g., change role)
CREATE POLICY "Owners can update collaborators"
  ON public.collaborators FOR UPDATE
  USING (auth.uid() = owner_id);

-- Collaborators can update their own invitation (accept/decline)
CREATE POLICY "Collaborators can update own invitation"
  ON public.collaborators FOR UPDATE
  USING (auth.uid() = collaborator_id);

-- Allow users to update invitations matching their email (to set collaborator_id)
CREATE POLICY "Users can accept invitations by email"
  ON public.collaborators FOR UPDATE
  USING (
    collaborator_email IN (
      SELECT email FROM public.profiles WHERE id = auth.uid()
    )
  );

-- Owners can remove collaborators
CREATE POLICY "Owners can delete collaborators"
  ON public.collaborators FOR DELETE
  USING (auth.uid() = owner_id);

-- Collaborators can remove themselves
CREATE POLICY "Collaborators can remove themselves"
  ON public.collaborators FOR DELETE
  USING (auth.uid() = collaborator_id);

-- Trigger to update updated_at on collaborators
CREATE TRIGGER set_collaborators_updated_at
  BEFORE UPDATE ON public.collaborators
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- =============================================
-- Updated assignment policies for collaborators
-- =============================================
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

-- Updated subtask policies for collaborators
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

-- =============================================
-- Indexes for better performance
-- =============================================
CREATE INDEX IF NOT EXISTS idx_assignments_user_id ON public.assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_assignments_deadline ON public.assignments(deadline);
CREATE INDEX IF NOT EXISTS idx_assignments_status ON public.assignments(status);
CREATE INDEX IF NOT EXISTS idx_assignments_priority ON public.assignments(priority);
CREATE INDEX IF NOT EXISTS idx_subtasks_assignment_id ON public.subtasks(assignment_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_assignment_id ON public.collaborators(assignment_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_collaborator_id ON public.collaborators(collaborator_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_collaborator_email ON public.collaborators(collaborator_email);
CREATE INDEX IF NOT EXISTS idx_collaborators_status ON public.collaborators(status);
