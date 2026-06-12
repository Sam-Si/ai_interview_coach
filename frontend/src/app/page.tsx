"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, ArrowRight, Terminal, User, Brain, Award, Send, RefreshCw, Star, CheckCircle2, AlertCircle, AlertTriangle } from "lucide-react";

interface ChatMessage {
  role: string;
  content: string;
}

interface ReportData {
  score: number;
  strengths: string | string[];
  weaknesses: string | string[];
  revision_areas: string;
  verdict: string;
  recommendation: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const [step, setStep] = useState<"config" | "loading" | "interview" | "report">("config");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    track: "frontend",
    seniority: "mid",
    focus: ""
  });
  
  const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [report, setReport] = useState<ReportData | null>(null);

  // Simulated loading bar progress
  useEffect(() => {
    if (step !== "loading") return;
    
    setLoadingProgress(0);
    const loadingSteps = [
      "Analyzing target track and seniority level...",
      "Synthesizing customized technical questions...",
      "Connecting to Groq Llama-3.3-70b engine...",
      "Setting up secure virtual compiler environment...",
      "Ready to start!"
    ];

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 4;
      setLoadingProgress(currentProgress);
      
      const stepIdx = Math.min(
        Math.floor((currentProgress / 100) * loadingSteps.length),
        loadingSteps.length - 1
      );
      setLoadingText(loadingSteps[stepIdx]);
      
      if (currentProgress >= 100) {
        clearInterval(interval);
      }
    }, 120);
    
    return () => clearInterval(interval);
  }, [step]);

  // Handle starting the interview
  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    
    setStep("loading");
    setErrorMessage(null);
    setConversationHistory([]);
    setReport(null);

    try {
      // Fetch the first question from the backend
      const res = await fetch(`${API_BASE}/api/interview/next`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: form.track,
          difficulty: form.seniority,
          conversation_history: []
        })
      });

      if (!res.ok) throw new Error("Failed to fetch initial question from backend.");
      const data = await res.json();

      // Ensure the progress reaches 100% before transition
      setTimeout(() => {
        setConversationHistory([{ role: "assistant", content: data.content }]);
        setCurrentQuestion(data.content);
        setStep("interview");
        setUserAnswer("");
      }, 3000);

    } catch (err: any) {
      setStep("config");
      setErrorMessage(err.message || "Failed to connect to the backend server. Make sure it is running on port 8000.");
    }
  };

  // Submit response and get next question or trigger report
  const handleAnswerSubmit = async () => {
    if (!userAnswer.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    setErrorMessage(null);

    const updatedHistory = [
      ...conversationHistory,
      { role: "user", content: userAnswer }
    ];
    setConversationHistory(updatedHistory);

    try {
      const res = await fetch(`${API_BASE}/api/interview/next`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: form.track,
          difficulty: form.seniority,
          conversation_history: updatedHistory
        })
      });

      if (!res.ok) throw new Error("Failed to submit answer to backend.");
      const data = await res.json();

      if (data.is_complete) {
        // Conclude interview and generate report
        setStep("loading");
        setLoadingProgress(0);
        setLoadingText("Interview complete! Evaluating transcript and generating scoring scorecard...");

        // Start report generation
        const reportRes = await fetch(`${API_BASE}/api/report/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: form.track,
            difficulty: form.seniority,
            conversation_history: updatedHistory
          })
        });

        if (!reportRes.ok) throw new Error("Failed to generate report card from backend.");
        const reportData = await reportRes.json();
        
        setReport(reportData);
        setStep("report");
      } else {
        // Append interviewer's next question
        setConversationHistory(prev => [...prev, { role: "assistant", content: data.content }]);
        setCurrentQuestion(data.content);
        setUserAnswer("");
      }

    } catch (err: any) {
      setErrorMessage(err.message || "Connection failed. Please try submitting again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAll = () => {
    setForm({ name: "", track: "frontend", seniority: "mid", focus: "" });
    setConversationHistory([]);
    setUserAnswer("");
    setReport(null);
    setErrorMessage(null);
    setStep("config");
  };

  // Helper helper to split report paragraph strings into array elements
  const splitSentences = (text: string | string[]): string[] => {
    if (Array.isArray(text)) return text;
    if (!text) return [];
    return text.split(/(?<=\.)\s+/).filter(Boolean);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-zinc-950 to-black text-slate-100 font-sans p-4 sm:p-6 overflow-x-hidden">
      {/* Background glow meshes */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_80%,transparent_100%)] pointer-events-none" />

      {/* Main Glassmorphic Wrapper */}
      <div className="relative z-10 w-full max-w-xl transition-all duration-500 ease-in-out">
        
        {/* Error Notification Alert */}
        {errorMessage && (
          <div className="mb-4 p-4 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive text-sm flex items-start gap-3 backdrop-blur-md">
            <AlertTriangle className="size-5 shrink-0" />
            <div>
              <span className="font-semibold block mb-0.5">Connection Error</span>
              {errorMessage}
            </div>
          </div>
        )}

        {/* Step 1: Configuration Form */}
        {step === "config" && (
          <Card className="bg-slate-900/60 border-slate-800/85 backdrop-blur-xl shadow-2xl text-slate-100">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wide uppercase shadow-[0_0_15px_rgba(59,130,246,0.15)] animate-pulse">
                  <Sparkles className="size-3.5" />
                  AI Interview Coach
                </div>
              </div>
              <CardTitle className="text-3xl font-extrabold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
                Configure Mock Interview
              </CardTitle>
              <CardDescription className="text-slate-400 text-sm mt-1.5 max-w-sm mx-auto">
                Set up your profile and let our Llama-3.3 LLM generate realistic technical questions.
              </CardDescription>
            </CardHeader>
            
            <form onSubmit={handleStart}>
              <CardContent className="space-y-4">
                {/* Candidate Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-slate-300 font-medium">Your Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <Input
                      id="name"
                      placeholder="e.g. Alex Rivera"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      className="pl-9 bg-slate-950/60 border-slate-800 focus:border-blue-500/60 focus:ring-blue-500/10 text-slate-100 placeholder-slate-500"
                    />
                  </div>
                </div>

                {/* Grid layout for Track and Seniority */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Interview Track */}
                  <div className="space-y-1.5">
                    <Label htmlFor="track" className="text-slate-300 font-medium">Interview Track</Label>
                    <Select
                      value={form.track}
                      onValueChange={(val) => setForm({ ...form, track: val ?? "" })}
                    >
                      <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 focus:border-blue-500/60 focus:ring-blue-500/10">
                        <SelectValue placeholder="Select track" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                        <SelectItem value="frontend">Frontend Engineering</SelectItem>
                        <SelectItem value="backend">Backend Engineering</SelectItem>
                        <SelectItem value="system_design">System Design</SelectItem>
                        <SelectItem value="behavioral">Behavioral (STAR method)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Seniority Level */}
                  <div className="space-y-1.5">
                    <Label htmlFor="seniority" className="text-slate-300 font-medium">Target Level</Label>
                    <Select
                      value={form.seniority}
                      onValueChange={(val) => setForm({ ...form, seniority: val ?? "" })}
                    >
                      <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 focus:border-blue-500/60 focus:ring-blue-500/10">
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                        <SelectItem value="junior">Junior Developer</SelectItem>
                        <SelectItem value="mid">Mid-level Engineer</SelectItem>
                        <SelectItem value="senior">Senior Engineer</SelectItem>
                        <SelectItem value="staff">Staff / Lead Engineer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Focus Focus Area */}
                <div className="space-y-1.5">
                  <Label htmlFor="focus" className="text-slate-300 font-medium">Focus Topics / Key Technologies (Optional)</Label>
                  <Textarea
                    id="focus"
                    placeholder="e.g. Next.js, WebSockets, high throughput API, Docker, microservices"
                    value={form.focus}
                    onChange={(e) => setForm({ ...form, focus: e.target.value })}
                    rows={2}
                    className="bg-slate-950/60 border-slate-800 focus:border-blue-500/60 focus:ring-blue-500/10 text-slate-100 placeholder-slate-500 resize-none"
                  />
                </div>
              </CardContent>

              <CardFooter className="pt-2 flex justify-center">
                <Button
                  type="submit"
                  id="btn-start-interview"
                  disabled={!form.name.trim()}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-500 hover:to-indigo-500 hover:-translate-y-0.5 active:translate-y-0 active:scale-98 shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 ease-out group relative overflow-hidden"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    Start Interview
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:animate-shimmer" />
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}

        {/* Step 2: Loading State */}
        {step === "loading" && (
          <Card className="bg-slate-900/60 border-slate-800/80 backdrop-blur-xl shadow-2xl p-8 text-center text-slate-100 flex flex-col items-center justify-center min-h-[300px]">
            <RefreshCw className="size-10 text-blue-500 animate-spin mb-6" />
            <h3 className="text-xl font-bold mb-2">Preparing Session</h3>
            <p className="text-sm text-slate-400 max-w-xs mb-6 h-12 transition-all duration-300">
              {loadingText}
            </p>
            <div className="w-full max-w-xs bg-slate-950/80 rounded-full h-2.5 overflow-hidden">
              <Progress value={loadingProgress} className="h-full bg-blue-600 transition-all duration-200" />
            </div>
            <div className="mt-2 text-xs text-slate-500 font-semibold">{loadingProgress}%</div>
          </Card>
        )}

        {/* Step 3: Interactive Interview Interface */}
        {step === "interview" && (
          <Card className="bg-slate-900/60 border-slate-800/80 backdrop-blur-xl shadow-2xl text-slate-100 flex flex-col justify-between min-h-[420px]">
            <CardHeader className="border-b border-slate-800/60 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Brain className="size-5 text-indigo-400" />
                  Active Interview
                </CardTitle>
                <CardDescription className="text-xs text-slate-400">
                  Track: {form.track.toUpperCase().replace("_", " ")} ({form.seniority.toUpperCase()})
                </CardDescription>
              </div>
              <Badge variant="outline" className="bg-slate-950 border-slate-800 text-blue-400 font-medium px-2.5 py-0.5">
                Dynamic Session
              </Badge>
            </CardHeader>
            
            <CardContent className="space-y-4 py-6">
              {/* Question box */}
              <div className="bg-slate-950/70 border border-slate-800/80 p-4 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 h-full w-1 bg-blue-500" />
                <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider block mb-1">AI Interviewer</span>
                <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-200">
                  {currentQuestion}
                </p>
              </div>

              {/* Answer input */}
              <div className="space-y-2">
                <Label htmlFor="answer" className="text-slate-300 font-medium text-sm flex items-center justify-between">
                  <span>Your Answer</span>
                  <span className="text-xs text-slate-500">{userAnswer.length} chars</span>
                </Label>
                <Textarea
                  id="answer"
                  placeholder="Explain your approach, trade-offs, and conceptual logic..."
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  rows={6}
                  disabled={isSubmitting}
                  className="bg-slate-950/80 border-slate-800 focus:border-blue-500/60 focus:ring-blue-500/10 text-slate-100 placeholder-slate-600 resize-none text-sm p-3.5 leading-relaxed"
                />
              </div>
            </CardContent>

            <CardFooter className="border-t border-slate-800/60 pt-4 flex justify-end">
              <Button
                onClick={handleAnswerSubmit}
                disabled={!userAnswer.trim() || isSubmitting}
                className="bg-blue-600 text-white rounded-xl hover:bg-blue-500 px-5 h-10 font-medium flex items-center gap-1.5 shadow-md shadow-blue-500/10 transition-all duration-200 active:scale-95"
              >
                <span>{isSubmitting ? "Generating response..." : "Submit Answer"}</span>
                {isSubmitting ? (
                  <RefreshCw className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Step 4: Feedback Report */}
        {step === "report" && report && (
          <Card className="bg-slate-900/60 border-slate-800/80 backdrop-blur-xl shadow-2xl text-slate-100">
            <CardHeader className="text-center border-b border-slate-800/60 pb-4">
              <div className="flex justify-center mb-3">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold tracking-wide uppercase shadow-md ${
                  report.recommendation === "Pass"
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400 shadow-emerald-500/5"
                    : "border-destructive/20 bg-destructive/10 text-destructive shadow-destructive/5"
                }`}>
                  <Award className="size-3.5" />
                  Evaluation Report ({report.recommendation})
                </div>
              </div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
                Nice Work, {form.name}!
              </CardTitle>
              <CardDescription className="text-slate-400 text-xs mt-1">
                Here is your live AI feedback scorecard based on your interview answers.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-5 py-6">
              {/* Score section */}
              <div className="flex items-center justify-between bg-slate-950/50 border border-slate-800 p-4 rounded-xl">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Overall Rating</span>
                  <div className="text-3xl font-extrabold text-blue-400 flex items-baseline gap-1">
                    {report.score}%
                    <span className="text-xs text-slate-500 font-normal">/ 100</span>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => {
                    const filled = i * 20 <= report.score;
                    return (
                      <Star
                        key={i}
                        className={`size-5 ${filled ? "fill-blue-500 text-blue-500" : "text-slate-700"}`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Verdict paragraph */}
              <div className="space-y-1 bg-slate-950/30 p-3 rounded-lg border border-slate-800/40">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Overall Verdict</span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                  "{report.verdict}"
                </p>
              </div>

              {/* Strengths */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="size-4" />
                  Key Strengths
                </h4>
                <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {splitSentences(report.strengths).map((str, idx) => (
                    <li key={idx}>{str}</li>
                  ))}
                </ul>
              </div>

              {/* Areas to Improve */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="size-4" />
                  Weaknesses & Gaps
                </h4>
                <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {splitSentences(report.weaknesses).map((weak, idx) => (
                    <li key={idx}>{weak}</li>
                  ))}
                </ul>
              </div>

              {/* Revision Areas */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-blue-400 flex items-center gap-1.5">
                  <Terminal className="size-4" />
                  Topics to Revise
                </h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {report.revision_areas.split(",").map((area, idx) => (
                    <Badge key={idx} variant="outline" className="bg-slate-950 border-slate-800 text-slate-300 font-normal py-0.5">
                      {area.trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>

            <CardFooter className="border-t border-slate-800/60 pt-4 flex justify-between gap-3">
              <Button
                variant="outline"
                onClick={resetAll}
                className="w-full bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-300 rounded-xl flex items-center gap-1.5"
              >
                <RefreshCw className="size-4" />
                <span>Practice Again</span>
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Dynamic Footer stats */}
        <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-600 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Interactive sandbox</span>
          </div>
          <span>•</span>
          <div>Next.js stack</div>
          <span>•</span>
          <div className="flex items-center gap-1">
            <Terminal className="size-3" />
            <span>Groq API backend Live</span>
          </div>
        </div>
      </div>
    </div>
  );
}
