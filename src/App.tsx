import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import AdminDashboard from "./pages/AdminDashboard";
import AuthPage from "./pages/AuthPage";
import QuizzesPage from "./pages/QuizzesPage";
import QuizTakePage from "./pages/QuizTakePage";
import VideosPage from "./pages/VideosPage";
import InternshipsPage from "./pages/InternshipsPage";
import GamesPage from "./pages/GamesPage";
import Header from "./components/Layout/Header";
import PWAInstaller from "./components/PWAInstaller";
import NotFound from "./pages/NotFound";
import FraudDetectionDashboard from "./components/FraudDetectionDashboard";
import { AuthProvider } from "./hooks/useAuth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <Header />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/fraud-detection" element={<FraudDetectionDashboard />} />
              {/* Placeholder routes for other features */}
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/quiz/:quizId" element={<QuizTakePage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/internships" element={<InternshipsPage />} />
              <Route path="/peer-learning" element={<GamesPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <PWAInstaller />
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
