import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Users, Trophy, BookOpen, Video, Brain, GraduationCap, Newspaper, Gamepad2, Download, Languages } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import UserDashboard from '@/components/Analytics/UserDashboard';
import heroImage from '@/assets/hero-education.jpg';
const HomePage = () => {
  const {
    user
  } = useAuth();
  if (user) {
    return <UserDashboard />;
  }
  return <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Hero Section */}
      <section className="relative px-6 py-20 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5 animate-shimmer"></div>
        <div className="absolute inset-0 opacity-20 bg-cover bg-center" style={{
        backgroundImage: `url(${heroImage})`
      }}></div>
        <div className="max-w-4xl mx-auto animate-fade-in relative z-10">
          <div className="mb-6">
            <h1 className="text-5xl md:text-7xl font-bold mb-4 gradient-text animate-glow">
              EduEqual
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-2 animate-slide-up">
              One Nation, One Smart Classroom
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-in" style={{
            animationDelay: '0.2s'
          }}>
              Empowering education through AI-powered learning, multilingual support, and collaborative knowledge sharing
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up" style={{
          animationDelay: '0.3s'
        }}>
            <Link to="/auth">
              <Button className="btn-hero hover-lift">
                <MessageSquare className="mr-2 h-5 w-5" />
                Get Started
              </Button>
            </Link>
            <Link to="/chat">
              <Button variant="outline" className="text-primary border-primary hover:bg-primary hover:text-primary-foreground hover-lift">
                <Brain className="mr-2 h-4 w-4" />
                Try AI Chat
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 animate-slide-up">
            Educational Features
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* AI Chat Assistant */}
            <Card className="card-feature animate-bounce-in hover-lift">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-6 w-6 text-primary animate-float" />
                  AI Chat Assistant
                </CardTitle>
                <CardDescription>
                  Multi-language AI tutor supporting 8 Indian languages
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <Languages className="h-4 w-4" />
                  <span>English, Hindi, Tamil, Telugu, Bengali, Kannada, Malayalam, Marathi</span>
                </div>
                <Link to="/chat">
                  <Button className="w-full btn-secondary">
                    Start Learning
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Interactive Quizzes */}
            <Card className="card-feature animate-bounce-in hover-lift" style={{
            animationDelay: '0.1s'
          }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-6 w-6 text-secondary animate-float" />
                  Interactive Quizzes
                </CardTitle>
                <CardDescription>
                  Scheduled assessments with detailed analytics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground mb-3">
                  <div>• Real-time quiz participation</div>
                  <div>• Performance analytics</div>
                  <div>• Progress tracking</div>
                </div>
                <Link to="/quizzes">
                  <Button className="w-full" variant="outline">
                    Take Quiz
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Video Learning */}
            <Card className="card-feature animate-bounce-in hover-lift" style={{
            animationDelay: '0.2s'
          }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="h-6 w-6 text-success animate-float" />
                  Video Learning
                </CardTitle>
                <CardDescription>
                  Educational videos with offline download
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <Download className="h-4 w-4" />
                  <span>Download for offline viewing</span>
                </div>
                <Link to="/videos">
                  <Button className="w-full" variant="outline">
                    Watch Videos
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Internships & Govt Exams */}
            <Card className="card-feature animate-bounce-in hover-lift" style={{
            animationDelay: '0.3s'
          }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">    Students Kit<Newspaper className="h-6 w-6 text-accent" />
                  ​   
                </CardTitle>
                <CardDescription>Career opportunities & exam notifications and Materials</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground mb-3">
                  <div>• Industry internships</div>
                  <div>• Government exams updates</div>
                  <div>• Students Materials</div>
                </div>
                <Link to="/internships">
                  <Button className="w-full" variant="outline">
                    View Opportunities
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Peer Learning */}
            <Card className="card-feature animate-bounce-in hover-lift" style={{
            animationDelay: '0.4s'
          }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gamepad2 className="h-6 w-6 text-primary animate-float" />
                  Peer Learning Games
                </CardTitle>
                <CardDescription>
                  Fun quiz battles with classmates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground mb-3">
                  <div>• Live quiz battles</div>
                  <div>• Leaderboards</div>
                  <div>• Team challenges</div>
                </div>
                <Link to="/peer-learning">
                  <Button className="w-full btn-secondary">
                    Start Game
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* PWA Installation */}
            <Card className="card-feature animate-bounce-in hover-lift" style={{
            animationDelay: '0.5s'
          }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-6 w-6 text-success animate-float" />
                  Install App
                </CardTitle>
                <CardDescription>
                  Progressive Web App with offline support
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground mb-3">
                  <div>• Works offline</div>
                  <div>• Install on any device</div>
                  <div>• Fast loading</div>
                </div>
                <Button className="w-full" variant="outline" onClick={() => {
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.register('/sw.js');
                }
                // PWA install prompt would be handled here
                alert('App installation available! Look for the install button in your browser.');
              }}>
                  Install EduEqual
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 py-16 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">Making Education Accessible</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="animate-slide-up">
              <div className="text-4xl font-bold text-primary mb-2">8+</div>
              <div className="text-muted-foreground">Indian Languages Supported</div>
            </div>
            <div className="animate-slide-up" style={{
            animationDelay: '0.1s'
          }}>
              <div className="text-4xl font-bold text-secondary mb-2">24/7</div>
              <div className="text-muted-foreground">AI Tutor Availability</div>
            </div>
            <div className="animate-slide-up" style={{
            animationDelay: '0.2s'
          }}>
              <div className="text-4xl font-bold text-success mb-2">100%</div>
              <div className="text-muted-foreground">Offline Learning Support</div>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-16 text-center py-8 border-t border-border/50">
        <p className="text-sm text-muted-foreground">
          A product of <span className="font-semibold gradient-text">Ummatii</span>
        </p>
      </footer>
    </div>;
};
export default HomePage;