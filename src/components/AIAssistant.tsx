import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { subjects } from '../data';

interface AIAssistantProps {
  onNavigate: (subjectId: string, lessonId: string) => void;
  onNavigateSubject: (subjectId: string) => void;
}

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface QuickLink {
  type: 'subject' | 'lesson';
  label: string;
  subjectId: string;
  lessonId?: string;
}

interface VideoRecommendation {
  title: string;
  url: string;
  description: string;
}

function getBestYouTubeSearchQuery(query: string): string {
  const normalized = normalizeText(query);
  const keywords = normalized.split(' ').filter(Boolean);
  const subjectIds = getSubjectIdsFromQuery(query);

  const hasRelation = keywords.some((word) =>
    ['علاقة', 'relation', 'relationship', 'ترابط', 'ربط', 'صلة', 'ارتباط'].some((term) => word.includes(term)),
  );

  const hasEconomics = subjectIds.includes('economics') || keywords.some((word) =>
    ['اقتصاد', 'economic', 'GDP', 'مال', 'أموال', 'نمو', 'سوق', 'تضخم', 'عرض', 'طلب', 'بطالة'].some((term) => word.includes(term)),
  );
  const hasMarketing = subjectIds.includes('marketing') || keywords.some((word) =>
    ['تسويق', 'marketing', 'براند', 'علامة', 'مبيعات', 'إقناع', 'سوق', 'عميل'].some((term) => word.includes(term)),
  );
  const hasAnatomy = subjectIds.includes('anatomy') || keywords.some((word) =>
    ['تشريح', 'جسم', 'عضلات', 'عظام', 'قلب', 'دماغ', 'رئة', 'هضم', 'أعصاب', 'خلية', 'نسيج'].some((term) => word.includes(term)),
  );

  if (hasEconomics && hasMarketing && hasRelation) {
    return 'أفضل فيديو يشرح علاقة الاقتصاد بالتسويق باللغة العربية';
  }

  if (hasEconomics && hasMarketing) {
    return 'أفضل فيديو يشرح العلاقة بين الاقتصاد والتسويق باللغة العربية';
  }

  if (hasAnatomy) {
    const anatomyTopic = keywords.find((word) =>
      ['عضلات', 'عظام', 'قلب', 'دماغ', 'رئة', 'هضم', 'أعصاب', 'تشريح', 'جسم', 'حلقة', 'نسيج'].some((topic) => word.includes(topic)),
    );
    return anatomyTopic
      ? `أفضل فيديو تشريح عن ${anatomyTopic} باللغة العربية`
      : 'أفضل فيديو تشريح بشري باللغة العربية للمبتدئين';
  }

  if (hasMarketing) {
    const marketingTopic = keywords.find((word) =>
      ['تسويق', 'براند', 'علامة', 'مبيعات', 'إقناع', 'سوق', 'عميل', 'حملة'].some((topic) => word.includes(topic)),
    );
    return marketingTopic
      ? `أفضل فيديو تسويق عن ${marketingTopic} باللغة العربية`
      : 'أفضل فيديو تسويق باللغة العربية للمبتدئين';
  }

  if (hasEconomics) {
    const economicsTopic = keywords.find((word) =>
      ['اقتصاد', 'تضخم', 'GDP', 'نمو', 'مال', 'أموال', 'سوق', 'عرض', 'طلب', 'بطالة'].some((topic) => word.includes(topic)),
    );
    return economicsTopic
      ? `أفضل فيديو اقتصاد عن ${economicsTopic} باللغة العربية`
      : 'أفضل فيديو اقتصاد باللغة العربية للمبتدئين';
  }

  return 'أفضل فيديو تعليمي باللغة العربية لهذا الموضوع';
}

