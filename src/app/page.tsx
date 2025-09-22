'use client';

import { useState, useEffect, useRef } from 'react';
import { Bot, Loader2, Mic, MicOff, Square, User, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { getAiResponse } from './actions';
import { ChatBubble } from '@/components/chat-bubble';
import { useToast } from "@/hooks/use-toast";

type ConversationStatus = 'idle' | 'listening' | 'processing' | 'speaking';
type ConversationTurn = {
  speaker: 'user' | 'ai';
  text: string;
};

export default function Home() {
  const [status, setStatus] = useState<ConversationStatus>('idle');
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        variant: "destructive",
        title: "Browser Not Supported",
        description: "Your browser does not support the Web Speech API. Please try Chrome or Safari.",
      });
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setStatus('listening');
      setCurrentTranscript('');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }
      setCurrentTranscript(finalTranscript || interimTranscript);
    };

    recognition.onend = () => {
      if (status === 'listening') {
        setStatus('idle');
      }
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'no-speech') {
            toast({ title: "No speech detected", description: "Please try speaking again." });
        } else {
            toast({ variant: "destructive", title: "An error occurred", description: "Could not process your speech." });
        }
        setStatus('idle');
    };

    recognitionRef.current = recognition;

    if (conversation.length === 0) {
      setConversation([{ speaker: 'ai', text: "Hello! I'm Sohan. You can ask me anything about my professional background." }]);
    }
  }, [toast, status]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [conversation, currentTranscript]);


  const processTranscript = async (transcript: string) => {
    if (!transcript.trim()) return;

    setStatus('processing');
    setConversation(prev => [...prev, { speaker: 'user', text: transcript }]);
    setCurrentTranscript('');

    const aiResponse = await getAiResponse(transcript);
    setConversation(prev => [...prev, { speaker: 'ai', text: aiResponse }]);
    speak(aiResponse);
  };

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;
    
    utterance.onstart = () => setStatus('speaking');
    utterance.onend = () => setStatus('idle');
    utterance.onerror = (e) => {
      console.error("Speech synthesis error", e);
      setStatus('idle');
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const handleMicClick = () => {
    if (!recognitionRef.current) return;
    
    if (status === 'listening') {
      recognitionRef.current.stop();
      processTranscript(currentTranscript);
    } else if (status === 'idle') {
      recognitionRef.current.start();
    }
  };

  const handleEndConversation = () => {
    if (recognitionRef.current && status === 'listening') {
      recognitionRef.current.abort();
    }
    if (window.speechSynthesis && status === 'speaking') {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setCurrentTranscript('');
  };

  const getStatusIndicator = () => {
    switch (status) {
      case 'listening':
        return <><Mic className="size-6 mr-2 animate-pulse" /> Listening...</>;
      case 'processing':
        return <><Loader2 className="size-6 mr-2 animate-spin" /> Processing...</>;
      case 'speaking':
        return <><Volume2 className="size-6 mr-2 animate-pulse" /> Speaking...</>;
      default:
        return 'Tap the mic to start';
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col p-[10px]">
      <Card className="w-full flex-1 flex flex-col shadow-2xl shadow-primary/10">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-2">
            <Bot className="size-8 text-primary" />
            <CardTitle className="font-headline text-3xl">Sohanware</CardTitle>
          </div>
          <CardDescription>A casual conversational AI voice bot</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full w-full pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {conversation.map((turn, index) => (
                <ChatBubble key={index} speaker={turn.speaker} text={turn.text} />
              ))}
              {currentTranscript && (
                <div className="flex items-start gap-3 w-full justify-end">
                   <div className="p-3 rounded-lg max-w-[80%] bg-primary/80 text-primary-foreground opacity-70">
                      <p className="text-sm">{currentTranscript}</p>
                   </div>
                    <div className="flex-shrink-0 size-8 rounded-full bg-accent flex items-center justify-center">
                      <User className="size-5 text-accent-foreground" />
                    </div>
                </div>
              )}
               {(status === 'processing' || status === 'speaking') &&
                <div className="flex items-start gap-3 w-full">
                  <div className="flex-shrink-0 size-8 rounded-full bg-muted flex items-center justify-center">
                    <Bot className="size-5 text-muted-foreground animate-pulse" />
                  </div>
                </div>
              }
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="flex-col gap-4 pt-6">
          <div className="h-6 text-sm text-muted-foreground flex items-center">
            {getStatusIndicator()}
          </div>
          <div className="flex items-center gap-4">
             <Button
                size="lg"
                className={cn(
                  "w-20 h-20 rounded-full shadow-lg transition-all duration-300",
                  status === 'listening' ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary hover:bg-primary/90 text-primary-foreground',
                  status === 'processing' || status === 'speaking' ? 'opacity-50 cursor-not-allowed' : ''
                )}
                onClick={handleMicClick}
                disabled={!isSupported || status === 'processing' || status === 'speaking'}
              >
                {status === 'listening' ? <MicOff className="size-8" /> : <Mic className="size-8" />}
              </Button>
              {status !== 'idle' && (
                 <Button variant="outline" size="icon" onClick={handleEndConversation} className="rounded-full w-12 h-12" aria-label="End conversation">
                    <Square className="size-5"/>
                 </Button>
              )}
          </div>
        </CardFooter>
      </Card>
    </main>
  );
}

