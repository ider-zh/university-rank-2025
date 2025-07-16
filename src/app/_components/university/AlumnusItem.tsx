'use client'
import React, { useState, useRef, useLayoutEffect } from 'react';
import { Card, CardContent } from '~/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar';
import type { Alumnus } from '~/types/university';
import Link from 'next/link';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";

import * as OpenCC from 'opencc-js';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '~/components/ui/hover-card';

const converter = OpenCC.Converter({ from: 'hk', to: 'cn' });
interface Props {
  person: Alumnus;
}

const AlumnusItem: React.FC<Props> = ({ person }) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const nameRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const element = nameRef.current;
    if (element && element.scrollWidth > element.clientWidth) {
      setIsTruncated(true);
    }
  }, [person.name]);

  const nameElement = <p ref={nameRef} className="w-full text-xs font-medium text-center truncate">{person.name}</p>;

  return (


    <Card className="flex-shrink-0 w-40 transition-transform duration-200 ease-in-out hover:scale-105 hover:shadow-xl">
      <CardContent className="flex flex-col items-center justify-center p-4">

        <Tooltip >
          <TooltipTrigger >
            <Avatar className="w-[120px] h-[150px] mb-2 rounded-md">
              <AvatarImage src={"https://seahz.iwuzhen.top:10444/buckets/univ-rank" + person.avatar} className="object-cover aspect-auto" alt={person.alt} />
              <AvatarFallback className="rounded-md">{person.name.charAt(0)}</AvatarFallback>
            </Avatar>

          </TooltipTrigger>
          <TooltipContent>
            {person.alt}
          </TooltipContent>
        </Tooltip>
        {isTruncated ? (
          <Tooltip>
            <TooltipTrigger asChild>{nameElement}</TooltipTrigger>
            <TooltipContent>
              <p>{converter(person.name)}</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          nameElement
        )}
      </CardContent>
    </Card>


  );
};

export default AlumnusItem;
