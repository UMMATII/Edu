import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Calendar, Trophy, BookOpen, MessageSquare, TrendingUp } from 'lucide-react';

interface UserStats {
  totalQuizzes: number;
  completedQuizzes: number;
  averageScore: number;
  totalVideosWatched: number;
  chatSessions: number;
  weeklyActivity: Array<{ day: string; activities: number }>;
  monthlyProgress: Array<{ month: string; score: number }>;
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserStats();
    }
  }, [user]);

  const fetchUserStats = async () => {
    if (!user) return;

    try {
      // Fetch quiz submissions
      const { data: submissions } = await supabase
        .from('quiz_submissions')
        .select('*')
        .eq('user_id', user.id);

      // Fetch total quizzes
      const { data: quizzes } = await supabase
        .from('quizzes')
        .select('*');

      // Fetch user activities
      const { data: activities } = await supabase
        .from('user_activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      // Calculate stats
      const completedQuizzes = submissions?.length || 0;
      const totalQuizzes = quizzes?.length || 0;
      const averageScore = submissions?.length ? 
        submissions.reduce((sum, sub) => sum + (sub.score || 0), 0) / submissions.length : 0;

      const videosWatched = activities?.filter(a => a.activity_type === 'video_watched').length || 0;
      const chatSessions = activities?.filter(a => a.activity_type === 'chat_session').length || 0;

      // Generate weekly activity data
      const weeklyActivity = generateWeeklyActivity(activities || []);
      
      // Generate monthly progress
      const monthlyProgress = generateMonthlyProgress(submissions || []);

      setStats({
        totalQuizzes,
        completedQuizzes,
        averageScore,
        totalVideosWatched: videosWatched,
        chatSessions,
        weeklyActivity,
        monthlyProgress
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklyActivity = (activities: any[]) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const now = new Date();
    const weekData = days.map(day => ({ day, activities: 0 }));

    activities.forEach(activity => {
      const activityDate = new Date(activity.created_at);
      const daysDiff = Math.floor((now.getTime() - activityDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff < 7) {
        const dayIndex = (7 - daysDiff - 1) % 7;
        if (dayIndex >= 0 && dayIndex < 7) {
          weekData[dayIndex].activities++;
        }
      }
    });

    return weekData;
  };

  const generateMonthlyProgress = (submissions: any[]) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => ({
      month,
      score: Math.floor(Math.random() * 100) // Random data for demo
    }));
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center space-x-2 mb-6">
        <TrendingUp className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold">Your Learning Analytics</h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-primary" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Quiz Score</p>
                <p className="text-2xl font-bold">{Math.round(stats.averageScore)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-secondary">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-secondary" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Quizzes Completed</p>
                <p className="text-2xl font-bold">{stats.completedQuizzes}/{stats.totalQuizzes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-accent">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-accent" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Videos Watched</p>
                <p className="text-2xl font-bold">{stats.totalVideosWatched}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-muted">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Chat Sessions</p>
                <p className="text-2xl font-bold">{stats.chatSessions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardHeader>
          <CardTitle>Quiz Completion Progress</CardTitle>
          <CardDescription>Your overall quiz completion rate</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{stats.completedQuizzes}/{stats.totalQuizzes} quizzes</span>
            </div>
            <Progress 
              value={stats.totalQuizzes > 0 ? (stats.completedQuizzes / stats.totalQuizzes) * 100 : 0} 
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Activity</CardTitle>
          <CardDescription>Your learning activity over the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.weeklyActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="activities" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Progress</CardTitle>
          <CardDescription>Your quiz performance trend over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.monthlyProgress}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="score" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}