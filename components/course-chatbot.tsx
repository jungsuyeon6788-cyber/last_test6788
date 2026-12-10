"use client";

import { useEffect, useRef, useState } from "react";
import { MarkdownViewer } from "@/components/markdown-viewer";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "안녕하세요! **INU AI 교과목 도우미**입니다.\n2026-2학기 인천대학교 전체 교과목 데이터를 바탕으로 과목, 교수님, 시간표, 수강률 등을 안내해 드릴게요.",
};

const QUICK_PROMPTS = [
  "컴퓨터공학부 전공 과목 알려줘",
  "원어강의 비율이 가장 높은 단과대학은?",
  "금요일에 열리는 교양 과목 추천해줘",
];

export function CourseChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat-courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || "답변을 불러오지 못했습니다.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply!,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleNewChat = () => {
    if (isLoading) return;
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  return (
    <>
      {/* 채팅창 */}
      {isOpen && (
        <section
          aria-label="INU AI 교과목 도우미"
          className="fixed right-4 bottom-22 z-50 flex h-[520px] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6"
        >
          {/* 헤더 */}
          <div className="flex items-center justify-between bg-[#6F8EC9] px-4 py-3 text-white">
            <div>
              <h2 className="text-sm font-bold">INU AI 교과목 도우미</h2>
              <p className="text-[11px] text-amber-300">
                2026-2학기 교과목 · Gemini 3.1 Flash-Lite
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleNewChat}
                disabled={isLoading}
                className="rounded-md border border-white/25 px-2 py-1 text-[11px] font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                새 대화
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="채팅창 닫기"
                className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {/* 메시지 목록 */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                    msg.role === "user"
                      ? "bg-[#014697] text-white"
                      : "border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {msg.role === "user" ? (
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </p>
                  ) : (
                    <MarkdownViewer content={msg.content} />
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && !isLoading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-[#014697] hover:text-[#014697]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-500 shadow-xs">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#014697] [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#014697] [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#014697]" />
                  </span>
                  <span>답변을 생성하고 있습니다...</span>
                </div>
              </div>
            )}
          </div>

          {/* 입력창 */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="교과목에 대해 질문해 보세요..."
              aria-label="교과목 질문 입력"
              disabled={isLoading}
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#014697] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#014697]/15 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-lg bg-[#014697] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#01387a] disabled:cursor-not-allowed disabled:opacity-40"
            >
              전송
            </button>
          </form>
        </section>
      )}

      {/* 오른쪽 하단 고정 플로팅 아이콘 버튼 */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="AI 교과목 챗봇"
        title="AI 교과목 챗봇"
        className="fixed right-6 bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#6F8EC9] text-white shadow-lg ring-2 ring-white transition-transform hover:scale-105 hover:bg-[#5c7cb8] focus:outline-none focus:ring-4 focus:ring-[#6F8EC9]/30"
      >
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          {isOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          )}
        </svg>
      </button>
    </>
  );
}
