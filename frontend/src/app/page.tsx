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
import { Sparkles, ArrowRight, Terminal, User, Brain, Award, Send, RefreshCw, Star, CheckCircle2, AlertCircle } from "lucide-react";

// Mock Interview Questions by Track
const QUESTIONS_BY_TRACK: Record<string, string[]> = {
  frontend: [
    "Explain the key differences between Server Components and Client Components in Next.js. In what scenario is a Server Component preferred?",
    "How does the reconciliation process in React work, and how does React optimize rendering updates using keys?"
  ],
  backend: [
    "What are the pros and cons of using REST vs. GraphQL for API designs, and how would you implement rate limiting in FastAPI?",
    "Explain database index structures (e.g., B-Trees) and how you would diagnose a slow-running query in PostgreSQL."
  ],
  system_design: [
    "How would you design a scalable real-time chat application like Slack? Discuss database choices, WebSockets, and message sequencing.",
    "Describe how you would design a content delivery network (CDN) cache invalidation strategy to handle millions of active updates."
  ],
  behavioral: [
    "Tell me about a time you had to deliver a critical project under tight deadlines with incomplete specifications. How did you manage it?",
    "Describe a situation where you disagreed with a technical decision made by your lead. How did you communicate your feedback?"
  ]
};

const LOADING_STEPS = [
  "Analyzing target track and seniority level...",
  "Synthesizing customized technical questions...",
  "Setting up secure virtual compiler environment...",
  "Initializing LLM feedback evaluation engine...",
  "Ready to start!"
];

export default function Home() {
  const [step, setStep] = useState<"config" | "loading" | "interview" | "report">("config");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("");
  const [form, setForm] = useState({
    name: "",
    track: "frontend",
    seniority: "mid",
    focus: ""
  });
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", ""]);
  const [userAnswer, setUserAnswer] = useState("");
  
  // Loading progression effect
  useEffect(() => {
    if (step !== "loading") return;
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 2;
      setLoadingProgress(currentProgress);
      
      const stepIdx = Math.min(
        Math.floor((currentProgress / 100) * LOADING_STEPS.length),
        LOADING_STEPS.length - 1
      );
      setLoadingText(LOADING_STEPS[stepIdx]);
      
      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setStep("interview");
          setCurrentQuestionIndex(0);
          setUserAnswer("");
        }, 500);
      }
    }, 80);
    
    return () => clearInterval(interval);
  }, [step]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoadingProgress(0);
    setStep("loading");
  };

  const handleAnswerSubmit = () => {
    if (!userAnswer.trim()) return;
    
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = userAnswer;
    setAnswers(newAnswers);
    
    if (currentQuestionIndex < 1) {
      setCurrentQuestionIndex(1);
      setUserAnswer("");
    } else {
      setStep("report");
    }
  };

  const resetAll = () => {
    setForm({ name: "", track: "frontend", seniority: "mid", focus: "" });
    setAnswers(["", ""]);
    setUserAnswer("");
    setStep("config");
  };

  const questions = QUESTIONS_BY_TRACK[form.track] || QUESTIONS_BY_TRACK.frontend;

  // Mock report card content
  const mockScore = 84;
  const mockStrengths = [
    "Demonstrated strong structured conceptual logic.",
    "Correctly identified industry architectural design choices.",
    "Excellent communication and articulation of technical trade-offs."
  ];
  const mockWeaknesses = [
    "Could provide more concrete examples of production scale pitfalls.",
    "Omitted mention of error boundary handling or edge failure models."
  ];

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-zinc-950 to-black text-slate-100 font-sans p-4 sm:p-6 overflow-x-hidden">
      {/* Background glow meshes */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-sky-500/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_80%,transparent_100%)] pointer-events-none" />

      {/* Main Glassmorphic Wrapper */}
      <div className="relative z-10 w-full max-w-xl transition-all duration-500 ease-in-out">
        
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
                Set up your track, and let our custom LLM prepare realistic technical challenges tailored to you.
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

                {/* Target Focus area */}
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
            <p className="text-sm text-slate-400 max-w-xs mb-6 h-10 transition-all duration-300">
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
              <Badge variant="outline" className="bg-slate-950 border-slate-800 text-blue-400 font-medium px-2 py-0.5">
                Question {currentQuestionIndex + 1} of 2
              </Badge>
            </CardHeader>
            
            <CardContent className="space-y-4 py-6">
              {/* Question box */}
              <div className="bg-slate-950/70 border border-slate-800/80 p-4 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 h-full w-1 bg-blue-500" />
                <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider block mb-1">AI Interviewer</span>
                <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-200">
                  {questions[currentQuestionIndex]}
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
                  className="bg-slate-950/80 border-slate-800 focus:border-blue-500/60 focus:ring-blue-500/10 text-slate-100 placeholder-slate-600 resize-none text-sm p-3.5 leading-relaxed"
                />
              </div>
            </CardContent>

            <CardFooter className="border-t border-slate-800/60 pt-4 flex justify-end">
              <Button
                onClick={handleAnswerSubmit}
                disabled={!userAnswer.trim()}
                className="bg-blue-600 text-white rounded-xl hover:bg-blue-500 px-5 h-10 font-medium flex items-center gap-1.5 shadow-md shadow-blue-500/10 transition-all duration-200 active:scale-95"
              >
                <span>{currentQuestionIndex === 0 ? "Next Question" : "Finish Interview"}</span>
                <Send className="size-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Step 4: Feedback Report */}
        {step === "report" && (
          <Card className="bg-slate-900/60 border-slate-800/80 backdrop-blur-xl shadow-2xl text-slate-100">
            <CardHeader className="text-center border-b border-slate-800/60 pb-4">
              <div className="flex justify-center mb-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs font-semibold tracking-wide uppercase shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                  <Award className="size-3.5" />
                  Evaluation Report
                </div>
              </div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
                Nice Work, {form.name}!
              </CardTitle>
              <CardDescription className="text-slate-400 text-xs mt-1">
                Here is your AI feedback summary based on your conceptual responses.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-5 py-6">
              {/* Score section */}
              <div className="flex items-center justify-between bg-slate-950/50 border border-slate-800 p-4 rounded-xl">
                <div className="space-y-1">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Overall Rating</span>
                  <div className="text-3xl font-extrabold text-blue-400 flex items-baseline gap-1">
                    {mockScore}%
                    <span className="text-xs text-slate-500 font-normal">/ 100</span>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4].map((i) => (
                    <Star key={i} className="size-5 fill-blue-500 text-blue-500" />
                  ))}
                  <Star className="size-5 text-slate-700" />
                </div>
              </div>

              {/* Strengths */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="size-4" />
                  Key Strengths
                </h4>
                <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {mockStrengths.map((str, idx) => (
                    <li key={idx}>{str}</li>
                  ))}
                </ul>
              </div>

              {/* Areas to Improve */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="size-4" />
                  Areas to Improve
                </h4>
                <ul className="space-y-1.5 pl-5 list-disc text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {mockWeaknesses.map((weak, idx) => (
                    <li key={idx}>{weak}</li>
                  ))}
                </ul>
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
            <span>Groq API backend Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
