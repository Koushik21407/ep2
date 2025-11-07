import { Card, CardContent } from '@/components/ui/card';
import { Activity, Heart, Shield, Users } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container py-12 space-y-16">
        {/* Hero Section */}
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-primary to-accent mb-4">
            <Activity className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            About <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Synkro</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Advanced sensory health screening technology, accessible from anywhere
          </p>
        </section>

        {/* Mission Section */}
        <section className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold text-center">Our Mission</h2>
          <Card>
            <CardContent className="pt-6">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Synkro democratizes access to professional-grade hearing and vision screening by leveraging 
                cutting-edge web technologies. We believe everyone deserves convenient access to accurate 
                health assessments, without the need for expensive equipment or clinic visits.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Features Grid */}
        <section className="max-w-5xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center">What Makes Us Different</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-primary/20">
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Advanced Calibration</h3>
                <p className="text-sm text-muted-foreground">
                  Automatic environment validation ensures test accuracy through ambient noise, lighting, and distance checks
                </p>
              </CardContent>
            </Card>

            <Card className="border-accent/20">
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Heart className="h-6 w-6 text-accent" />
                </div>
                <h3 className="font-semibold text-lg">Evidence-Based</h3>
                <p className="text-sm text-muted-foreground">
                  Built on validated testing protocols including Digits-in-Noise and logMAR visual acuity standards
                </p>
              </CardContent>
            </Card>

            <Card className="border-success/20">
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-success" />
                </div>
                <h3 className="font-semibold text-lg">Privacy First</h3>
                <p className="text-sm text-muted-foreground">
                  Your health data is encrypted and securely stored. You maintain full control over your information
                </p>
              </CardContent>
            </Card>

            <Card className="border-warning/20">
              <CardContent className="pt-6 space-y-3">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-warning" />
                </div>
                <h3 className="font-semibold text-lg">User Friendly</h3>
                <p className="text-sm text-muted-foreground">
                  Intuitive interface designed for all ages. No technical knowledge required to get accurate results
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Technology Section */}
        <section className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold text-center">Technology</h2>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Hearing Assessment</h3>
                <p className="text-muted-foreground">
                  Our hearing tests use the Digits-in-Noise (DIN) protocol with adaptive Signal-to-Noise Ratio (SNR) 
                  testing. Spoken digits are presented with background noise, and the difficulty automatically adjusts 
                  based on your responses to accurately measure your hearing threshold.
                </p>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Vision Screening</h3>
                <p className="text-muted-foreground">
                  Vision testing implements logMAR-based adaptive charts with Sloan letters (C, D, H, K, N, O, R, S, V, Z). 
                  The test automatically adjusts difficulty based on responses, and results are provided in both logMAR 
                  and Snellen notation (e.g., 20/20).
                </p>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-semibold">Smart Calibration</h3>
                <p className="text-muted-foreground">
                  Before each test, Synkro validates your environment using device sensors to measure ambient 
                  noise levels, screen brightness, and user distance from the device. This ensures reliable, 
                  clinical-grade results.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Disclaimer */}
        <section className="max-w-3xl mx-auto">
          <Card className="border-warning/20 bg-warning/5">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-lg mb-3">Medical Disclaimer</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Synkro is designed for preliminary screening purposes only and is not a substitute for 
                professional medical diagnosis or treatment. If test results indicate potential issues, 
                please consult with a qualified healthcare provider or audiologist/ophthalmologist for 
                comprehensive evaluation and care.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
