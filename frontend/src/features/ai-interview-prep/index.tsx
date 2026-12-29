import { Routes, Route } from "react-router-dom";
import Navbar from "../../shared/components/ai-interview-prep/Navbar";
import Home from "./Home";
import About from "./About";
import TextInterview from "./TextInterview";
import VoiceInterview from "./VoiceInterview";
import AICoach from "./ai-coach";
import QuestionBank from "./question-bank";

export default function AIInterviewPrep() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/text-interview" element={<TextInterview />} />
        <Route path="/voice-interview" element={<VoiceInterview />} />
        <Route path="/ai-coach" element={<AICoach />} />
        <Route path="/question-bank" element={<QuestionBank />} />
      </Routes>
    </div>
  );
}
