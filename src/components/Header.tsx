import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Activity, LogOut, User } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useI18n, SupportedLang } from '@/lib/i18n';

export function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { lang, setLang } = useI18n();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <Activity className="h-6 w-6 text-primary" />
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Synkro
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link to="/" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
            Home
          </Link>
          {user && (
            <>
              <Link to="/test" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
                Test
              </Link>
              <Link to="/test/hearing" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
                Hearing
              </Link>
              <Link to="/test/vision" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
                Vision
              </Link>
              <Link to="/dashboard" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
                Dashboard
              </Link>
            </>
          )}
          <Link to="/about" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
            About
          </Link>

          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(e.target.value as SupportedLang)}
            className="bg-transparent border rounded-md px-2 py-1 text-sm"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="te">తెలుగు</option>
          </select>
          
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm">
                <User className="h-3.5 w-3.5" />
                <span>{user.email?.split('@')[0]}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          ) : (
            <Button asChild variant="default" size="sm">
              <Link to="/auth">Login</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
