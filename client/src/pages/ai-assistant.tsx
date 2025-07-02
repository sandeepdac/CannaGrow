import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Send, Bot, User, Brain, TrendingUp, Bug, Lightbulb, Loader2, MessageSquare, Plus, History } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: any;
}

interface Conversation {
  id: number;
  title: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AIAssistant() {
  const [question, setQuestion] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [selectedGrowId, setSelectedGrowId] = useState<number | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const queryClient = useQueryClient();

  const { data: summary } = useQuery({
    queryKey: ["/api/dashboard/summary"],
  });

  // Get all conversations
  const { data: conversations = [] } = useQuery({
    queryKey: ["/api/ai-assistant/conversations"],
  });

  // Get selected conversation with messages
  const { data: conversationData } = useQuery({
    queryKey: ["/api/ai-assistant/conversations", selectedConversationId],
    enabled: !!selectedConversationId,
  });

  // Update chat history when conversation is loaded
  useEffect(() => {
    if (conversationData?.messages) {
      const formattedMessages = conversationData.messages.map((msg: any) => ({
        id: msg.id.toString(),
        role: msg.role,
        content: msg.content,
        timestamp: new Date(msg.timestamp),
        metadata: msg.metadata
      }));
      setChatHistory(formattedMessages);
    } else if (!selectedConversationId) {
      setChatHistory([]);
    }
  }, [conversationData, selectedConversationId]);

  const chatMutation = useMutation({
    mutationFn: async (question: string) => {
      const response = await fetch("/api/ai-assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          question,
          conversationId: selectedConversationId,
          createNew: !selectedConversationId
        })
      });
      return response.json();
    },
    onSuccess: (data) => {
      setQuestion("");
      // Update conversation ID if new conversation was created
      if (data.conversationId && !selectedConversationId) {
        setSelectedConversationId(data.conversationId);
      }
      // Refetch conversations and current conversation
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
      if (data.conversationId) {
        queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations", data.conversationId] });
      }
    }
  });

  const newConversationMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/ai-assistant/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "New Conversation" })
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSelectedConversationId(data.id);
      queryClient.invalidateQueries({ queryKey: ["/api/ai-assistant/conversations"] });
    }
  });

  const environmentAnalysisMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/ai-assistant/analyze-environment");
      return response.json();
    }
  });

  const harvestPredictionMutation = useMutation({
    mutationFn: async (growId: number) => {
      const response = await fetch(`/api/ai-assistant/predict-harvest/${growId}`);
      return response.json();
    }
  });

  const troubleshootMutation = useMutation({
    mutationFn: async (symptoms: string) => {
      const response = await fetch("/api/ai-assistant/troubleshoot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms })
      });
      return response.json();
    },
    onSuccess: () => {
      setSymptoms("");
    }
  });

  const handleSendMessage = () => {
    if (question.trim()) {
      chatMutation.mutate(question.trim());
    }
  };

  const handleAnalyzeEnvironment = () => {
    environmentAnalysisMutation.mutate();
  };

  const handlePredictHarvest = () => {
    if (selectedGrowId) {
      harvestPredictionMutation.mutate(selectedGrowId);
    }
  };

  const handleTroubleshoot = () => {
    if (symptoms.trim()) {
      troubleshootMutation.mutate(symptoms.trim());
    }
  };

  // New advanced AI features
  const growPlanMutation = useMutation({
    mutationFn: async ({ strain, growStage }: { strain: string; growStage: string }) => {
      const response = await fetch("/api/ai-assistant/dynamic-grow-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strain, growStage })
      });
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: data.plan,
        timestamp: new Date()
      };
      setChatHistory((prev: ChatMessage[]) => [...prev, assistantMessage]);
    }
  });

  const issuePredictionMutation = useMutation({
    mutationFn: async (growId: number) => {
      const response = await fetch(`/api/ai-assistant/predict-issues/${growId}`);
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: data.prediction,
        timestamp: new Date()
      };
      setChatHistory((prev: ChatMessage[]) => [...prev, assistantMessage]);
    }
  });

  const strainOptimizationMutation = useMutation({
    mutationFn: async (strain: string) => {
      const response = await fetch("/api/ai-assistant/strain-optimization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strain })
      });
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: data.optimization,
        timestamp: new Date()
      };
      setChatHistory((prev: ChatMessage[]) => [...prev, assistantMessage]);
    }
  });

  const handleGenerateGrowPlan = (strain: string, growStage: string) => {
    if (strain && growStage) {
      growPlanMutation.mutate({ strain, growStage });
    }
  };

  const handlePredictIssues = (growId: number) => {
    issuePredictionMutation.mutate(growId);
  };

  const handleStrainOptimization = (strain: string) => {
    if (strain) {
      strainOptimizationMutation.mutate(strain);
    }
  };

  const activeGrows = (summary as any)?.activeGrows || [];

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Bot className="w-8 h-8 mr-3 text-cannabis-500" />
            AI Cultivation Assistant
          </h1>
          <p className="text-sm text-gray-600">Get intelligent insights and recommendations for your cannabis cultivation</p>
        </div>
      </header>

      <div className="p-6">
        <Tabs defaultValue="chat" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="chat" className="flex items-center">
              <Bot className="w-4 h-4 mr-2" />
              Chat
            </TabsTrigger>
            <TabsTrigger value="environment" className="flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              Environment
            </TabsTrigger>
            <TabsTrigger value="harvest" className="flex items-center">
              <Lightbulb className="w-4 h-4 mr-2" />
              Harvest
            </TabsTrigger>
            <TabsTrigger value="troubleshoot" className="flex items-center">
              <Bug className="w-4 h-4 mr-2" />
              Troubleshoot
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Conversation History Sidebar */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm flex items-center">
                        <History className="w-4 h-4 mr-2" />
                        Conversations
                      </CardTitle>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => newConversationMutation.mutate()}
                        disabled={newConversationMutation.isPending}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {conversations.length === 0 ? (
                        <p className="text-xs text-gray-500 text-center py-4">
                          No conversations yet. Start chatting to create your first conversation!
                        </p>
                      ) : (
                        conversations.map((conversation: Conversation) => (
                          <button
                            key={conversation.id}
                            onClick={() => setSelectedConversationId(conversation.id)}
                            className={`w-full text-left p-2 rounded-lg text-xs transition-colors ${
                              selectedConversationId === conversation.id
                                ? 'bg-cannabis-100 text-cannabis-800 border border-cannabis-200'
                                : 'hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <div className="font-medium truncate">{conversation.title}</div>
                            <div className="text-gray-500 mt-1">
                              {new Date(conversation.updatedAt).toLocaleDateString()}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Main Chat Interface */}
              <div className="lg:col-span-3">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center">
                        <Brain className="w-5 h-5 mr-2 text-cannabis-500" />
                        Cannabis Cultivation Expert
                      </CardTitle>
                      {selectedConversationId && (
                        <Badge variant="secondary" className="text-xs">
                          <MessageSquare className="w-3 h-3 mr-1" />
                          Conversation Active
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Chat Messages */}
                    <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
                      {chatHistory.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Bot className="w-12 h-12 mx-auto mb-3 text-cannabis-400" />
                          <div className="space-y-3">
                            <h3 className="text-lg font-semibold text-gray-700">Advanced Cannabis AI Assistant</h3>
                            <p className="text-sm text-gray-600 max-w-md mx-auto">
                              I have complete access to your cultivation data and can provide personalized advice based on your actual grow conditions.
                            </p>
                            <div className="grid grid-cols-2 gap-4 mt-6 max-w-lg mx-auto text-xs">
                              <div className="bg-gray-50 p-3 rounded-lg text-left">
                                <h4 className="font-medium text-gray-700 mb-2">I can analyze:</h4>
                                <ul className="text-gray-600 space-y-1">
                                  <li>• Your {(summary as any)?.activeGrows?.length || 0} active grows</li>
                                  <li>• Environmental patterns & VPD</li>
                                  <li>• Plant health trends</li>
                                  <li>• Photosynthesis efficiency</li>
                                </ul>
                              </div>
                              <div className="bg-gray-50 p-3 rounded-lg text-left">
                                <h4 className="font-medium text-gray-700 mb-2">Ask me about:</h4>
                                <ul className="text-gray-600 space-y-1">
                                  <li>• Strain-specific optimization</li>
                                  <li>• Environmental fine-tuning</li>
                                  <li>• Problem diagnosis</li>
                                  <li>• Harvest timing & quality</li>
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {chatHistory.map((message) => (
                        <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-4xl rounded-lg px-4 py-3 ${
                            message.role === 'user' 
                              ? 'bg-cannabis-500 text-white' 
                              : 'bg-gray-50 border text-gray-900'
                          }`}>
                            <div className="flex items-start space-x-3">
                              {message.role === 'assistant' && (
                                <Bot className="w-5 h-5 mt-0.5 text-cannabis-500 flex-shrink-0" />
                              )}
                              {message.role === 'user' && (
                                <User className="w-5 h-5 mt-0.5 text-white flex-shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <span className={`text-xs font-medium ${
                                    message.role === 'user' ? 'text-cannabis-100' : 'text-gray-600'
                                  }`}>
                                    {message.role === 'user' ? 'You' : 'AI Assistant'}
                                  </span>
                                  <span className={`text-xs ${
                                    message.role === 'user' ? 'text-cannabis-200' : 'text-gray-400'
                                  }`}>
                                    {message.timestamp.toLocaleTimeString()}
                                  </span>
                                </div>
                                <div className="prose prose-sm max-w-none">
                                  <p className="whitespace-pre-wrap leading-relaxed m-0">{message.content}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {chatMutation.isPending && (
                        <div className="flex justify-start">
                          <div className="bg-gray-50 border rounded-lg px-4 py-3">
                            <div className="flex items-start space-x-3">
                              <Bot className="w-5 h-5 mt-0.5 text-cannabis-500 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs font-medium text-gray-600">AI Assistant</span>
                                </div>
                                <div className="flex items-center">
                                  <div className="animate-pulse text-gray-600">
                                    <span className="inline-block w-2 h-2 bg-cannabis-500 rounded-full mr-1 animate-bounce"></span>
                                    <span className="inline-block w-2 h-2 bg-cannabis-500 rounded-full mr-1 animate-bounce" style={{animationDelay: '0.1s'}}></span>
                                    <span className="inline-block w-2 h-2 bg-cannabis-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                                  </div>
                                  <span className="text-sm text-gray-600 ml-2">Analyzing your cultivation data...</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Enhanced Chat Input */}
                    <div className="space-y-3">
                      {selectedConversationId && (
                        <div className="flex items-center text-xs text-gray-500">
                          <MessageSquare className="w-3 h-3 mr-1" />
                          Continuing conversation - all context is preserved
                        </div>
                      )}
                      <div className="flex space-x-2">
                        <Input
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder="Ask me anything about your cultivation setup, strains, environmental conditions, or growing techniques..."
                          onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                          disabled={chatMutation.isPending}
                          className="flex-1"
                        />
                        <Button 
                          onClick={handleSendMessage}
                          disabled={!question.trim() || chatMutation.isPending}
                          className="cannabis-gradient text-white"
                        >
                          {chatMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="environment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Environmental Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  Get AI-powered analysis of your current environmental conditions and recommendations for optimization.
                </p>
                
                <Button 
                  onClick={handleAnalyzeEnvironment}
                  disabled={environmentAnalysisMutation.isPending}
                  className="cannabis-gradient text-white w-full"
                >
                  {environmentAnalysisMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <TrendingUp className="w-4 h-4 mr-2" />
                  )}
                  Analyze Current Environment
                </Button>

                {environmentAnalysisMutation.data && (
                  <Card className="mt-4">
                    <CardContent className="pt-6">
                      <div className="flex items-start space-x-3">
                        <Bot className="w-5 h-5 mt-1 text-cannabis-500" />
                        <div className="flex-1">
                          <h4 className="font-medium mb-2">Environmental Analysis Results</h4>
                          <p className="whitespace-pre-wrap text-gray-700">
                            {environmentAnalysisMutation.data.analysis}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="harvest" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Harvest Prediction</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  Get AI predictions for optimal harvest timing based on your grow data and plant observations.
                </p>

                {activeGrows.length > 0 ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select a grow for harvest prediction:</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {activeGrows.map((grow: any) => (
                          <Card 
                            key={grow.id} 
                            className={`cursor-pointer transition-colors ${
                              selectedGrowId === grow.id 
                                ? 'border-cannabis-500 bg-cannabis-50' 
                                : 'hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedGrowId(grow.id)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium">{grow.name}</h4>
                                  <p className="text-sm text-gray-600">{grow.strain} - {grow.stage}</p>
                                  <Badge variant="secondary" className="mt-1">
                                    {grow.plantCount} plants
                                  </Badge>
                                </div>
                                {selectedGrowId === grow.id && (
                                  <div className="w-4 h-4 bg-cannabis-500 rounded-full"></div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>

                    <Button 
                      onClick={handlePredictHarvest}
                      disabled={!selectedGrowId || harvestPredictionMutation.isPending}
                      className="cannabis-gradient text-white w-full"
                    >
                      {harvestPredictionMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Lightbulb className="w-4 h-4 mr-2" />
                      )}
                      Predict Harvest Timing
                    </Button>
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No active grows available for harvest prediction.
                  </p>
                )}

                {harvestPredictionMutation.data && (
                  <Card className="mt-4">
                    <CardContent className="pt-6">
                      <div className="flex items-start space-x-3">
                        <Bot className="w-5 h-5 mt-1 text-cannabis-500" />
                        <div className="flex-1">
                          <h4 className="font-medium mb-2">Harvest Prediction Results</h4>
                          <p className="whitespace-pre-wrap text-gray-700">
                            {harvestPredictionMutation.data.prediction}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="troubleshoot" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Plant Health Troubleshooting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  Describe any plant health issues or symptoms you're observing, and get AI-powered diagnostic advice.
                </p>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Describe the symptoms or issues:</label>
                  <Textarea
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="E.g., leaves turning yellow, brown spots appearing, stunted growth, etc."
                    rows={4}
                  />
                </div>

                <Button 
                  onClick={handleTroubleshoot}
                  disabled={!symptoms.trim() || troubleshootMutation.isPending}
                  className="cannabis-gradient text-white w-full"
                >
                  {troubleshootMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Bug className="w-4 h-4 mr-2" />
                  )}
                  Get Troubleshooting Advice
                </Button>

                {troubleshootMutation.data && (
                  <Card className="mt-4">
                    <CardContent className="pt-6">
                      <div className="flex items-start space-x-3">
                        <Bot className="w-5 h-5 mt-1 text-cannabis-500" />
                        <div className="flex-1">
                          <h4 className="font-medium mb-2">Troubleshooting Results</h4>
                          <p className="whitespace-pre-wrap text-gray-700">
                            {troubleshootMutation.data.advice}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}