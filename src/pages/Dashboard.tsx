import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Eye, Ear, Calendar, Trash2, FileText, Activity } from 'lucide-react';
import { toast } from 'sonner';

interface TestResult {
  id: string;
  test_type: string;
  created_at: string;
  overall_category: string | null;
  hearing_category: string | null;
  vision_category: string | null;
  calibration_valid: boolean | null;
  ambient_noise_db?: number | null;
  lighting_percent?: number | null;
  distance_cm?: number | null;
  hearing_din_snr?: number | null;
  vision_logmar_score?: number | null;
  vision_snellen_equivalent?: string | null;
  recommendations?: string | null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchResults();
    }
  }, [user]);

  const fetchResults = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('test_results')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Failed to load test results');
      console.error(error);
    } else {
      setResults(data || []);
    }
    
    setLoading(false);
  };

  const deleteResult = async (id: string) => {
    const { error } = await supabase
      .from('test_results')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete result');
    } else {
      toast.success('Result deleted');
      fetchResults();
    }
  };

  const getCategoryColor = (category: string | null): "success" | "warning" | "destructive" | "secondary" => {
    if (!category) return 'secondary';
    const lower = category.toLowerCase();
    if (lower.includes('normal')) return 'success';
    if (lower.includes('borderline')) return 'warning';
    return 'destructive';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-12 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Your Dashboard</h1>
            <p className="text-muted-foreground mt-2">View and manage your health screening results</p>
          </div>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent">
            <Link to="/test">
              <Activity className="mr-2 h-5 w-5" />
              New Test
            </Link>
          </Button>
        </div>

        {results.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No tests yet</h3>
              <p className="text-muted-foreground mb-6 text-center max-w-md">
                Start your first health screening to see your results here
              </p>
              <Button asChild>
                <Link to="/test">Take Your First Test</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {results.map((result) => (
              <Card key={result.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="flex items-center gap-2">
                        <span className="capitalize">{result.test_type}</span> Test
                        {!result.calibration_valid && (
                          <Badge variant="warning" className="text-xs">Uncalibrated</Badge>
                        )}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(result.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteResult(result.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    {result.hearing_category && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Ear className="h-5 w-5 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Hearing</p>
                          <Badge variant={getCategoryColor(result.hearing_category)}>
                            {result.hearing_category}
                          </Badge>
                          {typeof result.hearing_din_snr === 'number' && (
                            <p className="text-xs text-muted-foreground">DIN SNR: {result.hearing_din_snr.toFixed(1)} dB</p>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {result.vision_category && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <Eye className="h-5 w-5 text-accent" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Vision</p>
                          <Badge variant={getCategoryColor(result.vision_category)}>
                            {result.vision_category}
                          </Badge>
                          {typeof result.vision_logmar_score === 'number' && (
                            <p className="text-xs text-muted-foreground">logMAR: {result.vision_logmar_score.toFixed(2)}</p>
                          )}
                          {result.vision_snellen_equivalent && (
                            <p className="text-xs text-muted-foreground">Snellen: {result.vision_snellen_equivalent}</p>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {result.overall_category && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
                          <Activity className="h-5 w-5 text-success" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium">Overall</p>
                          <Badge variant={getCategoryColor(result.overall_category)}>
                            {result.overall_category}
                          </Badge>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Environment and tips */}
                  <div className="mt-4 grid md:grid-cols-4 gap-3 text-xs text-muted-foreground">
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="font-medium text-foreground">Ambient noise</div>
                      <div>{result.ambient_noise_db != null ? `${result.ambient_noise_db.toFixed(1)} dB` : '--'}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="font-medium text-foreground">Lighting</div>
                      <div>{result.lighting_percent != null ? `${Math.round(result.lighting_percent)}%` : '--'}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="font-medium text-foreground">Distance</div>
                      <div>{result.distance_cm != null ? `${result.distance_cm.toFixed(1)} cm` : '--'}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30">
                      <div className="font-medium text-foreground">Calibration</div>
                      <div>{result.calibration_valid ? 'Valid' : 'Uncalibrated'}</div>
                    </div>
                  </div>

                  {result.recommendations && (
                    <div className="mt-4 p-4 rounded-lg bg-success/10 text-sm">
                      <div className="font-medium mb-1">Preventive measures</div>
                      <div className="text-muted-foreground">{result.recommendations}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
