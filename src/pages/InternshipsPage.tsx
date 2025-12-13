import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Briefcase, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
interface Internship {
  id: string;
  company_name: string;
  role: string;
  register_link: string;
  created_at: string;
}
const InternshipsPage = () => {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const {
    toast
  } = useToast();
  useEffect(() => {
    fetchInternships();
  }, []);
  const fetchInternships = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('internships').select('*').order('created_at', {
        ascending: false
      });
      if (error) throw error;
      setInternships(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading internships",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  return <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4 animate-glow">STUDENTS KIT</h1>
          <p className="text-lg text-muted-foreground">A feature that provides real-time updates on study materials, internships, and government exam notifications to help students stay informed and prepared.</p>
        </div>

        {loading ? <div className="text-center py-12">
            <p className="text-muted-foreground">Loading internships...</p>
          </div> : internships.length === 0 ? <Card className="glass-effect">
            <CardContent className="py-12 text-center">
              <Briefcase className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg text-muted-foreground">
                No internships available at the moment. Check back soon!
              </p>
            </CardContent>
          </Card> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {internships.map((internship, index) => <Card key={internship.id} className="glass-effect hover-lift animate-slide-up" style={{
          animationDelay: `${index * 0.1}s`
        }}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Briefcase className="h-8 w-8 text-primary animate-float" />
                  </div>
                  <CardTitle className="text-xl mt-2">{internship.company_name}</CardTitle>
                  <CardDescription className="text-base">{internship.role}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" onClick={() => window.open(internship.register_link, '_blank')}>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Apply Now
                  </Button>
                </CardContent>
              </Card>)}
          </div>}
        
        <footer className="mt-16 text-center py-8 border-t border-border/50">
          <p className="text-sm text-muted-foreground">
            A product of <span className="font-semibold gradient-text">Ummatii</span>
          </p>
        </footer>
      </div>
    </div>;
};
export default InternshipsPage;