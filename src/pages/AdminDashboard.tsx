import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Shield, 
  Users, 
  Trophy, 
  Video, 
  Upload,
  Plus,
  Save,
  Eye,
  Play,
  AlertTriangle,
  Trash2,
  Lock,
  Newspaper,
  Gamepad2,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import StudentResultsTable from '@/components/StudentResultsTable';

const ADMIN_EMAIL = 'noor666muhammad@gmail.com';

const AdminDashboard = () => {
  const { toast } = useToast();
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [credentialLogin, setCredentialLogin] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [credentialLoading, setCredentialLoading] = useState(false);
  const [stats, setStats] = useState({
    activeUsers: 0,
    activeQuizzes: 0,
    videosUploaded: 0,
    engagementRate: 0
  });
  
  // Quiz creation state
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    duration: 30,
    accessCode: '',
    questions: [{ question: '', options: ['', '', '', ''], correct_answer: 0 }]
  });

  // Video upload state
  const [videoData, setVideoData] = useState({
    title: '',
    description: '',
    category: 'Beginner',
    file: null as File | null,
    youtubeUrl: '',
    uploadType: 'file' as 'file' | 'youtube'
  });

  // Game state
  const [gameData, setGameData] = useState({
    name: '',
    description: '',
    startLink: ''
  });

  const [games, setGames] = useState<any[]>([]);

  // YouTube video state
  const [youtubeUrl, setYoutubeUrl] = useState('');

  // Lists for management
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [internships, setInternships] = useState<any[]>([]);
  const [quizSubmissions, setQuizSubmissions] = useState<any[]>([]);

  // Internship state
  const [internshipData, setInternshipData] = useState({
    companyName: '',
    role: '',
    registerLink: '',
    editId: null as string | null
  });

  // Handle credential-based login
  const handleCredentialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('verify-admin', {
        body: { username: credentials.username, password: credentials.password }
      });

      if (error) throw error;

      if (data.success) {
        setCredentialLogin(true);
        setIsAdmin(true);
        toast({
          title: "Login successful",
          description: "Welcome to the admin dashboard.",
        });
      } else {
        toast({
          title: "Invalid credentials",
          description: "Please check your username and password.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "An error occurred during login.",
        variant: "destructive",
      });
    } finally {
      setCredentialLoading(false);
    }
  };

  // Check if current user is admin
  useEffect(() => {
    const checkAdminAccess = async () => {
      if (authLoading) return;
      
      // If already logged in via credentials, skip check
      if (credentialLogin) {
        setCheckingAdmin(false);
        return;
      }
      
      if (!user) {
        setCheckingAdmin(false);
        setIsAdmin(false);
        return;
      }

      // Check if user email matches admin email
      if (user.email === ADMIN_EMAIL) {
        // Also verify admin role in database
        const { data } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle();
        
        setIsAdmin(data !== null);
      } else {
        setIsAdmin(false);
      }
      setCheckingAdmin(false);
    };

    checkAdminAccess();
  }, [user, authLoading, credentialLogin]);

  // Fetch data when admin is verified
  useEffect(() => {
    if (isAdmin) {
      fetchStats();
      fetchQuizzes();
      fetchVideos();
      fetchInternships();
      fetchGames();
      fetchQuizSubmissions();
    }
  }, [isAdmin]);

  const fetchStats = async () => {
    try {
      // Fetch quiz count
      const { data: quizzes } = await supabase
        .from('quizzes')
        .select('id');

      // Fetch video count
      const { data: videos } = await supabase
        .from('videos')
        .select('id');

      // Fetch user activity count (simulate active users)
      const { data: activities } = await supabase
        .from('user_activities')
        .select('user_id')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      const uniqueUsers = new Set(activities?.map(a => a.user_id)).size;

      setStats({
        activeUsers: uniqueUsers,
        activeQuizzes: quizzes?.length || 0,
        videosUploaded: videos?.length || 0,
        engagementRate: Math.round((uniqueUsers / Math.max(1, quizzes?.length || 1)) * 100)
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleLogout = async () => {
    if (credentialLogin) {
      setCredentialLogin(false);
      setIsAdmin(false);
      setCredentials({ username: '', password: '' });
    } else {
      await signOut();
    }
    navigate('/');
  };

  const addQuestion = () => {
    setQuizData(prev => ({
      ...prev,
      questions: [...prev.questions, { question: '', options: ['', '', '', ''], correct_answer: 0 }]
    }));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    setQuizData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      )
    }));
  };

  const updateQuestionOption = (questionIndex: number, optionIndex: number, value: string) => {
    setQuizData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => 
        i === questionIndex 
          ? { ...q, options: q.options.map((opt, j) => j === optionIndex ? value : opt) }
          : q
      )
    }));
  };

  const createQuiz = async () => {
    if (!user && !credentialLogin) {
      toast({
        title: "Authentication required",
        description: "You must be logged in to create quizzes.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('quizzes')
        .insert({
          title: quizData.title,
          description: quizData.description,
          questions: quizData.questions,
          access_code: quizData.accessCode || null,
          created_by: user?.id || null
        });

      if (error) throw error;

      toast({
        title: "Quiz created successfully!",
        description: "The quiz has been scheduled and is ready for students.",
      });

      // Reset form
      setQuizData({
        title: '',
        description: '',
        duration: 30,
        accessCode: '',
        questions: [{ question: '', options: ['', '', '', ''], correct_answer: 0 }]
      });

      // Refresh data
      fetchStats();
      fetchQuizzes();
    } catch (error: any) {
      toast({
        title: "Error creating quiz",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setQuizzes(data || []);
    } catch (error: any) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setVideos(data || []);
    } catch (error: any) {
      console.error('Error fetching videos:', error);
    }
  };

  const deleteQuiz = async (quizId: string, quizTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${quizTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('quizzes')
        .delete()
        .eq('id', quizId);

      if (error) throw error;

      toast({
        title: "Quiz deleted",
        description: `"${quizTitle}" has been removed.`,
      });

      fetchQuizzes();
      fetchStats();
    } catch (error: any) {
      toast({
        title: "Error deleting quiz",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const deleteVideo = async (videoId: string, videoTitle: string, filePath: string | null) => {
    if (!confirm(`Are you sure you want to delete "${videoTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      // Delete file from storage if it exists
      if (filePath) {
        const { error: storageError } = await supabase.storage
          .from('videos')
          .remove([filePath]);
        
        if (storageError) console.error('Error deleting file from storage:', storageError);
      }

      // Delete video record from database
      const { error } = await supabase
        .from('videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;

      toast({
        title: "Video deleted",
        description: `"${videoTitle}" has been removed.`,
      });

      fetchVideos();
      fetchStats();
    } catch (error: any) {
      toast({
        title: "Error deleting video",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const uploadVideo = async () => {
    if (videoData.uploadType === 'file' && !videoData.file) {
      toast({
        title: "No file selected",
        description: "Please select a video file to upload.",
        variant: "destructive",
      });
      return;
    }

    if (videoData.uploadType === 'youtube' && !videoData.youtubeUrl) {
      toast({
        title: "No YouTube URL provided",
        description: "Please enter a YouTube video URL.",
        variant: "destructive",
      });
      return;
    }

    if (!isAdmin) {
      toast({
        title: "Authentication required",
        description: "You must be logged in as admin to upload videos.",
        variant: "destructive",
      });
      return;
    }

    try {
      let filePath = null;
      let fileSize = null;
      let videoUrl = null;

      if (videoData.uploadType === 'file' && videoData.file) {
        // Upload file to Supabase Storage
        const fileExt = videoData.file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        filePath = `videos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('videos')
          .upload(filePath, videoData.file);

        if (uploadError) throw uploadError;
        fileSize = videoData.file.size;
      } else if (videoData.uploadType === 'youtube') {
        // Store YouTube URL
        videoUrl = videoData.youtubeUrl;
      }

      // Save video metadata to database
      const { error: dbError } = await supabase
        .from('videos')
        .insert({
          title: videoData.title,
          description: videoData.description,
          category: videoData.category,
          file_path: filePath,
          file_size: fileSize,
          url: videoUrl,
          created_by: user?.id || '00000000-0000-0000-0000-000000000000'
        });

      if (dbError) throw dbError;

      toast({
        title: "Video added successfully!",
        description: "The video is now available for students.",
      });

      // Reset form
      setVideoData({
        title: '',
        description: '',
        category: 'Beginner',
        file: null,
        youtubeUrl: '',
        uploadType: 'file'
      });

      // Refresh data
      fetchStats();
      fetchVideos();
    } catch (error: any) {
      toast({
        title: "Error adding video",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const fetchInternships = async () => {
    try {
      const { data, error } = await supabase
        .from('internships')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setInternships(data || []);
    } catch (error: any) {
      console.error('Error fetching internships:', error);
    }
  };

  const saveInternship = async () => {
    if (!internshipData.companyName || !internshipData.role || !internshipData.registerLink) {
      toast({
        title: "Missing fields",
        description: "Please fill all internship fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (internshipData.editId) {
        // Update existing internship
        const { error } = await supabase
          .from('internships')
          .update({
            company_name: internshipData.companyName,
            role: internshipData.role,
            register_link: internshipData.registerLink,
          })
          .eq('id', internshipData.editId);

        if (error) throw error;

        toast({
          title: "Internship updated!",
          description: "The internship has been updated successfully.",
        });
      } else {
        // Create new internship
        const { error } = await supabase
          .from('internships')
          .insert({
            company_name: internshipData.companyName,
            role: internshipData.role,
            register_link: internshipData.registerLink,
            created_by: user?.id
          });

        if (error) throw error;

        toast({
          title: "Internship created!",
          description: "The internship has been added successfully.",
        });
      }

      // Reset form
      setInternshipData({
        companyName: '',
        role: '',
        registerLink: '',
        editId: null
      });

      fetchInternships();
    } catch (error: any) {
      toast({
        title: "Error saving internship",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const editInternship = (internship: any) => {
    setInternshipData({
      companyName: internship.company_name,
      role: internship.role,
      registerLink: internship.register_link,
      editId: internship.id
    });
  };

  const deleteInternship = async (id: string, companyName: string) => {
    if (!confirm(`Are you sure you want to delete "${companyName}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('internships')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Internship deleted",
        description: `"${companyName}" has been removed.`,
      });

      fetchInternships();
    } catch (error: any) {
      toast({
        title: "Error deleting internship",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const fetchGames = async () => {
    try {
      const { data, error } = await supabase
        .from('games')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setGames(data || []);
    } catch (error: any) {
      console.error('Error fetching games:', error);
    }
  };

  const saveGame = async () => {
    if (!gameData.name || !gameData.startLink) {
      toast({
        title: "Missing fields",
        description: "Please provide game name and start link.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('games')
        .insert({
          name: gameData.name,
          description: gameData.description,
          start_link: gameData.startLink,
          created_by: user?.id
        });

      if (error) throw error;

      toast({
        title: "Game added!",
        description: "The game has been added successfully.",
      });

      setGameData({
        name: '',
        description: '',
        startLink: ''
      });

      fetchGames();
    } catch (error: any) {
      toast({
        title: "Error adding game",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const deleteGame = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('games')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Game deleted",
        description: `"${name}" has been removed.`,
      });

      fetchGames();
    } catch (error: any) {
      toast({
        title: "Error deleting game",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const fetchQuizSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('quiz_submissions')
        .select(`
          *,
          quizzes (
            title,
            questions
          )
        `)
        .order('submitted_at', { ascending: false });
      
      if (error) throw error;
      setQuizSubmissions(data || []);
    } catch (error: any) {
      console.error('Error fetching quiz submissions:', error);
    }
  };


  // Loading state
  if (authLoading || checkingAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Checking admin access...</p>
        </div>
      </div>
    );
  }

  // Not logged in - show credential login form
  if (!user && !credentialLogin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Card className="w-full max-w-md card-elevated">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl">
              <Shield className="h-6 w-6 text-primary" />
              Admin Login
            </CardTitle>
            <CardDescription>
              Sign in with admin credentials to access the dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleCredentialLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={credentials.username}
                  onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="w-full btn-hero" disabled={credentialLoading}>
                {credentialLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    Sign In
                  </>
                )}
              </Button>
            </form>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or</span>
              </div>
            </div>
            <Button onClick={() => navigate('/auth')} variant="outline" className="w-full">
              Sign in with Email
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Not admin - access denied (for Supabase auth users without admin role)
  if (user && !isAdmin && !credentialLogin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Card className="w-full max-w-md card-elevated">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl text-destructive">
              <Lock className="h-6 w-6" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You do not have admin privileges to access this dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-center text-muted-foreground">
              Signed in as: {user.email}
            </p>
            <div className="flex gap-2">
              <Button onClick={() => navigate('/')} variant="outline" className="flex-1">
                Go Home
              </Button>
              <Button onClick={handleLogout} variant="destructive" className="flex-1">
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background to-muted p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage quizzes, videos, and educational content</p>
          </div>
          <Button 
            variant="outline" 
            onClick={handleLogout}
            className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            Logout
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-5 gap-4">
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.activeUsers}</p>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-secondary" />
                <div>
                  <p className="text-2xl font-bold">{stats.activeQuizzes}</p>
                  <p className="text-sm text-muted-foreground">Active Quizzes</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-success" />
                <div>
                  <p className="text-2xl font-bold">{stats.videosUploaded}</p>
                  <p className="text-sm text-muted-foreground">Videos Uploaded</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-accent" />
                <div>
                  <p className="text-2xl font-bold">{stats.engagementRate}%</p>
                  <p className="text-sm text-muted-foreground">Engagement Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="card-feature cursor-pointer hover:shadow-lg transition-all border-red-200 hover:border-red-400"
            onClick={() => navigate('/admin/fraud-detection')}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-2xl font-bold text-red-500">View</p>
                  <p className="text-sm text-muted-foreground">Fraud Detection</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Quiz Creation */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-secondary" />
                Create Quiz
              </CardTitle>
              <CardDescription>
                Create and schedule interactive quizzes for students
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Quiz Title</Label>
                  <Input
                    placeholder="Enter quiz title"
                    value={quizData.title}
                    onChange={(e) => setQuizData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    value={quizData.duration}
                    onChange={(e) => setQuizData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Quiz description"
                  value={quizData.description}
                  onChange={(e) => setQuizData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Access Code (Optional)</Label>
                <Input
                  placeholder="Leave empty for no access code"
                  value={quizData.accessCode}
                  onChange={(e) => setQuizData(prev => ({ ...prev, accessCode: e.target.value.toUpperCase() }))}
                  className="uppercase"
                />
                <p className="text-xs text-muted-foreground">Students will need this code to access the quiz</p>
              </div>

              {/* Questions */}
              <div className="space-y-4">
                <Label className="text-base font-semibold">Questions</Label>
                {quizData.questions.map((question, questionIndex) => (
                  <Card key={questionIndex} className="p-4">
                    <div className="space-y-3">
                      <Input
                        placeholder={`Question ${questionIndex + 1}`}
                        value={question.question}
                        onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
                      />
                      
                      <div className="grid grid-cols-2 gap-2">
                        {question.options.map((option, optionIndex) => (
                          <div key={optionIndex} className="flex items-center gap-2">
                            <Input
                              placeholder={`Option ${optionIndex + 1}`}
                              value={option}
                              onChange={(e) => updateQuestionOption(questionIndex, optionIndex, e.target.value)}
                            />
                            <input
                              type="radio"
                              name={`correct-${questionIndex}`}
                              checked={question.correct_answer === optionIndex}
                              onChange={() => updateQuestion(questionIndex, 'correct_answer', optionIndex)}
                              className="w-4 h-4 text-primary cursor-pointer"
                              title="Mark as correct answer"
                            />
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Select the radio button next to the correct answer</p>
                    </div>
                  </Card>
                ))}
                
                <Button onClick={addQuestion} variant="outline" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Question
                </Button>
              </div>

              <Button onClick={createQuiz} className="w-full btn-hero">
                <Save className="mr-2 h-4 w-4" />
                Create Quiz
              </Button>
            </CardContent>
          </Card>

          {/* Video Upload */}
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-success" />
                Add Video
              </CardTitle>
              <CardDescription>
                Upload video files or add YouTube links
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Video Title</Label>
                <Input
                  placeholder="Enter video title"
                  value={videoData.title}
                  onChange={(e) => setVideoData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Category</Label>
                <Select 
                  value={videoData.category} 
                  onValueChange={(value) => setVideoData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select difficulty level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Video description"
                  value={videoData.description}
                  onChange={(e) => setVideoData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Upload Type</Label>
                <Select 
                  value={videoData.uploadType} 
                  onValueChange={(value: 'file' | 'youtube') => setVideoData(prev => ({ 
                    ...prev, 
                    uploadType: value,
                    file: null,
                    youtubeUrl: ''
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="file">File Upload</SelectItem>
                    <SelectItem value="youtube">YouTube URL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {videoData.uploadType === 'file' ? (
                <>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Video File
                    </Label>
                    <Input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoData(prev => ({ 
                        ...prev, 
                        file: e.target.files ? e.target.files[0] : null 
                      }))}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
                    />
                  </div>

                  {videoData.file && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2">
                        <Play className="h-4 w-4 text-success" />
                        <span className="text-sm">{videoData.file.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({(videoData.file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <Label>YouTube URL</Label>
                  <Input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={videoData.youtubeUrl}
                    onChange={(e) => setVideoData(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter a valid YouTube video URL
                  </p>
                </div>
              )}

              <Button onClick={uploadVideo} className="w-full btn-secondary">
                <Upload className="mr-2 h-4 w-4" />
                {videoData.uploadType === 'file' ? 'Upload Video' : 'Add YouTube Video'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quiz Management Section */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-secondary" />
              Manage Quizzes
            </CardTitle>
            <CardDescription>
              View and delete existing quizzes
            </CardDescription>
          </CardHeader>
          <CardContent>
            {quizzes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No quizzes created yet</p>
            ) : (
              <div className="space-y-2">
                {quizzes.map((quiz) => (
                  <div key={quiz.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium truncate">{quiz.title}</h4>
                        {quiz.access_code && (
                          <Lock className="h-3 w-3 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{quiz.description}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{quiz.questions?.length || 0} questions</span>
                        {quiz.access_code && (
                          <span className="text-amber-600 dark:text-amber-400">Code: {quiz.access_code}</span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteQuiz(quiz.id, quiz.title)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Video Management Section */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-success" />
              Manage Videos
            </CardTitle>
            <CardDescription>
              View and delete uploaded videos
            </CardDescription>
          </CardHeader>
          <CardContent>
            {videos.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No videos uploaded yet</p>
            ) : (
              <div className="space-y-2">
                {videos.map((video) => (
                  <div key={video.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{video.title}</h4>
                      <p className="text-xs text-muted-foreground truncate">{video.description}</p>
                      {video.file_size && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Size: {(video.file_size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteVideo(video.id, video.title, video.file_path)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Internship Management Section */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-primary" />
              Manage Internships
            </CardTitle>
            <CardDescription>
              Create, update, and delete internship opportunities
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input
                  placeholder="Enter company name"
                  value={internshipData.companyName}
                  onChange={(e) => setInternshipData(prev => ({ ...prev, companyName: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Input
                  placeholder="Enter role"
                  value={internshipData.role}
                  onChange={(e) => setInternshipData(prev => ({ ...prev, role: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Register Link</Label>
                <Input
                  placeholder="Enter registration link"
                  value={internshipData.registerLink}
                  onChange={(e) => setInternshipData(prev => ({ ...prev, registerLink: e.target.value }))}
                />
              </div>
            </div>
            <Button onClick={saveInternship} className="w-full btn-hero">
              <Save className="mr-2 h-4 w-4" />
              {internshipData.editId ? 'Update Internship' : 'Add Internship'}
            </Button>

            <div className="border-t pt-4 mt-4">
              {internships.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No internships added yet</p>
              ) : (
                <div className="space-y-2">
                  {internships.map((internship) => (
                    <div key={internship.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{internship.company_name}</h4>
                        <p className="text-sm text-muted-foreground truncate">{internship.role}</p>
                        <a 
                          href={internship.register_link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline truncate block"
                        >
                          {internship.register_link}
                        </a>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => editInternship(internship)}
                          className="text-primary hover:text-primary hover:bg-primary/10"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteInternship(internship.id, internship.company_name)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Games Management Section */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-accent" />
              Manage Games
            </CardTitle>
            <CardDescription>
              Add educational games for students to play
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Game Name</Label>
                <Input
                  placeholder="Enter game name"
                  value={gameData.name}
                  onChange={(e) => setGameData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  placeholder="Enter game description"
                  value={gameData.description}
                  onChange={(e) => setGameData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Start Link (Game URL)</Label>
                <Input
                  placeholder="Enter game URL"
                  value={gameData.startLink}
                  onChange={(e) => setGameData(prev => ({ ...prev, startLink: e.target.value }))}
                />
              </div>
            </div>
            <Button onClick={saveGame} className="w-full btn-hero">
              <Plus className="mr-2 h-4 w-4" />
              Add Game
            </Button>

            <div className="border-t pt-4 mt-4">
              {games.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No games added yet</p>
              ) : (
                <div className="space-y-2">
                  {games.map((game) => (
                    <div key={game.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate flex items-center gap-2">
                          <Gamepad2 className="h-4 w-4 text-accent" />
                          {game.name}
                        </h4>
                        {game.description && (
                          <p className="text-sm text-muted-foreground truncate">{game.description}</p>
                        )}
                        <a 
                          href={game.start_link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline truncate block"
                        >
                          {game.start_link}
                        </a>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(game.start_link, '_blank')}
                          className="text-primary hover:text-primary hover:bg-primary/10"
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteGame(game.id, game.name)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Student Assessment Results */}
        <StudentResultsTable 
          submissions={quizSubmissions}
          quizzes={quizzes}
          onRefresh={fetchQuizSubmissions}
        />

        {/* YouTube Video Embed */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-red-500" />
              Tutorial Video
            </CardTitle>
            <CardDescription>
              Embed a YouTube tutorial video for reference
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="youtube-url">YouTube URL</Label>
              <Input
                id="youtube-url"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
              />
            </div>
            {youtubeUrl && (
              <div className="aspect-video w-full">
                <iframe
                  className="w-full h-full rounded-lg"
                  src={youtubeUrl.replace('watch?v=', 'embed/')}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;