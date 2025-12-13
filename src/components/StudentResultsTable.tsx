import React, { useState, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, Trash2, ArrowRightLeft, Download, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface QuizSubmission {
  id: string;
  student_name: string;
  student_email: string;
  score: number;
  tab_switches: number | null;
  fraud_score: number | null;
  submitted_at: string;
  quiz_id: string;
  quizzes: {
    title: string;
    questions: any[];
  } | null;
}

interface Quiz {
  id: string;
  title: string;
}

interface StudentResultsTableProps {
  submissions: QuizSubmission[];
  quizzes: Quiz[];
  onRefresh: () => void;
}

const StudentResultsTable: React.FC<StudentResultsTableProps> = ({ 
  submissions, 
  quizzes,
  onRefresh 
}) => {
  const { toast } = useToast();
  const [selectedQuiz, setSelectedQuiz] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Memoized filtered submissions for performance
  const filteredSubmissions = useMemo(() => {
    return submissions.filter(submission => {
      const matchesQuiz = selectedQuiz === 'all' || submission.quiz_id === selectedQuiz;
      const matchesSearch = searchTerm === '' || 
        submission.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.student_email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesQuiz && matchesSearch;
    });
  }, [submissions, selectedQuiz, searchTerm]);

  const deleteSubmission = useCallback(async (id: string, studentName: string) => {
    if (!confirm(`Are you sure you want to delete submission by "${studentName}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('quiz_submissions')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Submission deleted",
        description: `Submission by "${studentName}" has been removed.`,
      });

      onRefresh();
    } catch (error: any) {
      toast({
        title: "Error deleting submission",
        description: error.message,
        variant: "destructive",
      });
    }
  }, [toast, onRefresh]);

  const downloadCSV = useCallback(() => {
    if (filteredSubmissions.length === 0) {
      toast({
        title: "No data to export",
        description: "There are no submissions matching your current filters.",
        variant: "destructive",
      });
      return;
    }

    const headers = ['Student Name', 'Email', 'Quiz', 'Score', 'Total Questions', 'Percentage', 'Tab Switches', 'Fraud Score', 'Submitted At'];
    
    const rows = filteredSubmissions.map(submission => {
      const totalQuestions = submission.quizzes?.questions?.length || 0;
      const percentage = totalQuestions > 0 ? Math.round((submission.score / totalQuestions) * 100) : 0;
      
      return [
        submission.student_name,
        submission.student_email,
        submission.quizzes?.title || 'Unknown Quiz',
        submission.score.toString(),
        totalQuestions.toString(),
        `${percentage}%`,
        (submission.tab_switches || 0).toString(),
        (submission.fraud_score || 0).toString(),
        new Date(submission.submitted_at).toLocaleString()
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `student_results_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export successful",
      description: `Exported ${filteredSubmissions.length} submissions to CSV.`,
    });
  }, [filteredSubmissions, toast]);

  return (
    <Card className="card-elevated col-span-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-secondary" />
              Student Assessment Results
            </CardTitle>
            <CardDescription>
              View quiz submissions, tab switches tracking, and student performance
            </CardDescription>
          </div>
          <Button onClick={downloadCSV} variant="outline" className="w-fit">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedQuiz} onValueChange={setSelectedQuiz}>
            <SelectTrigger className="w-full sm:w-[250px]">
              <SelectValue placeholder="Filter by quiz" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Quizzes</SelectItem>
              {quizzes.map((quiz) => (
                <SelectItem key={quiz.id} value={quiz.id}>
                  {quiz.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results count */}
        <div className="text-sm text-muted-foreground">
          Showing {filteredSubmissions.length} of {submissions.length} submissions
        </div>

        {/* Table */}
        {filteredSubmissions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            {submissions.length === 0 ? 'No quiz submissions yet' : 'No submissions match your filters'}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left p-3 font-medium text-sm">Student</th>
                  <th className="text-left p-3 font-medium text-sm">Quiz</th>
                  <th className="text-center p-3 font-medium text-sm">Score</th>
                  <th className="text-center p-3 font-medium text-sm">Tab Switches</th>
                  <th className="text-center p-3 font-medium text-sm">Fraud Score</th>
                  <th className="text-left p-3 font-medium text-sm">Submitted</th>
                  <th className="text-center p-3 font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((submission) => {
                  const totalQuestions = submission.quizzes?.questions?.length || 0;
                  const percentage = totalQuestions > 0 ? Math.round((submission.score / totalQuestions) * 100) : 0;
                  const tabSwitches = submission.tab_switches || 0;
                  const fraudScore = submission.fraud_score || 0;
                  
                  return (
                    <tr key={submission.id} className="border-t hover:bg-accent/30 transition-colors">
                      <td className="p-3">
                        <div>
                          <p className="font-medium text-sm">{submission.student_name}</p>
                          <p className="text-xs text-muted-foreground">{submission.student_email}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="text-sm">{submission.quizzes?.title || 'Unknown Quiz'}</p>
                      </td>
                      <td className="p-3 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className="font-bold text-primary">{submission.score}/{totalQuestions}</span>
                          <span className="text-xs text-muted-foreground">{percentage}%</span>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                          tabSwitches === 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' :
                          tabSwitches > 5 ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                          tabSwitches > 2 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' :
                          'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'
                        }`}>
                          <ArrowRightLeft className="h-3 w-3" />
                          {tabSwitches}
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          fraudScore === 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' :
                          fraudScore > 100 ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                          fraudScore > 70 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' :
                          fraudScore > 40 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300' :
                          'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                        }`}>
                          {fraudScore}
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="text-xs text-muted-foreground">
                          {new Date(submission.submitted_at).toLocaleString()}
                        </p>
                      </td>
                      <td className="p-3 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteSubmission(submission.id, submission.student_name)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StudentResultsTable;
