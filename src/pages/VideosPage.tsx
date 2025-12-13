import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Video, 
  Play, 
  Clock,
  Eye,
  BookOpen,
  Download,
  Search,
  Lock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface VideoData {
  id: string;
  title: string;
  description: string;
  file_path: string | null;
  file_size: number | null;
  duration: number | null;
  url: string | null;
  category: string | null;
  created_at: string;
}

const VideosPage = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [filteredVideos, setFilteredVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to access videos.",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }
    fetchVideos();
  }, [user, navigate]);

  useEffect(() => {
    filterVideos();
  }, [searchQuery, selectedCategory, videos]);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos(data || []);
      setFilteredVideos(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading videos",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterVideos = () => {
    let filtered = videos;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(video => 
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(video => video.category === selectedCategory);
    }

    setFilteredVideos(filtered);
  };

  const getVideoUrl = (video: VideoData) => {
    if (video.file_path) {
      const { data } = supabase.storage
        .from('videos')
        .getPublicUrl(video.file_path);
      return data.publicUrl;
    }
    return video.url || '';
  };

  const playVideo = (video: VideoData) => {
    const url = getVideoUrl(video);
    if (url) {
      window.open(url, '_blank');
    } else {
      toast({
        title: "Error",
        description: "Unable to load video. Please try again later.",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return 'Unknown';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCategoryColor = (category: string | null) => {
    switch (category) {
      case 'Beginner': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Intermediate': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'Advanced': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-secondary';
    }
  };

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Card className="card-elevated max-w-md text-center p-8">
          <Lock className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <CardTitle className="mb-2">Authentication Required</CardTitle>
          <CardDescription className="mb-4">
            Please sign in to access educational videos
          </CardDescription>
          <Button onClick={() => navigate('/auth')} className="btn-hero">
            Sign In
          </Button>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading videos...</p>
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
            Educational Videos
          </h1>
          <p className="text-xl text-muted-foreground">
            Learn through engaging video content
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Filter by level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Video className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{filteredVideos.length}</p>
                  <p className="text-sm text-muted-foreground">Videos Available</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-secondary" />
                <div>
                  <p className="text-2xl font-bold">
                    {videos.reduce((total, video) => total + (video.file_size || 0), 0) > 0 
                      ? formatFileSize(videos.reduce((total, video) => total + (video.file_size || 0), 0))
                      : '0 MB'
                    }
                  </p>
                  <p className="text-sm text-muted-foreground">Total Content</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="card-feature">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-6 w-6 text-accent" />
                <div>
                  <p className="text-2xl font-bold">
                    {videos.filter(v => v.duration).length}
                  </p>
                  <p className="text-sm text-muted-foreground">With Duration</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Videos Grid */}
        {filteredVideos.length === 0 ? (
          <Card className="card-elevated text-center py-12">
            <CardContent>
              <Video className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-xl font-semibold mb-2">
                {searchQuery || selectedCategory !== 'all' ? 'No Videos Found' : 'No Videos Available'}
              </h3>
              <p className="text-muted-foreground">
                {searchQuery || selectedCategory !== 'all' 
                  ? 'Try adjusting your filters or search query.'
                  : 'Check back later for new educational content.'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video, index) => (
              <Card 
                key={video.id} 
                className="card-elevated hover:shadow-lg transition-all group cursor-pointer hover-lift"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => playVideo(video)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {video.title}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {video.description}
                      </CardDescription>
                    </div>
                    {video.category && (
                      <Badge className={`ml-2 border ${getCategoryColor(video.category)}`}>
                        {video.category}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="relative bg-muted rounded-lg h-32 flex items-center justify-center group-hover:bg-muted/70 transition-colors">
                      <Play className="h-8 w-8 text-primary group-hover:scale-110 transition-transform animate-pulse" />
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{formatDuration(video.duration)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        <span>{formatFileSize(video.file_size)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Eye className="h-4 w-4" />
                      <span>Added {new Date(video.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideosPage;