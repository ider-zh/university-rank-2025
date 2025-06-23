
'use client'
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '~/components/ui/button';
import { cn } from '~/lib/utils';
import * as _ from 'radashi'

interface Props {
  info: { key: string; value: string }[];
}

const InfoBox: React.FC<Props> = ({ info }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const contentRef = useRef<HTMLDListElement>(null);

  useEffect(() => {
    const checkClamping = () => {
      if (contentRef.current) {
        // After the content renders, check if it's taller than the container
        setIsClamped(contentRef.current.scrollHeight > contentRef.current.clientHeight);
      }
    };

    // A brief delay allows the DOM to render before checking dimensions
    const timer = setTimeout(checkClamping, 50);

    window.addEventListener('resize', checkClamping);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkClamping);
    };
  }, [info, isExpanded]);

  return (
    <div>
      <div className="relative">
        <dl
          ref={contentRef}
          className={cn(
            'grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm transition-all duration-300',
            !isExpanded && 'max-h-68 overflow-hidden'
          )}
        >
          {info.map((item, index) => (
            <div key={index} className="flex items-start gap-x-4">
              <dt className="w-34 shrink-0 font-medium text-foreground text-[12px] font-semibold">{item.key}</dt>
              <dd className="text-muted-foreground text-[10px] line-clamp-3 whitespace-pre-line">{item.value}</dd>
            </div>
          ))}
        </dl>

        {!isExpanded && isClamped && (
          <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-card to-transparent pointer-events-none" />
        )}
      </div>

      {(isClamped || isExpanded) && (
        <div className="flex justify-center mt-2">
          <Button
            className="text-[12px]"
            variant="link"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Show less' : 'Show more'}
          </Button>
        </div>
      )}
    </div>
  );
};

export default InfoBox;
