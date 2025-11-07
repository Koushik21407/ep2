import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Activity, Eye, Ear, Shield, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { MedicalInfoDialog } from '@/components/MedicalInfoDialog';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-secondary/20 to-background">
      <MedicalInfoDialog />
      
      {/* Hero Section */}
      <section className="container pt-20 pb-16">
        <div className="mx-auto max-w-4xl text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium animate-fade-in hover-scale">
            <Activity className="h-4 w-4" />
            Professional Sensory Screening
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-[gradient_6s_ease_infinite] bg-[length:200%_auto]">
              Complete Health Screening
            </span>
            <br />
            <span className="text-foreground">From Your Device</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Professional-grade hearing and vision tests powered by advanced calibration technology. 
            Get accurate results and personalized health insights instantly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
            {user ? (
              <>
                <Button asChild size="lg" className="hover:scale-105 hover:shadow-2xl transition-all shadow-lg">
                  <Link to="/test/hearing">
                    Start Hearing Test
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="hover:scale-105 transition-all">
                  <Link to="/test/vision">
                    Start Vision Test
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="hover:scale-105 transition-all">
                  <Link to="/test">
                    Full Assessment
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </>
            ) : (
              <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent hover:scale-105 hover:shadow-2xl transition-all shadow-lg shadow-primary/25">
                <Link to="/auth">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" size="lg" className="hover:scale-105 transition-transform">
              <Link to="/about">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container py-16">
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card className="border-primary/20 shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-2 transition-all duration-300 cursor-pointer group">
            <Link to="/test/hearing" className="block">
              <CardContent className="pt-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Ear className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Hearing Test</h3>
                <p className="text-muted-foreground">
                  Digits-in-Noise and Pure-Tone Audiometry for comprehensive hearing assessment
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                    <span>Adaptive SNR testing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                    <span>Multiple frequency bands</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                    <span>Headphone & speaker modes</span>
                  </li>
                </ul>
              </CardContent>
            </Link>
          </Card>

          <Card className="border-accent/20 shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-2 transition-all duration-300 cursor-pointer group">
            <Link to="/test/vision" className="block">
              <CardContent className="pt-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Eye className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">Vision Test</h3>
                <p className="text-muted-foreground">
                  logMAR-based vision screening with automatic distance calibration
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                    <span>Dynamic optotype charts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                    <span>Snellen equivalents</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                    <span>Camera-based calibration</span>
                  </li>
                </ul>
              </CardContent>
            </Link>
          </Card>

          <Card className="border-success/20 shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-2 transition-all duration-300 cursor-pointer group">
            <CardContent className="pt-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Shield className="h-6 w-6 text-success" />
              </div>
              <h3 className="text-xl font-semibold">Smart Calibration</h3>
              <p className="text-muted-foreground">
                Automatic environment validation ensures accurate test results
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                  <span>Ambient noise detection</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                  <span>Lighting verification</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5" />
                  <span>Distance measurement</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="container py-16 bg-card/50">
        <div className="max-w-3xl mx-auto text-center space-y-12">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">How It Works</h2>
            <p className="text-muted-foreground text-lg">
              Complete your health screening in four simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Calibrate', desc: 'Environment check' },
              { step: '2', title: 'Hearing', desc: 'Audio tests' },
              { step: '3', title: 'Vision', desc: 'Visual acuity' },
              { step: '4', title: 'Results', desc: 'Get insights' },
            ].map((item, index) => (
              <div key={item.step} className="space-y-3 animate-fade-in hover-scale" style={{ animationDelay: `${0.4 + index * 0.1}s` }}>
                <div className="h-14 w-14 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-primary-foreground shadow-lg hover:shadow-2xl transition-shadow">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20">
        <Card className="border-primary/20 shadow-2xl bg-gradient-to-br from-primary/5 to-accent/5 hover:shadow-[0_0_50px_rgba(var(--primary-rgb),0.3)] transition-all duration-500">
          <CardContent className="p-12 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Test Your Hearing & Vision?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join thousands who trust Synkro for professional sensory health screening
            </p>
            <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent hover:scale-110 hover:shadow-2xl transition-all duration-300">
              <Link to={user ? "/test/hearing" : "/auth"}>
                {user ? "Start Hearing" : "Sign Up Free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            {user && (
              <Button asChild size="lg" variant="secondary" className="ml-3 hover:scale-110 transition-all duration-300">
                <Link to="/test/vision">
                  Start Vision
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
