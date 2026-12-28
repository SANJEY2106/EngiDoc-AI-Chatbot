import { useEffect, useRef } from 'react';
import { EmptyState } from './EmptyState';
import { MessageBubble } from './MessageBubble';
import { LoadingIndicator } from './LoadingIndicator';
import './MessageList.css';

export function MessageList({
  messages,
  isGenerating,
  documentCount,
  onSelectPrompt,
  onOpenSource,
}) {
  const bottomRef = useRef(null);
  const prevStateRef = useRef({ count: messages.length, generating: isGenerating });

  useEffect(() => {
    const prev = prevStateRef.current;
    const addedMessage = messages.length > prev.count;
    const startedGenerating = isGenerating && !prev.generating;

    prevStateRef.current = { count: messages.length, generating: isGenerating };

    if (addedMessage || startedGenerating) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isGenerating]);

  return (
    <main
      id="chat-message-stream"
      className="message-list-scroll"
      aria-label="Conversation messages"
    >
      {messages.length === 0 && !isGenerating ? (
        <EmptyState
          onSelectPrompt={onSelectPrompt}
          documentCount={documentCount}
        />
      ) : (
        <div className="message-list-inner">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onOpenSource={onOpenSource}
            />
          ))}

          {isGenerating && <LoadingIndicator />}
          <div ref={bottomRef} className="message-list-end" aria-hidden="true" />
        </div>
      )}
    </main>
  );
}
