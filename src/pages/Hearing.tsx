import { useState } from 'react';
import { useEnvironmentValidation, CalibrationFeedback } from '@/calibration/useEnvironmentValidation';
import { HearingTest } from '@/components/HearingTest';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

function getHearingRecommendations(category: string): string {
	const c = category.toLowerCase();
	if (c.includes('normal')) return 'Maintain safe listening levels (<85 dB), take listening breaks, and schedule routine checks if you notice changes.';
	if (c.includes('borderline')) return 'Reduce noise exposure, use hearing protection in loud environments, and consider a follow-up screening in 3–6 months.';
	return 'Consult an audiologist for a comprehensive evaluation. Limit loud sound exposure, use protection, and review medications with your clinician.';
}

export default function Hearing() {
	const calibration = useEnvironmentValidation();
	const [result, setResult] = useState<{ score: number; category: string } | null>(null);
	const [saving, setSaving] = useState(false);
	const [savedId, setSavedId] = useState<string | null>(null);
	const { user } = useAuth();

	const handleComplete = async (score: number, category: string) => {
		setResult({ score, category });
		if (!user) return;
		setSaving(true);
		const recs = getHearingRecommendations(category);
		const { error, data } = await supabase.from('test_results').insert({
			user_id: user.id,
			test_type: 'hearing',
			hearing_din_snr: score,
			hearing_category: category,
			overall_category: category,
			recommendations: recs,
			ambient_noise_db: calibration.mic.value,
			lighting_percent: calibration.brightness.value,
			distance_cm: calibration.distance.value,
			calibration_valid: !calibration.mic.error && !calibration.brightness.error && !calibration.distance.error,
			device_info: { ua: navigator.userAgent },
		}).select('id').single();
		if (!error) setSavedId(data?.id ?? null);
		setSaving(false);
	};

	if (calibration.loading || !calibration.pass) {
		return <CalibrationFeedback state={calibration} onRetry={calibration.retry} />;
	}

	if (!result) {
		return (
			<HearingTest onComplete={handleComplete} />
		);
	}

	return (
		<Card className="max-w-md mx-auto mt-8">
			<CardHeader>
				<CardTitle>Hearing Test Complete</CardTitle>
				<CardDescription>Your results and environment snapshot</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="grid grid-cols-2 gap-3 text-sm">
					<div>
						<div className="text-muted-foreground">Category</div>
						<div className="font-semibold">{result.category}</div>
					</div>
					<div>
						<div className="text-muted-foreground">DIN SNR</div>
						<div className="font-semibold">{result.score.toFixed(1)} dB</div>
					</div>
					<div>
						<div className="text-muted-foreground">Ambient noise</div>
						<div className="font-semibold">{calibration.mic.value?.toFixed?.(1) ?? '--'} dB</div>
					</div>
					<div>
						<div className="text-muted-foreground">Lighting</div>
						<div className="font-semibold">{calibration.brightness.value?.toFixed?.(0) ?? '--'}%</div>
					</div>
					<div>
						<div className="text-muted-foreground">Distance</div>
						<div className="font-semibold">{calibration.distance.value?.toFixed?.(1) ?? '--'} cm</div>
					</div>
				</div>
				<div className="p-4 rounded-lg bg-success/10 text-sm">
					<div className="font-medium mb-1">Preventive measures</div>
					<div>{getHearingRecommendations(result.category)}</div>
				</div>
				<div className="flex gap-3">
					<Button onClick={() => (window.location.href = '/dashboard')} disabled={saving} className="flex-1">
						{saving ? 'Saving…' : savedId ? 'View in Dashboard' : 'Go to Dashboard'}
					</Button>
					<Button variant="outline" onClick={() => window.location.reload()} className="flex-1">Retest</Button>
				</div>
			</CardContent>
		</Card>
	);
}
