import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Info, TrendingDown, Eye, Ear } from 'lucide-react';

export function MedicalInfoDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button 
          size="lg" 
          className="fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-2xl bg-gradient-to-br from-primary to-accent hover:scale-110 transition-transform z-50"
          aria-label="Medical Information"
        >
          <Info className="h-7 w-7" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Info className="h-6 w-6 text-primary" />
            Age-Related Sensory Health Guide
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 mt-4">
          {/* Vision Section */}
          <Card className="border-accent/20">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Eye className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">Vision by Age</h3>
              </div>
              
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                  <h4 className="font-semibold text-success mb-2">Ages 18-40: Peak Vision Years</h4>
                  <p className="text-sm text-muted-foreground">
                    Visual acuity typically peaks in your 20s at 20/15 to 20/20. Most people maintain excellent vision throughout this period with minimal changes.
                  </p>
                </div>
                
                <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                  <h4 className="font-semibold text-warning mb-2 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Ages 40-60: Presbyopia Onset
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Around age 40-45, most people develop presbyopia (difficulty focusing on close objects). Vision typically measures 20/20 to 20/30 with correction. Reading glasses become common.
                  </p>
                </div>
                
                <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                  <h4 className="font-semibold text-destructive mb-2 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Ages 60+: Age-Related Changes
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Visual acuity gradually declines to 20/30 to 20/40 range. Increased risk of cataracts, macular degeneration, and glaucoma. Regular eye exams become crucial.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-xs text-muted-foreground">
                  <strong>Normal Vision:</strong> 20/20 means you can see at 20 feet what should normally be seen at that distance. 20/40 means you must be at 20 feet to see what a person with normal vision sees at 40 feet.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Hearing Section */}
          <Card className="border-primary/20">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Ear className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Hearing by Age</h3>
              </div>
              
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                  <h4 className="font-semibold text-success mb-2">Ages 18-30: Optimal Hearing</h4>
                  <p className="text-sm text-muted-foreground">
                    Peak hearing ability across all frequencies (20 Hz - 20,000 Hz). Can typically hear sounds as quiet as 0-10 dB. High-frequency hearing is at its best.
                  </p>
                </div>
                
                <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                  <h4 className="font-semibold text-warning mb-2 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Ages 30-50: Gradual High-Frequency Loss
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Presbycusis (age-related hearing loss) begins, especially for frequencies above 8,000 Hz. Most noticeable in noisy environments. Hearing threshold may increase to 10-20 dB.
                  </p>
                </div>
                
                <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                  <h4 className="font-semibold text-destructive mb-2 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Ages 50-65: Noticeable Decline
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    About 1 in 3 adults over 65 have hearing loss. Difficulty understanding speech in noise. Average hearing threshold rises to 25-40 dB across speech frequencies.
                  </p>
                </div>
                
                <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                  <h4 className="font-semibold text-destructive mb-2 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    Ages 65+: Significant Loss Common
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Nearly 2 in 3 adults over 70 have hearing loss. Hearing aids often recommended. Threshold may exceed 40 dB, affecting daily communication and quality of life.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-xs text-muted-foreground">
                  <strong>Hearing Threshold:</strong> Measured in decibels (dB). 0 dB is the softest sound a healthy young person can hear. Conversational speech is around 60 dB. Hearing loss begins at 25+ dB.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Prevention Tips */}
          <Card className="border-success/20">
            <CardContent className="pt-6 space-y-3">
              <h3 className="text-lg font-semibold">Prevention & Maintenance</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-success font-bold">•</span>
                  <span><strong>Vision:</strong> Regular eye exams (yearly after 40), UV protection, healthy diet rich in omega-3s and vitamins A/C/E</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success font-bold">•</span>
                  <span><strong>Hearing:</strong> Limit noise exposure, use hearing protection above 85 dB, avoid cotton swabs in ears, annual hearing checks after 50</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-success font-bold">•</span>
                  <span><strong>Both:</strong> Manage chronic conditions (diabetes, hypertension), avoid smoking, maintain cardiovascular health</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
