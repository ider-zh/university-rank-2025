
'use client'
import React, { useState, useRef, useEffect } from 'react';
import { cn } from '~/lib/utils';
import { Button } from '~/components/ui/button';
import DOMPurify from 'dompurify';

interface Props {
  description: string;
}


const UniversityDescription: React.FC<Props> = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkClamping = () => {
      if (contentRef.current) {
        // After the initial render, check if the content is taller than its container
        setIsClamped(contentRef.current.scrollHeight > contentRef.current.clientHeight);
      }
    };

    if (!description) return;

    // A brief delay is needed to allow the DOM to render before checking dimensions.
    const timer = setTimeout(checkClamping, 50);

    window.addEventListener('resize', checkClamping);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkClamping);
    };
  }, [description, isExpanded]);

  if (!description) {
    return null;
  }
  // const textWithBreaks = description.replace(/\n+/g, '<br>');
  const sanitizedDescription = DOMPurify.sanitize(description);
  // const sanitizedDescription = description;
  // console.log(description)

  return (
    <div>
      <div
        ref={contentRef}
        className={cn(
          "text-[12px] prose prose-sm sm:prose-base max-w-none text-muted-foreground transition-all duration-300",
          !isExpanded && "line-clamp-[10] "
        )}
        // style={{ whiteSpace: 'pre-wrap' }}
        dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
      />

      {(isClamped || isExpanded) && (
        <Button
          variant="link"
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-0 text-[12px]"
        >
          {isExpanded ? 'Show less' : 'Show more'}
        </Button>
      )}
    </div>
  );
};

export default UniversityDescription;
