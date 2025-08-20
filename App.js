import React, { useState, useEffect, useRef } from 'react';
import {
  Send, Rocket, Star, TrendingUp, DollarSign, Award, Users, Building,
  Bot, ArrowLeft, Code, Globe, BookOpen, Target, Briefcase,
  Lightbulb, Shield, Heart, Leaf, Smartphone, Camera,
  Save, X, ClipboardCopy, Pencil,
  UserCircle, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';

const IStartChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [typewriterText, setTypewriterText] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editedContent, setEditedContent] = useState('');
  const [notification, setNotification] = useState(null);
  const [notificationPosition, setNotificationPosition] = useState({ x: 0, y: 0 });
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [responseAttempts, setResponseAttempts] = useState({});
  const [keywordData, setKeywordData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // API Configuration
  //const API_BASE_URL = 'http://localhost/istart_backend/api.php'; // Adjust this to your server path
  const API_BASE_URL = 'http://127.0.0.1/istart_backend/api.php';


  const welcomeText = "👋Welcome to iStart Rajasthan!";

  // Icon mapping for different keywords
  const getIconForKeyword = (keyword) => {
    const iconMap = {
      "Additional Booster": <Rocket className="w-5 h-5" />,
      "Booster": <Star className="w-5 h-5" />,
      "Performance Booster": <TrendingUp className="w-5 h-5" />,
      "Employment Booster": <Building className="w-5 h-5" />,
      "Thrust Booster": <Target className="w-5 h-5" />,
      "Investment": <DollarSign className="w-5 h-5" />,
      "AIF": <DollarSign className="w-5 h-5" />,
      "Intellectual": <Shield className="w-5 h-5" />,
      "Quality": <Award className="w-5 h-5" />,
      "Certification": <Award className="w-5 h-5" />,
      "Infrastructure": <Building className="w-5 h-5" />,
      "Networking": <Users className="w-5 h-5" />,
      "Exemptions": <Shield className="w-5 h-5" />,
      "Exposure": <Globe className="w-5 h-5" />,
      "Corporate": <Building className="w-5 h-5" />,
      "Venture": <Briefcase className="w-5 h-5" />,
      "Venture Capitalist": <DollarSign className="w-5 h-5" />,
      "Partnership": <Users className="w-5 h-5" />,
      "Talent": <Users className="w-5 h-5" />,
      "Patent": <Shield className="w-5 h-5" />,
      "Mentoring": <Users className="w-5 h-5" />,
      "Upskills": <BookOpen className="w-5 h-5" />,
      "Skills": <BookOpen className="w-5 h-5" />,
      "Ambassador program": <Users className="w-5 h-5" />,
      "Procurement": <Building className="w-5 h-5" />,
      "Evaluation": <Target className="w-5 h-5" />,
      "Nominee": <Award className="w-5 h-5" />,
      "Grant": <Award className="w-5 h-5" />,
      "Pre-seeds": <Lightbulb className="w-5 h-5" />,
      "Revenue": <DollarSign className="w-5 h-5" />,
      "eBazar": <Globe className="w-5 h-5" />,
      "Enterprise": <Briefcase className="w-5 h-5" />,
      "Annual Turnover": <TrendingUp className="w-5 h-5" />,
      "Stakeholder": <Users className="w-5 h-5" />,
      "AVGC-XR": <Camera className="w-5 h-5" />,
      "Workshops": <BookOpen className="w-5 h-5" />,
      "Robotics": <Code className="w-5 h-5" />,
      "CEO": <Users className="w-5 h-5" />,
      "Multimedia": <Camera className="w-5 h-5" />,
      "VFX": <Camera className="w-5 h-5" />,
      "Cloud": <Code className="w-5 h-5" />,
      "MSME": <Building className="w-5 h-5" />,
      "Logistics parks": <Building className="w-5 h-5" />
    };
    return iconMap[keyword] || <Lightbulb className="w-5 h-5" />;
  };

  // Fetch data from backend
  const fetchKeywordData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}?endpoint=all`);
      const data = await response.json();
      
      if (data.success) {
        const formattedData = {};
        data.data.keywords.forEach(item => {
          formattedData[item.term] = {
            icon: getIconForKeyword(item.term),
            answers: item.answers
          };
        });
        setKeywordData(formattedData);
        setError(null);
      } else {
        setError(data.message || 'Failed to fetch data');
      }
    } catch (err) {
      setError('Failed to connect to server. Please check your backend connection.');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Search for keywords
  const searchKeywords = async (query) => {
    try {
      const response = await fetch(`${API_BASE_URL}?endpoint=search&q=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (data.success && data.results.length > 0) {
        return data.results[0]; // Return the best match
      }
      return null;
    } catch (err) {
      console.error('Search Error:', err);
      return null;
    }
  };

  useEffect(() => {
    fetchKeywordData();
  }, []);

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index < welcomeText.length) {
        setTypewriterText(welcomeText.slice(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const showNotification = (message, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setNotificationPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
    setNotification(message);
    setTimeout(() => setNotification(null), 2000);
  };

  const startEdit = (index, content) => {
    setEditingIndex(index);
    setEditedContent(content);
  };

  const saveEdit = (index) => {
    const updatedMessages = [...messages];
    updatedMessages[index] = {
      ...updatedMessages[index],
      content: editedContent
    };
    setMessages(updatedMessages);
    setEditingIndex(null);
    setEditedContent('');
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditedContent('');
  };

  const handleCopy = (content, e) => {
    navigator.clipboard.writeText(content);
    showNotification('Copied!', e);
  };

  const getResponseForQuery = async (query, attemptNumber = 0) => {
    // First, try exact match from loaded data
    const queryLower = query.toLowerCase();
    
    for (const [keyword, data] of Object.entries(keywordData)) {
      if (keyword.toLowerCase().includes(queryLower) || 
          queryLower.includes(keyword.toLowerCase()) ||
          queryLower.includes(keyword.toLowerCase().replace(/\s+/g, '')) ||
          keyword.toLowerCase().replace(/\s+/g, '').includes(queryLower.replace(/\s+/g, ''))) {
        
        const answerIndex = attemptNumber % data.answers.length;
        return data.answers[answerIndex];
      }
    }

    // If no exact match, search via API
    const searchResult = await searchKeywords(query);
    if (searchResult && searchResult.answers.length > 0) {
      const answerIndex = attemptNumber % searchResult.answers.length;
      return searchResult.answers[answerIndex];
    }
    
    // Default responses for unknown queries
    const defaultResponses = [
      "I'm sorry, I don't have specific information about that topic. Could you please rephrase your question or ask about iStart Rajasthan services?",
      "Let me try to help you differently. Could you provide more context about what you're looking for regarding iStart Rajasthan?",
      "I apologize for not having the exact information you need. Please consider contacting iStart Rajasthan directly for detailed assistance."
    ];
    
    return defaultResponses[attemptNumber] || defaultResponses[0];
  };

  const handleSatisfaction = async (messageIndex, isSatisfied) => {
    const updatedMessages = [...messages];
    const originalQuery = currentQuestion;
    
    // Remove the satisfaction prompt
    updatedMessages.splice(messageIndex + 1, 1);
    
    // Add user's satisfaction response
    const satisfactionResponse = {
      type: 'user',
      content: isSatisfied ? 'Yes' : 'No',
      timestamp: new Date()
    };
    updatedMessages.push(satisfactionResponse);
    setMessages(updatedMessages);

    if (!isSatisfied) {
      const currentAttempt = responseAttempts[originalQuery] || 0;
      
      if (currentAttempt < 3) {
        setIsTyping(true);
        
        setTimeout(async () => {
          const newResponse = await getResponseForQuery(originalQuery, currentAttempt + 1);
          const newBotMessage = {
            type: 'bot',
            content: newResponse,
            timestamp: new Date(),
            showSatisfaction: true,
            questionKey: originalQuery
          };
          
          setMessages(prev => [...prev, newBotMessage]);
          setResponseAttempts(prev => ({
            ...prev,
            [originalQuery]: currentAttempt + 1
          }));
          setIsTyping(false);
        }, 1000);
      } else {
        setTimeout(() => {
          const finalMessage = {
            type: 'bot',
            content: "I apologize for not being able to provide a satisfactory answer. Please contact our support team directly for personalized assistance with your query.",
            timestamp: new Date(),
            showSatisfaction: false
          };
          setMessages(prev => [...prev, finalMessage]);
        }, 500);
      }
    }
  };

  const handleKeywordClick = async (keyword) => {
    setShowWelcome(false);
    const userMessage = {
      type: 'user',
      content: keyword,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentQuestion(keyword);
    setResponseAttempts(prev => ({ ...prev, [keyword]: 0 }));

    setTimeout(async () => {
      const response = await getResponseForQuery(keyword, 0);
      const botMessage = {
        type: 'bot',
        content: response,
        timestamp: new Date(),
        showSatisfaction: true,
        questionKey: keyword
      };
      setMessages(prev => [...prev, botMessage]);
    }, 500);
  };

  const handleBackToStart = () => {
    setShowWelcome(true);
    setMessages([]);
    setInputText('');
    setIsTyping(false);
    setCurrentQuestion('');
    setResponseAttempts({});
  };

  const handleSendMessage = async () => {
    if (inputText.trim()) {
      setShowWelcome(false);
      setIsTyping(true);

      const userMessage = {
        type: 'user',
        content: inputText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMessage]);
      const query = inputText;
      setInputText('');
      setCurrentQuestion(query);
      setResponseAttempts(prev => ({ ...prev, [query]: 0 }));

      setTimeout(async () => {
        const botResponse = await getResponseForQuery(query, 0);
        const botMessage = {
          type: 'bot',
          content: botResponse,
          timestamp: new Date(),
          showSatisfaction: true,
          questionKey: query
        };

        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Loading iStart Chatbot...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
        <div className="text-center max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={fetchKeywordData}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
      {/* Notification Popup */}
      {notification && (
        <div 
          className="fixed z-50 px-3 py-1 bg-black text-white text-sm rounded shadow-lg pointer-events-none"
          style={{
            left: `${notificationPosition.x}px`,
            top: `${notificationPosition.y}px`,
            transform: 'translateX(-50%)'
          }}
        >
          {notification}
        </div>
      )}

      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">{typewriterText}</h1>
            <div className="flex items-center gap-3">
              {!showWelcome && (
                <button 
                  className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors" 
                  onClick={handleBackToStart}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <span className="px-3 py-1 text-sm bg-white rounded shadow-sm">EN</span>
                <span className="px-3 py-1 text-sm text-gray-500 cursor-pointer hover:bg-gray-200 rounded">हि</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        {showWelcome ? (
          <div className="flex-1 p-6">
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-700 mb-6">Quick Help Topics:</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {Object.entries(keywordData).slice(0, 20).map(([keyword, data]) => (
                  <button
                    key={keyword}
                    className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm hover:shadow-md hover:bg-indigo-50 transition-all duration-200 text-left border border-gray-100"
                    onClick={() => handleKeywordClick(keyword)}
                  >
                    <div className="text-indigo-600 flex-shrink-0">
                      {data.icon}
                    </div>
                    <span className="text-sm font-medium text-gray-700 leading-tight">{keyword}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div key={index} className="mb-4">
                <div className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.type === 'bot' && (
                    <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.type === 'user' 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-white text-gray-800 shadow-sm border'
                  }`}>
                    {editingIndex === index ? (
                      <div className="space-y-2">
                        <input
                          value={editedContent}
                          onChange={(e) => setEditedContent(e.target.value)}
                          className="w-full p-2 border rounded text-gray-800"
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => saveEdit(index)} 
                            className="flex items-center gap-1 px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                          >
                            <Save size={12} /> Save
                          </button>
                          <button 
                            onClick={cancelEdit} 
                            className="flex items-center gap-1 px-2 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700"
                          >
                            <X size={12} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs opacity-70">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          <div className="flex gap-1">
                            {message.type === 'bot' && (
                              <ClipboardCopy 
                                className="w-3 h-3 cursor-pointer opacity-60 hover:opacity-100" 
                                onClick={(e) => handleCopy(message.content, e)} 
                              />
                            )}
                            {message.type === 'user' && (
                              <Pencil 
                                className="w-3 h-3 cursor-pointer opacity-60 hover:opacity-100" 
                                onClick={() => startEdit(index, message.content)} 
                              />
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {message.type === 'user' && (
                    <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserCircle className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                {/* Satisfaction Prompt */}
                {message.type === 'bot' && message.showSatisfaction && (
                  <div className="flex gap-3 mt-3">
                    <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-gray-50 border rounded-lg p-3">
                      <p className="text-sm text-gray-700 mb-3">Are you satisfied with the response?</p>
                      <div className="flex gap-2">
                        <button 
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                          onClick={() => handleSatisfaction(index, true)}
                        >
                          <CheckCircle className="w-4 h-4" />
                          Yes
                        </button>
                        <button 
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                          onClick={() => handleSatisfaction(index, false)}
                        >
                          <XCircle className="w-4 h-4" />
                          No
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3 mb-4">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border rounded-lg p-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <div className="p-4 bg-white border-t">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message here..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            />
            <button 
              onClick={handleSendMessage} 
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              disabled={!inputText.trim()}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-center text-xs text-gray-500 mt-2">
            Click on any topic above or type your question below.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IStartChatbot;