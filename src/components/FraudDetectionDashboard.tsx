import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface FraudIndicator {
  id: string;
  user_id: string;
  quiz_submission_id: string;
  indicator_type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: any;
  created_at: string;
}

interface QuizSubmission {
  id: string;
  student_name: string;
  student_email: string;
  score: number;
  fraud_score: number;
  submitted_at: string;
  quizzes: {
    title: string;
  };
}

interface FraudSubmission extends QuizSubmission {
  indicators: FraudIndicator[];
}

const FraudDetectionDashboard = () => {
  const [flaggedSubmissions, setFlaggedSubmissions] = useState<FraudSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchFlaggedSubmissions();
  }, []);

  const fetchFlaggedSubmissions = async () => {
    try {
      // Fetch submissions with fraud_score > 30 (suspicious or higher)
      const { data: submissions, error: submissionsError } = await supabase
        .from('quiz_submissions')
        .select(`
          id,
          student_name,
          student_email,
          score,
          fraud_score,
          submitted_at,
          quizzes (
            title
          )
        `)
        .gt('fraud_score', 30)
        .order('fraud_score', { ascending: false });

      if (submissionsError) throw submissionsError;

      // Fetch fraud indicators for each submission
      const submissionsWithIndicators = await Promise.all(
        (submissions || []).map(async (submission) => {
          const { data: indicators, error: indicatorsError } = await supabase
            .from('fraud_indicators')
            .select('*')
            .eq('quiz_submission_id', submission.id)
            .order('severity', { ascending: false });

          if (indicatorsError) {
            console.error('Error fetching indicators:', indicatorsError);
            return { ...submission, indicators: [] };
          }

          return { ...submission, indicators: indicators || [] };
        })
      );

      setFlaggedSubmissions(submissionsWithIndicators as FraudSubmission[]);
    } catch (error) {
      console.error('Error fetching flagged submissions:', error);
      toast({
        title: "Error",
        description: "Failed to load fraud detection data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (score: number) => {
    if (score > 100) return <XCircle className="h-5 w-5 text-red-500" />;
    if (score > 70) return <AlertTriangle className="h-5 w-5 text-orange-500" />;
    if (score > 30) return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    return <CheckCircle2 className="h-5 w-5 text-green-500" />;
  };

  const getSeverityBadge = (score: number) => {
    if (score > 100) return <Badge variant="destructive">Critical</Badge>;
    if (score > 70) return <Badge className="bg-orange-500">High Risk</Badge>;
    if (score > 30) return <Badge className="bg-yellow-500">Suspicious</Badge>;
    return <Badge variant="outline">Clean</Badge>;
  };

  const getIndicatorColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600';
      case 'HIGH': return 'text-orange-600';
      case 'MEDIUM': return 'text-yellow-600';
      case 'LOW': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return <div className="p-8">Loading fraud detection data...</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Fraud Detection Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor and analyze suspicious quiz submissions
        </p>
      </div>

      {flaggedSubmissions.length === 0 ? (
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            No suspicious activity detected. All quiz submissions appear legitimate.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Flagged</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{flaggedSubmissions.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Critical</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {flaggedSubmissions.filter(s => s.fraud_score > 100).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">High Risk</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {flaggedSubmissions.filter(s => s.fraud_score > 70 && s.fraud_score <= 100).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Suspicious</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {flaggedSubmissions.filter(s => s.fraud_score > 30 && s.fraud_score <= 70).length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Submissions */}
          <div className="space-y-4">
            {flaggedSubmissions.map((submission) => (
              <Card key={submission.id} className="border-l-4 border-l-red-500">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {getSeverityIcon(submission.fraud_score)}
                        {submission.student_name}
                        {getSeverityBadge(submission.fraud_score)}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {submission.student_email} • {(submission as any).quizzes?.title}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">
                        Fraud Score: {submission.fraud_score}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Quiz Score: {submission.score}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold mb-2">Detected Issues:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {submission.indicators.map((indicator) => (
                          <div
                            key={indicator.id}
                            className="flex items-start gap-2 p-2 bg-muted rounded"
                          >
                            <Badge variant="outline" className={getIndicatorColor(indicator.severity)}>
                              {indicator.severity}
                            </Badge>
                            <div className="flex-1 text-sm">
                              <div className="font-medium">
                                {indicator.indicator_type.replace(/_/g, ' ')}
                              </div>
                              <div className="text-muted-foreground text-xs">
                                {JSON.stringify(indicator.details)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Submitted: {new Date(submission.submitted_at).toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudDetectionDashboard;
