import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, KeySquare, Sparkles, FileSignature, ArrowLeft, Copy, CheckCircle2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { DocumentUpload } from '@/components/DocumentUpload';
import { AtsGauge } from '@/components/AtsGauge';
import { FeatureCard } from '@/components/FeatureCard';
import { LoadingView } from '@/components/LoadingView';
import { useAnalyzeCV, useRewriteCV, useGenerateCoverLetter } from '@workspace/api-client-react';

type AppState = 'landing' | 'analyzing' | 'results' | 'rewriting' | 'cover-letter-gen' | 'rewrite-result' | 'cover-letter-result';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('landing');
  
  // Form Data
  const [cvText, setCvText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [inputMethod, setInputMethod] = useState<'upload' | 'paste'>('upload');

  // API Results
  const [analysis, setAnalysis] = useState<any>(null);
  const [rewrittenCV, setRewrittenCV] = useState<any>(null);
  const [coverLetter, setCoverLetter] = useState<any>(null);

  // Copy states
  const [copiedCv, setCopiedCv] = useState(false);
  const [copiedCl, setCopiedCl] = useState(false);

  // Mutations
  const analyzeMutation = useAnalyzeCV();
  const rewriteMutation = useRewriteCV();
  const coverLetterMutation = useGenerateCoverLetter();

  const handleAnalyze = async () => {
    if (!cvText || !jobDescription) {
      alert('Please provide both a CV and a Job Description.');
      return;
    }
    
    setAppState('analyzing');
    try {
      const result = await analyzeMutation.mutateAsync({
        data: { cvText, jobDescription }
      });
      setAnalysis(result);
      setAppState('results');
    } catch (error) {
      console.error(error);
      alert('Analysis failed. Please try again.');
      setAppState('landing');
    }
  };

  const handleRewrite = async () => {
    setAppState('rewriting');
    try {
      const result = await rewriteMutation.mutateAsync({
        data: { 
          cvText, 
          jobDescription,
          missingKeywords: analysis?.missingKeywords 
        }
      });
      setRewrittenCV(result);
      setAppState('rewrite-result');
    } catch (error) {
      console.error(error);
      alert('Rewrite failed. Please try again.');
      setAppState('results');
    }
  };

  const handleCoverLetter = async () => {
    setAppState('cover-letter-gen');
    try {
      const result = await coverLetterMutation.mutateAsync({
        data: { cvText, jobDescription }
      });
      setCoverLetter(result);
      setAppState('cover-letter-result');
    } catch (error) {
      console.error(error);
      alert('Cover Letter generation failed. Please try again.');
      setAppState('results');
    }
  };

  const copyToClipboard = (text: string, type: 'cv' | 'cl') => {
    navigator.clipboard.writeText(text);
    if (type === 'cv') {
      setCopiedCv(true);
      setTimeout(() => setCopiedCv(false), 2000);
    } else {
      setCopiedCl(true);
      setTimeout(() => setCopiedCl(false), 2000);
    }
  };

  const resetToLanding = () => {
    setAppState('landing');
    setAnalysis(null);
    setRewrittenCV(null);
    setCoverLetter(null);
    setCvText('');
    setJobDescription('');
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden selection:bg-primary/30">
      {/* Background with mesh image and dark gradient overlay */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-screen"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/bg-mesh.png)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 container mx-auto px-4 py-8 sm:py-12 md:py-20 flex flex-col items-center min-h-screen">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-5xl flex items-center justify-between mb-12"
        >
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => appState !== 'landing' && resetToLanding()}>
            <img src={`${import.meta.env.BASE_URL}images/logo-icon.png`} alt="ATS Pro" className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
            <span className="text-xl font-display font-bold tracking-tight">ATS <span className="text-primary">Pro</span></span>
          </div>
          
          {appState !== 'landing' && (
            <Button variant="ghost" size="sm" onClick={resetToLanding} className="hidden sm:flex">
              Start Over
            </Button>
          )}
        </motion.header>

        <main className="w-full max-w-5xl flex-1 flex flex-col items-center">
          <AnimatePresence mode="wait">
            
            {/* 1. LANDING PAGE */}
            {appState === 'landing' && (
              <motion.div 
                key="landing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                transition={{ duration: 0.4 }}
                className="w-full"
              >
                <div className="text-center max-w-3xl mx-auto mb-16">
                  <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 tracking-tight leading-tight">
                    Beat the bots. <br />
                    <span className="text-gradient">Land the job.</span>
                  </h1>
                  <p className="text-lg md:text-xl text-muted-foreground mb-8">
                    Stop guessing what the ATS wants. Instantly analyze your CV, uncover missing keywords, and let AI rewrite your profile to guarantee you pass the filter.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-16">
                  {/* CV Input Section */}
                  <Card className="glass-panel">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle>Your Resume</CardTitle>
                        <div className="flex bg-white/5 rounded-lg p-1 border border-white/10">
                          <button 
                            className={cn("px-3 py-1 text-xs font-medium rounded-md transition-colors", inputMethod === 'upload' ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white')}
                            onClick={() => setInputMethod('upload')}
                          >
                            Upload PDF
                          </button>
                          <button 
                            className={cn("px-3 py-1 text-xs font-medium rounded-md transition-colors", inputMethod === 'paste' ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white')}
                            onClick={() => setInputMethod('paste')}
                          >
                            Paste Text
                          </button>
                        </div>
                      </div>
                      <CardDescription>Upload your current CV or paste the text directly.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {inputMethod === 'upload' ? (
                        <DocumentUpload onTextExtracted={setCvText} />
                      ) : (
                        <Textarea 
                          placeholder="Paste your CV text here..." 
                          className="h-48"
                          value={cvText}
                          onChange={(e) => setCvText(e.target.value)}
                        />
                      )}
                      {cvText && inputMethod === 'upload' && (
                        <div className="mt-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="text-sm">
                            <p className="font-medium text-emerald-400">CV successfully parsed</p>
                            <p className="text-emerald-400/70 text-xs mt-0.5 line-clamp-1">{cvText.substring(0, 50)}...</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Job Description Section */}
                  <Card className="glass-panel">
                    <CardHeader className="pb-4">
                      <CardTitle>Job Description</CardTitle>
                      <CardDescription>Paste the exact job description you are targeting.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Textarea 
                        placeholder="Paste the job requirements, responsibilities, and description here..." 
                        className="h-48"
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                      />
                    </CardContent>
                  </Card>
                </div>

                <div className="flex justify-center mb-24">
                  <Button 
                    size="lg" 
                    variant="gradient" 
                    className="w-full md:w-auto md:min-w-[300px] text-lg font-bold group"
                    onClick={handleAnalyze}
                    disabled={!cvText || !jobDescription}
                  >
                    Analyze My Match
                    <Sparkles className="ml-2 w-5 h-5 group-hover:animate-pulse" />
                  </Button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <FeatureCard 
                    icon={ScanLine}
                    title="Deep ATS Scan"
                    description="Simulates enterprise ATS algorithms to score your resume's relevancy."
                    delay={0.1}
                  />
                  <FeatureCard 
                    icon={KeySquare}
                    title="Keyword Gap Analysis"
                    description="Instantly identifies the critical terms missing from your profile."
                    delay={0.2}
                  />
                  <FeatureCard 
                    icon={Sparkles}
                    title="AI Magic Rewrite"
                    description="Automatically weaves missing keywords into your experience naturally."
                    delay={0.3}
                  />
                  <FeatureCard 
                    icon={FileSignature}
                    title="Tailored Cover Letter"
                    description="Generates a highly personalized letter that hits all the right notes."
                    delay={0.4}
                  />
                </div>
              </motion.div>
            )}

            {/* 2. LOADING STATES */}
            {(appState === 'analyzing' || appState === 'rewriting' || appState === 'cover-letter-gen') && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full flex-1 flex items-center justify-center"
              >
                <LoadingView type={appState === 'analyzing' ? 'analyze' : appState === 'rewriting' ? 'rewrite' : 'coverLetter'} />
              </motion.div>
            )}

            {/* 3. RESULTS PAGE */}
            {appState === 'results' && analysis && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-8"
              >
                <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors w-fit mb-4" onClick={() => setAppState('landing')}>
                  <ArrowLeft className="w-4 h-4" /> Back to Edit
                </div>

                <div className="grid lg:grid-cols-[1fr_2fr] gap-8">
                  {/* Score Card */}
                  <Card className="glass-panel flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <AtsGauge score={analysis.score} className="mb-6 z-10" />
                    <p className="text-muted-foreground text-sm z-10">{analysis.summary}</p>
                  </Card>

                  {/* Keywords Card */}
                  <Card className="glass-panel">
                    <CardHeader>
                      <CardTitle>Keyword Analysis</CardTitle>
                      <CardDescription>What the ATS found and what it missed.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <h4 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center">
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Matched Keywords
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {analysis.matchedKeywords.length > 0 ? analysis.matchedKeywords.map((kw: string, i: number) => (
                            <Badge key={i} variant="success">{kw}</Badge>
                          )) : (
                            <span className="text-sm text-muted-foreground">No matches found.</span>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-semibold text-rose-400 mb-3 flex items-center">
                          <X className="w-4 h-4 mr-2" /> Missing Keywords
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {analysis.missingKeywords.length > 0 ? analysis.missingKeywords.map((kw: string, i: number) => (
                            <Badge key={i} variant="destructive">{kw}</Badge>
                          )) : (
                            <span className="text-sm text-emerald-400">Perfect! No keywords missing.</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-end mt-8">
                  <Button variant="outline" size="lg" onClick={handleCoverLetter} className="group">
                    <FileSignature className="mr-2 w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    Write Cover Letter
                  </Button>
                  <Button variant="gradient" size="lg" onClick={handleRewrite} className="group">
                    Rewrite Resume
                    <Sparkles className="ml-2 w-5 h-5 group-hover:animate-spin" />
                  </Button>
                </div>

                {/* Suggestions */}
                <Card className="glass-panel mt-8">
                  <CardHeader>
                    <CardTitle>AI Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analysis.suggestions.map((sug: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                          <ChevronRight className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm text-foreground/90">{sug}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* 4. REWRITE RESULT PAGE */}
            {appState === 'rewrite-result' && rewrittenCV && (
              <motion.div
                key="rewrite-result"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-full max-w-4xl space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" onClick={() => setAppState('results')}>
                    <ArrowLeft className="w-4 h-4" /> Back to Analysis
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(rewrittenCV.rewrittenCV, 'cv')}>
                    {copiedCv ? <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-400" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copiedCv ? 'Copied!' : 'Copy Text'}
                  </Button>
                </div>

                <Card className="glass-panel overflow-hidden border-primary/30">
                  <div className="bg-primary/10 border-b border-primary/20 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold font-display">ATS-Optimized Resume</h3>
                    </div>
                    <Badge variant="success" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">Ready for ATS</Badge>
                  </div>
                  <CardContent className="p-0">
                    <div className="max-h-[60vh] overflow-y-auto p-6 bg-black/20 text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans">
                      {rewrittenCV.rewrittenCV}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-transparent border-none shadow-none">
                  <CardHeader className="px-0 pt-4">
                    <CardTitle className="text-lg">Key Changes Made</CardTitle>
                  </CardHeader>
                  <CardContent className="px-0">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {rewrittenCV.changesHighlights.map((change: string, i: number) => (
                        <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-white/5 border border-white/10 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{change}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* 5. COVER LETTER RESULT PAGE */}
            {appState === 'cover-letter-result' && coverLetter && (
              <motion.div
                key="cover-letter-result"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-full max-w-4xl space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground cursor-pointer transition-colors" onClick={() => setAppState('results')}>
                    <ArrowLeft className="w-4 h-4" /> Back to Analysis
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(coverLetter.coverLetter, 'cl')}>
                    {copiedCl ? <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-400" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copiedCl ? 'Copied!' : 'Copy Text'}
                  </Button>
                </div>

                <Card className="glass-panel overflow-hidden border-accent/30">
                  <div className="bg-accent/10 border-b border-accent/20 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileSignature className="w-5 h-5 text-accent" />
                      <h3 className="font-semibold font-display">Tailored Cover Letter</h3>
                    </div>
                  </div>
                  <CardContent className="p-0">
                    <div className="max-h-[60vh] overflow-y-auto p-6 md:p-10 bg-black/20 text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans max-w-3xl mx-auto">
                      {coverLetter.coverLetter}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

          </AnimatePresence>
        </main>
        
        {/* Footer */}
        {appState === 'landing' && (
          <motion.footer 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="w-full text-center mt-20 pt-8 border-t border-white/10 text-sm text-muted-foreground"
          >
            <p>ATS Pro securely processes your documents without saving them. <br/> Built for ambitious job seekers.</p>
          </motion.footer>
        )}
      </div>
    </div>
  );
}
