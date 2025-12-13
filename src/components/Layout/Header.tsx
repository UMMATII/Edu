import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GraduationCap, Home, MessageSquare, Users, Video, Trophy, Newspaper, Gamepad2, User, LogOut } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useAuth';
import eduEqualLogo from '@/assets/eduequal-logo.png';
const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    signOut
  } = useAuth();
  const isActive = (path: string) => location.pathname === path;
  return <header className="glass-effect border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 group-hover:scale-105 transition-transform">
              <img src={eduEqualLogo} alt="EduEqual Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="text-xl font-bold gradient-text">EduEqual</span>
              <p className="text-xs text-muted-foreground hidden sm:block">One Nation, One Classroom</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <Link to="/">
              <Button variant={isActive('/') ? 'default' : 'ghost'} size="sm" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </Button>
            </Link>
            
            <Link to="/chat">
              <Button variant={isActive('/chat') ? 'default' : 'ghost'} size="sm" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                AI Chat
              </Button>
            </Link>
            
            <Link to="/quizzes">
              <Button variant={isActive('/quizzes') ? 'default' : 'ghost'} size="sm" className="flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                Quizzes
              </Button>
            </Link>
            
            <Link to="/videos">
              <Button variant={isActive('/videos') ? 'default' : 'ghost'} size="sm" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Videos
              </Button>
            </Link>
            
            <Link to="/internships">
              <Button variant={isActive('/internships') ? 'default' : 'ghost'} size="sm" className="flex items-center gap-2">
                <Newspaper className="h-4 w-4" />
                ​Students kit  
              </Button>
            </Link>
            
            <Link to="/peer-learning">
              <Button variant={isActive('/peer-learning') ? 'default' : 'ghost'} size="sm" className="flex items-center gap-2">
                <Gamepad2 className="h-4 w-4" />
                Games
              </Button>
            </Link>
          </nav>

          {/* User menu or auth buttons */}
          <div className="flex items-center space-x-4">
            {user ? <>
                {user.email === 'noor666muhammad@gmail.com' && (
                  <Link to="/admin">
                    <Button variant="outline" size="sm" className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Admin
                    </Button>
                  </Link>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="space-x-2">
                      <User size={16} />
                      <span className="hidden sm:inline">{user.email}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate('/chat')}>
                      AI Chat
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut} className="text-destructive">
                      <LogOut size={16} className="mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </> : <Button asChild variant="default" size="sm">
                <Link to="/auth">Sign In</Link>
              </Button>}
          </div>
        </div>
      </div>
    </header>;
};
export default Header;