function makeYouTubeSearchLink(query: string): VideoRecommendation {
  const search = getBestYouTubeSearchQuery(query);
  return {
    title: `أفضل بحث على يوتيوب: ${search}`,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(search)}`,
    description: 'بحث محسّن في يوتيوب للحصول على فيديوهات تعليمية مناسبة وسهلة العثور عليها.',
  };
}

const suggestions = [
  'ما هو الاتزان الداخلي؟',
  'كيف يعمل القلب؟',
  'مبادئ الإقناع السبعة',
  'ما هو التضخم؟',
  'كيف تبنى العلامة التجارية؟',
  'ما هي الميزة المقارنة؟',
  'أنواع العضلات في الجسم',
  'كيف يعمل الدماغ؟',
];

const subjectKeywords: Record<string, string[]> = {
  anatomy: [
    'تشريح',
    'جسم',
    'عضو',
    'عظام',
    'عضلات',
    'دماغ',
    'قلب',
    'رئة',
    'دم',
    'أعصاب',
    'جهاز',
    'وظائف',
    'خلايا',
    'نسيج',
    'أمعاء',
    'هضم',
    'عظامك',
    'اتزان داخلي',
    'homeostasis',
  ],
  marketing: [
    'تسويق',
    'إقناع',
    'علامة تجارية',
    'مبيعات',
    'مستهلك',
    'اعلان',
    'دعاية',
    'براند',
    'قناعة',
    'نفوذ',
    'سيالديني',
    'خطة تسويقية',
    'الإقناع',
    'سوق',
    'عرض',
    'طلب',
  ],
  economics: [
    'اقتصاد',
    'تضخم',
    'الناتج المحلي',
    'GDP',
    'رأس المال',
    'سعر الفائدة',
    'بطالة',
    'سياسة نقدية',
    'سياسة مالية',
    'عرض وطلب',
    'عرض الطلب',
    'سوق حر',
    'أموال',
    'مال',
    'نمو اقتصادي',
    'دين',
    'أموال',
  ],
};

function normalizeText(text: string) {
  return text
    .toLowerCase()
    .replace(/[إأآ]/g, 'ا')
    .replace(/[يى]/g, 'ي')
    .replace(/[ة]/g, 'ه')
    .replace(/[^a-z0-9\u0600-\u06FF ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeAssistantContent(text: string) {
  return text
    .replace(/^\s*\.+\s*/gm, '')
    .replace(/^\s*(حسنًا|حسناً|دعني أفكر|دعني أظن|أعتقد|أرى|سأفكر|سأحاول|دعني أجيب)[^\n]*\n?/gim, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderAssistantContent(content: string) {
  const urlSplitRegex = /(https?:\/\/[^\s]+)/g;
  const urlMatchRegex = /^https?:\/\/[^\s]+$/;

  return content.split('\n').map((line, lineIndex) => (
    <p key={lineIndex} className={lineIndex > 0 ? 'mt-2' : ''}>
      {line.split(urlSplitRegex).map((segment, segmentIndex) =>
        urlMatchRegex.test(segment) ? (
          <a
            key={segmentIndex}
            href={segment}
            target="_blank"
            rel="noreferrer noopener"
            className="text-teal-300 underline decoration-teal-300 hover:text-teal-100"
          >
            {segment}
          </a>
        ) : (
          <span key={segmentIndex}>{segment}</span>
        ),
      )}
    </p>
  ));
}

function getSubjectIdsFromQuery(query: string) {
  const normalizedQuery = normalizeText(query);
  const scores = subjects.map((subject) => ({
    id: subject.id,
    score: subjectKeywords[subject.id].reduce(
      (sum, keyword) => sum + (normalizedQuery.includes(normalizeText(keyword)) ? 1 : 0),
      0,
    ),
  }));

  return scores.filter((item) => item.score > 0).sort((a, b) => b.score - a.score).map((item) => item.id);
}

function getLessonLinksForSubject(subjectId: string, query: string): QuickLink[] {
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) return [];

  const queryTokens = normalizeText(query).split(' ').filter(Boolean);

  const scoredLessons = subject.lessons.map((lesson) => {
    const text = normalizeText(`${lesson.title} ${lesson.subtitle}`);
    const score = queryTokens.reduce((sum, token) => (text.includes(token) ? sum + 1 : sum), 0);
    return { lesson, score };
  });

  const matchingLessons = scoredLessons
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => ({
      type: 'lesson' as const,
      subjectId,
      lessonId: item.lesson.id,
      label: item.lesson.title,
    }));

  if (matchingLessons.length > 0) {
    return matchingLessons;
  }

  return subject.lessons.slice(0, 2).map((lesson) => ({
    type: 'lesson' as const,
    subjectId,
    lessonId: lesson.id,
    label: lesson.title,
  }));
}

function isVideoQuery(query: string) {
  return /(فيديو|يوتيوب|مشاهدة|رابط|YouTube|clip|video|رابط فيديو)/i.test(query);
}

const videoRecommendationsBySubject: Record<string, VideoRecommendation[]> = {
  anatomy: [
    {
      title: 'التشريح البشري: الجهاز العضلي والعظمي',
      url: 'https://www.youtube.com/watch?v=F9UGk-bjPqo',
      description: 'دليل واضح ومبسط عن الجهاز العضلي والعظمي.',
    },
    {
      title: 'شرح تشريح القلب والدورة الدموية',
      url: 'https://www.youtube.com/watch?v=NLXSj9fiPLw',
      description: 'مقطع تعليمي موثوق يشرح بنية القلب ووظيفته.',
    },
  ],
  marketing: [
    {
      title: 'أساسيات التسويق الرقمي',
      url: 'https://www.youtube.com/watch?v=R7vA0nO6GHE',
      description: 'شرح مبسط لأساسيات التسويق الرقمي واستراتيجياته.',
    },
    {
      title: 'كيف تبني علامة تجارية قوية',
      url: 'https://www.youtube.com/watch?v=7bmsA3i4UQo',
      description: 'أفضل الممارسات لبناء علامة تجارية مؤثرة.',
    },
  ],
  economics: [
    {
      title: 'مقدمة في علم الاقتصاد',
      url: 'https://www.youtube.com/watch?v=c4E3uigg4U4',
      description: 'أساسيات العرض والطلب والنمو الاقتصادي.',
    },
    {
      title: 'التضخم والسياسة النقدية ببساطة',
      url: 'https://www.youtube.com/watch?v=gwxD3MVKXbw',
      description: 'شرح مبسط للتضخم وأدوات البنك المركزي.',
    },
  ],
};

function getVideoRecommendationsForQuery(query: string): VideoRecommendation[] {
  if (!isVideoQuery(query)) {
    return [];
  }

  const fallback: VideoRecommendation[] = [makeYouTubeSearchLink(query)];
  const subjectIds = getSubjectIdsFromQuery(query);
  if (subjectIds.length === 0) {
    return fallback;
  }

  const curatedVideos = subjectIds
    .flatMap((subjectId) => videoRecommendationsBySubject[subjectId] || [])
    .slice(0, 2);

  return [...curatedVideos, makeYouTubeSearchLink(query)];
}

function getQuickLinksForQuery(query: string): QuickLink[] {
  const subjectIds = getSubjectIdsFromQuery(query);

  if (subjectIds.length === 0) {
    return [];
  }

  return subjectIds.slice(0, 2).flatMap((subjectId) => {
    const subject = subjects.find((s) => s.id === subjectId);
    if (!subject) return [];

    return [
      {
        type: 'subject' as const,
        subjectId,
        label: `عرض ${subject.title}`,
      },
      ...getLessonLinksForSubject(subjectId, query),
    ];
  });
}

export function AIAssistant({ onNavigate, onNavigateSubject }: AIAssistantProps) {
  const totalLessons = subjects.reduce((acc, subject) => acc + subject.lessons.length, 0);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: 'مرحبًا! أنا مساعدك الذكي في أكاديمية المعرفة. اطرح أي سؤال عن التشريح أو التسويق أو الاقتصاد، وسأبحث لك في الدروس وأجد الإجابة المناسبة.',
        },
      ]);
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [recommendedVideos, setRecommendedVideos] = useState<VideoRecommendation[]>([]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    setIsSearching(true);

    const fallbackVideos = getVideoRecommendationsForQuery(query);
    const userMessage: Message = { role: 'user', content: query };
    setMessages((prev) => [...prev, userMessage]);
    setQuickLinks([]);
    setRecommendedVideos(fallbackVideos);

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);

      const response = await fetch('/api/openrouter-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'أنت مساعد دراسي ودود ومتخصص. تحدث دائمًا باللغة العربية فقط. ركّز إجاباتك على الدروس الموجودة في الكتالوج واذكر إذا كان لديك درس مناسب من أحد المواضيع (التشريح، التسويق، الاقتصاد). لا تكتب أي جملة تحليلية أو داخلية، ولا تشرح طريقة تفكيرك. لا تبدأ الرد بعبارات مثل "حسنًا دعني أفكر" أو "أعتقد" أو "سأفكر". إذا كنت ستذكر رابط يوتيوب، فيجب أن يكون رابطًا صالحًا وحقيقيًا. إذا لم تكن متأكدًا من صحته، فلا تذكر الرابط.',
            },
            { role: 'user', content: query },
          ],
          max_tokens: 450,
          temperature: 0.5,
          top_p: 1,
        }),
      });
      window.clearTimeout(timeoutId);

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'فشل تحميل الرد من الخادم.');
      }

      const assistantText =
        data.choices?.[0]?.message?.content ||
        data.choices?.[0]?.text ||
        data.choices?.[0]?.output?.[0]?.content ||
        '';
      const assistantContent = sanitizeAssistantContent(
        assistantText ||
          (fallbackVideos.length > 0
            ? 'إليك بحثًا محسّنًا في يوتيوب للوصول إلى أفضل فيديوهات هذا الموضوع.'
            : 'لم أتمكن من الحصول على رد من المساعد.'),
      );

      const assistantMessage: Message = {
        role: 'assistant',
        content: assistantContent,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      const links = getQuickLinksForQuery(query);
      setQuickLinks(links);
      setRecommendedVideos(fallbackVideos);
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const message = isTimeout
        ? 'انتهى وقت الانتظار، حاول مرة أخرى أو استخدم الاقتراحات أدناه.'
        : err instanceof Error
        ? err.message
        : 'حدث خطأ غير متوقع.';

      const assistantMessage: Message = {
        role: 'assistant',
        content: fallbackVideos.length > 0
          ? 'تعذّر الاتصال بالمساعد، لذا عرضت لك بحثًا محسّنًا في يوتيوب لهذا الموضوع.'
          : `عذراً، ${message}`,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setRecommendedVideos(fallbackVideos);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isSearching) {
      handleSearch(input.trim());
      setInput('');
    }
  };

  const handleSuggestion = (suggestion: string) => {
    handleSearch(suggestion);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className={`fixed bottom-6 left-6 z-40 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-600 px-5 py-3.5 text-sm font-bold text-white shadow-2xl transition-all hover:scale-105 ${
          open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <Bot className="h-5 w-5" />
        <span className="hidden sm:inline">اسأل المساعد</span>
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-teal-400" />
        </span>
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-end sm:items-center sm:justify-center sm:p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setOpen(false)}
          />

          {/* Chat container */}
          <div className="relative flex h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl border border-slate-700/50 bg-ink-800 shadow-2xl animate-scale-in sm:h-[700px] sm:max-w-md sm:rounded-3xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-700/50 bg-gradient-to-r from-teal-500/10 to-blue-500/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg">
                  <Bot className="h-5 w-5 text-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-teal-400 border-2 border-ink-800" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">مساعد المعرفة</h3>
                  <p className="text-xs text-teal-400">متصل — يبحث في {totalLessons} درسًا</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-700/50 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[85%] ${msg.role === 'user' ? '' : 'space-y-3'}`}>
                    {/* Message bubble */}
                    <div
                      className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white'
                          : 'bg-slate-800/80 text-slate-300 border border-slate-700/30'
                      }`}
                    >
                      {renderAssistantContent(msg.content)}
                    </div>

                  </div>
                </div>
              ))}

              {quickLinks.length > 0 && (
                <div className="rounded-3xl border border-slate-700/50 bg-slate-900/90 p-4 shadow-lg">
                  <div className="mb-3 text-xs uppercase tracking-wider text-slate-400">
                    اقتراحات سريعة للدروس
                  </div>
                  <div className="grid gap-2">
                    {quickLinks.map((link, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          if (link.type === 'lesson' && link.lessonId) {
                            onNavigate(link.subjectId, link.lessonId);
                          } else {
                            onNavigateSubject(link.subjectId);
                          }
                          setOpen(false);
                        }}
                        className="w-full rounded-2xl border border-slate-700/60 bg-slate-800/90 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-teal-500/50 hover:bg-slate-700/70"
                      >
                        <div className="font-semibold text-slate-100">{link.label}</div>
                        <div className="text-xs text-slate-500">
                          {link.type === 'lesson' ? 'درس متعلق' : 'عرض الموضوع'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {recommendedVideos.length > 0 && (
                <div className="rounded-3xl border border-slate-700/50 bg-slate-900/90 p-4 shadow-lg">
                  <div className="mb-3 text-xs uppercase tracking-wider text-slate-400">
                    فيديوهات موثوقة
                  </div>
                  <div className="grid gap-3">
                    {recommendedVideos.map((video, index) => (
                      <a
                        key={index}
                        href={video.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="block rounded-2xl border border-slate-700/60 bg-slate-800/90 px-4 py-3 text-sm text-slate-200 transition hover:border-teal-500/50 hover:bg-slate-700/70"
                      >
                        <div className="font-semibold text-slate-100">{video.title}</div>
                        <div className="mt-1 text-xs text-slate-500">{video.description}</div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading indicator */}
              {isSearching && (
                <div className="flex justify-end">
                  <div className="flex items-center gap-2 rounded-2xl bg-slate-800/80 border border-slate-700/30 px-4 py-3">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-teal-400" style={{ animationDelay: '0s' }} />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-teal-400" style={{ animationDelay: '0.15s' }} />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-teal-400" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Suggestions (only show after first assistant message) */}
              {messages.length === 1 && !isSearching && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    جرّب هذه الأسئلة:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => handleSuggestion(s)}
                        className="rounded-full border border-slate-700/40 bg-slate-800/40 px-3 py-1.5 text-xs text-slate-300 transition hover:border-teal-500/30 hover:bg-slate-700/50 hover:text-teal-300"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="border-t border-slate-700/50 p-3">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="اكتب سؤالك هنا..."
                  className="flex-1 rounded-xl border border-slate-700/50 bg-slate-800/50 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-teal-500/40"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSearching}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-lg transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
