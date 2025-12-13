import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import StudentInfoDialog from '@/components/StudentInfoDialog';
import AccessCodeDialog from '@/components/AccessCodeDialog';
import { 
  Trophy, 
  Clock, 
  Users, 
  Play,
  CalendarCheck,
  BookOpen,
  Lock,
  Search
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: any;
  created_at: string;
  access_code: string | null;
}

const QuizzesPage = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [showStudentDialog, setShowStudentDialog] = useState(false);
  const [showAccessCodeDialog, setShowAccessCodeDialog] = useState(false);
  const [studentInfo, setStudentInfo] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuizzes(data || []);
      setFilteredQuizzes(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading quizzes",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = quizzes.filter(quiz =>
        quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quiz.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredQuizzes(filtered);
    } else {
      setFilteredQuizzes(quizzes);
    }
  }, [searchQuery, quizzes]);

  const startQuiz = (quiz: Quiz) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to take quizzes.",
        variant: "destructive",
      });
      return;
    }

    setSelectedQuiz(quiz);
    setShowStudentDialog(true);
  };

  const handleStudentInfoSubmit = (data: { name: string; email: string }) => {
    if (!selectedQuiz) return;

    setStudentInfo(data);
    setShowStudentDialog(false);

    // Check if quiz requires access code
    if (selectedQuiz.access_code) {
      setShowAccessCodeDialog(true);
    } else {
      openQuiz(data.name, data.email, '');
    }
  };

  const handleAccessCodeSubmit = (accessCode: string) => {
    if (!selectedQuiz || !studentInfo) return;

    if (accessCode.toUpperCase() !== selectedQuiz.access_code?.toUpperCase()) {
      toast({
        title: "Invalid Access Code",
        description: "The access code you entered is incorrect. Please try again.",
        variant: "destructive",
      });
      return;
    }

    openQuiz(studentInfo.name, studentInfo.email, accessCode);
    setShowAccessCodeDialog(false);
  };

  const openQuiz = (name: string, email: string, accessCode: string) => {
    if (!selectedQuiz) return;

    const quizUrl = `/quiz/${selectedQuiz.id}?name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&code=${encodeURIComponent(accessCode)}`;
    window.open(quizUrl, '_blank', 'noopener,noreferrer');
    
    setSelectedQuiz(null);
    setStudentInfo(null);
    
    toast({
      title: "Quiz opened!",
      description: "The quiz has opened in a new tab. Good luck!",
    });
  };

  const isQuizActive = (quiz: Quiz) => {
    return true; // All quizzes are always available
  };

  const getQuizStatus = (quiz: Quiz) => {
    return { status: 'active', color: 'success' };
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background to-muted p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-4">
            Interactive Quizzes
          </h1>
          <p className="text-xl text-muted-foreground">
            Test your knowledge and track your progress
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search quizzes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{quizzes.length}</p>
                  <p className="text-sm text-muted-foreground">Total Quizzes</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-6 w-6 text-secondary" />
                <div>
                  <p className="text-2xl font-bold">{quizzes.filter(q => isQuizActive(q)).length}</p>
                  <p className="text-sm text-muted-foreground">Active Quizzes</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-accent" />
                <div>
                  <p className="text-2xl font-bold">
                    {quizzes.reduce((total, quiz) => total + (Array.isArray(quiz.questions) ? quiz.questions.length : 0), 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Questions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quizzes Grid */}
        {filteredQuizzes.length === 0 ? (
          <Card className="card-elevated text-center py-12">
            <CardContent>
              <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-xl font-semibold mb-2">
                {searchQuery ? 'No Quizzes Found' : 'No Quizzes Available'}
              </h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? 'Try adjusting your search query.'
                  : 'Check back later for new quizzes, or contact your instructor.'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => {
              const status = getQuizStatus(quiz);
              const active = isQuizActive(quiz);
              
              return (
                <Card key={quiz.id} className="card-elevated hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{quiz.title}</CardTitle>
                        <CardDescription className="mt-2">
                          {quiz.description}
                        </CardDescription>
                      </div>
                      <Badge variant={status.color as any} className="ml-2">
                        {status.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <BookOpen className="h-4 w-4" />
                        <span>{Array.isArray(quiz.questions) ? quiz.questions.length : 0} questions</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>Available now</span>
                      </div>

                      {quiz.access_code && (
                        <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
                          <Lock className="h-4 w-4" />
                          <span>Access code required</span>
                        </div>
                      )}
                      
                      <Button 
                        onClick={() => startQuiz(quiz)}
                        disabled={!active}
                        className={`w-full ${active ? 'btn-hero' : ''}`}
                        variant={active ? 'default' : 'secondary'}
                      >
                        <Play className="mr-2 h-4 w-4" />
                        {active ? 'Start Quiz' : 'Not Available'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Student Info Dialog */}
        <StudentInfoDialog
          open={showStudentDialog}
          onOpenChange={setShowStudentDialog}
          onSubmit={handleStudentInfoSubmit}
          quizTitle={selectedQuiz?.title || ''}
        />

        {/* Access Code Dialog */}
        <AccessCodeDialog
          open={showAccessCodeDialog}
          onOpenChange={setShowAccessCodeDialog}
          onSubmit={handleAccessCodeSubmit}
          quizTitle={selectedQuiz?.title || ''}
        />
      </div>
    </div>
  );
};

export default QuizzesPage;