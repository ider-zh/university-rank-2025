"use client"

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "~/components/ui/hover-card"

import { InfoIcon } from "lucide-react"

import Markdown from 'react-markdown'
import { useState, useCallback } from "react"

const HelpCard = ({ file, className }: { file: string, className?: string }) => {

    const [content, setContent] = useState("")
    const [hasLoaded, setHasLoaded] = useState(false)



    const loadMarkdown = useCallback(() => {
        if (!hasLoaded) {
            fetch(`/markdown/${file}`)
                .then((res) => res.text())
                .then((text) => {
                    setContent(text)
                    setHasLoaded(true)
                })
        }
    }, [hasLoaded])

    return (
        <HoverCard onOpenChange={(open) => open && loadMarkdown()}>
            <HoverCardTrigger className={className}><InfoIcon className="h-3 w-3 hover:bg-slate-300 rounded-full" /></HoverCardTrigger>
            <HoverCardContent className="w-220 p-4 shadow-lg">
                <div className="prose dark:prose-invert max-w-none text-xs">
                    {content ? (
                        <Markdown>{content}</Markdown>
                    ) : (
                        <span className="text-gray-400">Loading help...</span>
                    )}
                </div>
            </HoverCardContent>
        </HoverCard>
    )
}

export default HelpCard