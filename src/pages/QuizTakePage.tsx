import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { AlertCircle, Clock, Shield, Monitor, Ban, Copy, ArrowRightLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Question {
  question: string;
  options: string[];
  correct_answer: number;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  time_limit_minutes?: number;
  access_code?: string | null;
}

const QuizTakePage = () => {
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const studentName = searchParams.get('name');
  const studentEmail = searchParams.get('email');
  const accessCode = searchParams.get('code');
  
  const { toast } = useToast();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showInstructions, setShowInstructions] = useState(true);
  
  // Enhanced fraud tracking
  const [tabSwitches, setTabSwitches] = useState(0);
  const [questionTimes, setQuestionTimes] = useState<number[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [quizStartTime] = useState(Date.now());
  const [copyAttempts, setCopyAttempts] = useState(0);
  const [pasteAttempts, setPasteAttempts] = useState(0);
  const [fullscreenExits, setFullscreenExits] = useState(0);
  const [mouseIdleTime, setMouseIdleTime] = useState(0);
  const [lastMouseMove, setLastMouseMove] = useState(Date.now());

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  // Enhanced fraud detection monitoring - only active after instructions
  useEffect(() => {
    if (isSubmitted || showInstructions) return;

    // Tab switching detection
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches(prev => prev + 1);
        toast({
          title: "Warning",
          description: `Tab switch detected (${tabSwitches + 1}). This activity is being monitored.`,
          variant: "destructive",
        });
      }
    };

    // Copy detection
    const handleCopy = (e: ClipboardEvent) => {
      setCopyAttempts(prev => prev + 1);
      e.preventDefault();
      toast({
        title: "Copy Blocked",
        description: "Copying is not allowed during the quiz.",
        variant: "destructive",
      });
    };

    // Paste detection
    const handlePaste = (e: ClipboardEvent) => {
      setPasteAttempts(prev => prev + 1);
      e.preventDefault();
      toast({
        title: "Paste Blocked",
        description: "Pasting is not allowed during the quiz.",
        variant: "destructive",
      });
    };

    // Fullscreen exit detection
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setFullscreenExits(prev => prev + 1);
        toast({
          title: "Fullscreen Exited",
          description: "Please stay in fullscreen mode during the quiz.",
          variant: "destructive",
        });
      }
    };

    // Mouse movement tracking for idle detection
    const handleMouseMove = () => {
      setLastMouseMove(Date.now());
    };

    // Right-click prevention
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast({
        title: "Action Blocked",
        description: "Right-click is disabled during the quiz.",
        variant: "destructive",
      });
    };

    // Keyboard shortcuts prevention
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Ctrl+C, Ctrl+V, Ctrl+A, F12, etc.
      if (
        (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'a' || e.key === 'u')) ||
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I')
      ) {
        e.preventDefault();
        toast({
          title: "Action Blocked",
          description: "This keyboard shortcut is disabled during the quiz.",
          variant: "destructive",
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    // Mouse idle timer
    const idleInterval = setInterval(() => {
      const idleSeconds = Math.floor((Date.now() - lastMouseMove) / 1000);
      setMouseIdleTime(idleSeconds);
    }, 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      clearInterval(idleInterval);
    };
  }, [tabSwitches, isSubmitted, showInstructions, toast, lastMouseMove]);

  const fetchQuiz = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', quizId)
        .single();

      if (error) throw error;
      if (data) {
        // Verify access code if required
        if (data.access_code && accessCode?.toUpperCase() !== data.access_code.toUpperCase()) {
          toast({
            title: "Access Denied",
            description: "Invalid access code for this quiz.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const quizData = {
          ...data,
          questions: data.questions as unknown as Question[]
        };
        setQuiz(quizData);
        setAnswers(new Array(quizData.questions.length).fill(-1));
      }
    } catch (error: any) {
      toast({
        title: "Error loading quiz",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async () => {
    try {
      // Request fullscreen
      await document.documentElement.requestFullscreen();
    } catch (error) {
      console.log('Fullscreen not available');
    }
    setShowInstructions(false);
    setQuestionStartTime(Date.now());
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    // Record time spent on current question
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);
    setQuestionTimes(prev => [...prev, timeSpent]);
    
    if (quiz && currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setQuestionStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;

    // Exit fullscreen
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }

    // Calculate score
    let score = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correct_answer) {
        score++;
      }
    });

    try {
      const user = (await supabase.auth.getUser()).data.user;

      // Submit quiz with tab switches
      const { data: submissionData, error } = await supabase
        .from('quiz_submissions')
        .insert({
          quiz_id: quiz.id,
          user_id: user?.id || '00000000-0000-0000-0000-000000000000',
          student_name: studentName || 'Anonymous',
          student_email: studentEmail || 'unknown@email.com',
          answers: answers,
          score: score,
          tab_switches: tabSwitches,
        })
        .select()
        .single();

      if (error) throw error;

      // Calculate total quiz duration
      const totalDuration = Math.floor((Date.now() - quizStartTime) / 1000);
      
      // Record time for last question
      const lastQuestionTime = Math.floor((Date.now() - questionStartTime) / 1000);
      const allQuestionTimes = [...questionTimes, lastQuestionTime];

      // Prepare comprehensive fraud metadata
      const fraudMetadata = {
        quiz_id: quizId,
        score: score,
        total_questions: quiz.questions.length,
        student_name: studentName,
        student_email: studentEmail,
        tab_switches: tabSwitches,
        question_times: allQuestionTimes,
        copy_attempts: copyAttempts,
        paste_attempts: pasteAttempts,
        fullscreen_exits: fullscreenExits,
        mouse_idle_time: mouseIdleTime,
        total_duration: totalDuration,
        expected_time: (quiz.time_limit_minutes || 10) * 60,
        browser_info: navigator.userAgent,
        start_time: new Date(quizStartTime).toISOString(),
        end_time: new Date().toISOString(),
      };

      // Record activity with fraud metadata
      await supabase.from('user_activities').insert({
        user_id: user?.id || '00000000-0000-0000-0000-000000000000',
        activity_type: 'quiz_submission',
        activity_data: {
          quiz_id: quizId,
          score: score,
          total_questions: quiz.questions.length,
          student_name: studentName,
          student_email: studentEmail,
          tab_switches: tabSwitches,
        },
        fraud_metadata: fraudMetadata,
      });

      // Calculate fraud score via Edge Function
      if (submissionData) {
        try {
          await supabase.functions.invoke('calculate-fraud-score', {
            body: {
              submissionId: submissionData.id,
              fraudMetadata: fraudMetadata,
            },
          });
        } catch (fraudError) {
          console.error('Error calculating fraud score:', fraudError);
        }
      }

      setIsSubmitted(true);
      toast({
        title: "Quiz Submitted!",
        description: `You scored ${score} out of ${quiz.questions.length}`,
      });
    } catch (error: any) {
      toast({
        title: "Error submitting quiz",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-6">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-16 w-16 mx-auto mb-4 text-destructive" />
            <h2 className="text-xl font-semibold mb-2">Quiz Not Found</h2>
            <p className="text-muted-foreground">The quiz you're looking for doesn't exist.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Instruction Screen
  if (showInstructions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-6">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl gradient-text">{quiz.title}</CardTitle>
            <p className="text-muted-foreground mt-2">{quiz.description}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/50 rounded-lg p-4">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Quiz Instructions & Rules
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Monitor className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Fullscreen Mode Required</p>
                    <p className="text-muted-foreground">The quiz will open in fullscreen mode. Exiting fullscreen will be recorded.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ArrowRightLeft className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Tab Switching Monitored</p>
                    <p className="text-muted-foreground">Switching tabs or windows during the quiz will be tracked and recorded.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Copy className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Copy/Paste Disabled</p>
                    <p className="text-muted-foreground">Copying and pasting is blocked during the quiz.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Ban className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Right-Click Disabled</p>
                    <p className="text-muted-foreground">Right-click context menu is disabled during the assessment.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-primary/10 rounded-lg p-4">
                <p className="text-3xl font-bold text-primary">{quiz.questions.length}</p>
                <p className="text-sm text-muted-foreground">Questions</p>
              </div>
              <div className="bg-secondary/10 rounded-lg p-4">
                <p className="text-3xl font-bold text-secondary">{quiz.time_limit_minutes || 'No'}</p>
                <p className="text-sm text-muted-foreground">{quiz.time_limit_minutes ? 'Minutes' : 'Time Limit'}</p>
              </div>
            </div>

            <div className="text-center space-y-2 text-sm text-muted-foreground border-t pt-4">
              <p>Student: <span className="font-medium text-foreground">{studentName}</span></p>
              <p>Email: <span className="font-medium text-foreground">{studentEmail}</span></p>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Important</AlertTitle>
              <AlertDescription>
                By clicking "Start Quiz", you agree to follow the rules above. Any suspicious activity will be flagged for review.
              </AlertDescription>
            </Alert>

            <Button onClick={startQuiz} className="w-full btn-hero text-lg py-6">
              Start Quiz
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    const score = quiz.questions.reduce((total, question, index) => 
      answers[index] === question.correct_answer ? total + 1 : total, 0
    );

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-6">
        <Card className="max-w-2xl w-full">
          <CardHeader>
            <CardTitle className="text-2xl text-center gradient-text">Quiz Completed!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-6xl font-bold gradient-text mb-4">
                {score}/{quiz.questions.length}
              </div>
              <p className="text-xl text-muted-foreground">
                {Math.round((score / quiz.questions.length) * 100)}% Correct
              </p>
            </div>

            {tabSwitches > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Tab Switches Detected</AlertTitle>
                <AlertDescription>
                  You switched tabs {tabSwitches} time(s) during this quiz. This has been recorded.
                </AlertDescription>
              </Alert>
            )}

            {fullscreenExits > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Fullscreen Exits Detected</AlertTitle>
                <AlertDescription>
                  You exited fullscreen {fullscreenExits} time(s) during this quiz. This has been recorded.
                </AlertDescription>
              </Alert>
            )}

            <div className="text-center space-y-2 text-sm text-muted-foreground">
              <p>Student: {studentName}</p>
              <p>Email: {studentEmail}</p>
            </div>

            <Button 
              onClick={() => window.close()} 
              className="w-full btn-hero"
            >
              Close Window
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-6">
      <div className="max-w-4xl mx-auto">
        {/* Warning Banner */}
        {tabSwitches > 0 && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Tab Switches: {tabSwitches}</AlertTitle>
            <AlertDescription>
              Switching tabs during the quiz is being monitored and recorded.
            </AlertDescription>
          </Alert>
        )}

        {/* Quiz Header */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold">{quiz.title}</h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Question {currentQuestion + 1}/{quiz.questions.length}</span>
              </div>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">{question.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  answers[currentQuestion] === index
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQuestion] === index
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground'
                  }`}>
                    {answers[currentQuestion] === index && (
                      <div className="w-3 h-3 bg-white rounded-full" />
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex gap-4">
          <Button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            variant="outline"
            className="flex-1"
          >
            Previous
          </Button>
          
          {currentQuestion === quiz.questions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={answers.includes(-1)}
              className="flex-1 btn-hero"
            >
              Submit Quiz
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="flex-1 btn-hero"
            >
              Next
            </Button>
          )}
        </div>

        {/* Student Info Footer */}
        <div className="mt-4 text-center text-sm text-muted-foreground">
          <p>Student: {studentName} ({studentEmail})</p>
        </div>
      </div>
    </div>
  );
};

export default QuizTakePage;