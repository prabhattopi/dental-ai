import { useState, useRef, useEffect} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, ArrowLeft, Loader2, ArrowDown } from 'lucide-react';
import api from '../api/axios';

interface ChatMessage {
  id: string;
  message: string;
  response: string;
  createdAt: string;
}

export default function ChatInterface() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  
  // We use a ref for the SCROLLABLE CONTAINER, not just a dummy bottom div
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // State to track if we should auto-scroll
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const queryClient = useQueryClient();

  const { data: patientData } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => api.get(`/patients/${id}`),
    enabled: !!id,
  });

  const { data: chatData, isLoading } = useQuery({
    queryKey: ['chats', id],
    queryFn: () => api.get(`/chats/${id}`),
    enabled: !!id,
    refetchInterval: 5000, // Polling every 5 seconds
  });

  const mutation = useMutation({
    mutationFn: (msg: string) => api.post('/chats', { patientId: id, message: msg }),
    onSuccess: () => {
      setInput('');
      queryClient.invalidateQueries({ queryKey: ['chats', id] });
      // FORCE scroll to bottom when user sends a message
      setShouldAutoScroll(true);
      scrollToBottom(); 
    },
  });

  // --- SMART SCROLL LOGIC ---

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
      setShouldAutoScroll(true);
      setShowScrollButton(false);
    }
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    
    // Check distance from bottom (allow 50px buffer)
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;

    setShouldAutoScroll(isNearBottom);
    setShowScrollButton(!isNearBottom);
  };

  // Effect: Auto-scroll ONLY if the user was already near the bottom
  useEffect(() => {
    if (shouldAutoScroll) {
      scrollToBottom();
    }
  }, [chatData]); // Runs when new data arrives

  if (isLoading) return <div className="flex h-full items-center justify-center text-slate-400">Loading history...</div>;

  const patient = patientData?.data?.data?.patient;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 px-6 flex justify-between items-center text-white shadow-md z-10 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="font-bold text-lg leading-tight">{patient?.name || 'Patient'}</h2>
            <div className="flex items-center gap-2 text-blue-100 text-xs opacity-90">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Gemini AI Connected
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area - Scrollable Container */}
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 scroll-smooth"
      >
        {chatData?.data?.data?.chats.map((chat: ChatMessage) => (
          <div key={chat.id} className="space-y-4 max-w-4xl mx-auto">
            {/* User Message */}
            <div className="flex justify-end gap-3">
              <div className="bg-blue-600 text-white px-5 py-3 rounded-2xl rounded-tr-none shadow-md max-w-[75%]">
                <p className="text-sm leading-relaxed">{chat.message}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 border border-blue-200 shrink-0">
                <User size={14} />
              </div>
            </div>
            
            {/* AI Response */}
            <div className="flex justify-start gap-3">
              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 border border-indigo-200 shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-white text-slate-700 px-6 py-4 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 max-w-[85%] prose prose-sm prose-blue">
                <ReactMarkdown>{chat.response}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        
        {/* Loading Bubble */}
        {mutation.isPending && (
           <div className="flex justify-start gap-3 max-w-4xl mx-auto">
             <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center"><Bot size={16}/></div>
             <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100">
               <div className="flex gap-1">
                 <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                 <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
               </div>
             </div>
           </div>
        )}
      </div>

      {/* "Scroll to Bottom" Floating Button */}
      {showScrollButton && (
        <button 
          onClick={scrollToBottom}
          className="absolute bottom-24 right-8 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-all animate-bounce z-20"
        >
          <ArrowDown size={20} />
        </button>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100 shrink-0">
        <form 
          className="max-w-4xl mx-auto relative flex items-center gap-3"
          onSubmit={(e) => { 
            e.preventDefault(); 
            if (input.trim()) mutation.mutate(input); 
          }}
        >
          <input 
            className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-6 py-4 pr-12 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all shadow-inner"
            placeholder="Ask anything about this patient's history or treatment..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={mutation.isPending}
          />
          <button 
            type="submit" 
            disabled={mutation.isPending || !input.trim()}
            className="absolute right-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all shadow-md hover:scale-105"
          >
            {mutation.isPending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
}