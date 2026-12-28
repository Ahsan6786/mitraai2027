'use client'

import React from 'react'

interface FormattedMessageProps {
  content: string
  isStreaming?: boolean
}

interface ParsedBlock {
  type: 'code' | 'text'
  language?: string
  content: string
}

/**
 * Lightweight, high-performance streaming Markdown formatter.
 * Handles paragraphs, headings (###), bold (**), italics (*), bullet lists (- / *),
 * numbered lists (1.), blockquotes (>), inline code (`code`), and both complete & streaming code blocks.
 */
export const FormattedMessage: React.FC<FormattedMessageProps> = React.memo(
  ({ content, isStreaming = false }: FormattedMessageProps) => {
    if (!content) return null

    const blocks = parseMessageBlocks(content)

    return (
      <div className="formatted-message-body">
        {blocks.map((block, idx) => {
          if (block.type === 'code') {
            return (
              <div key={`code-${idx}`} className="chat-code-block">
                {block.language && <div className="code-lang-tag">{block.language}</div>}
                <pre>
                  <code>{block.content}</code>
                </pre>
              </div>
            )
          }

          // Split text into paragraph blocks by double newline
          const paragraphs = block.content.split(/\n\n+/)

          return paragraphs.map((paragraph, pIdx) => {
            const lines = paragraph.split('\n').map((l) => l.trimEnd())
            if (lines.length === 0 || (lines.length === 1 && !lines[0].trim())) {
              return null
            }

            // Bullet List
            const isBulletList = lines.every(
              (l) => !l.trim() || l.trim().startsWith('- ') || l.trim().startsWith('* ')
            )
            if (isBulletList && lines.some((l) => l.trim())) {
              return (
                <ul key={`ul-${idx}-${pIdx}`} className="chat-bullet-list">
                  {lines
                    .filter((l) => l.trim())
                    .map((line, lIdx) => {
                      const clean = line.trim().replace(/^[-*]\s+/, '')
                      return <li key={lIdx}>{formatInline(clean)}</li>
                    })}
                </ul>
              )
            }

            // Numbered List
            const isNumberedList = lines.every(
              (l) => !l.trim() || /^\d+\.\s+/.test(l.trim())
            )
            if (isNumberedList && lines.some((l) => l.trim())) {
              return (
                <ol key={`ol-${idx}-${pIdx}`} className="chat-numbered-list">
                  {lines
                    .filter((l) => l.trim())
                    .map((line, lIdx) => {
                      const clean = line.trim().replace(/^\d+\.\s+/, '')
                      return <li key={lIdx}>{formatInline(clean)}</li>
                    })}
                </ol>
              )
            }

            // Headings
            if (lines.length === 1 && lines[0].startsWith('### ')) {
              return (
                <h4 key={`h4-${idx}-${pIdx}`} className="chat-heading">
                  {formatInline(lines[0].replace(/^###\s+/, ''))}
                </h4>
              )
            }
            if (lines.length === 1 && lines[0].startsWith('## ')) {
              return (
                <h3 key={`h3-${idx}-${pIdx}`} className="chat-heading-lg">
                  {formatInline(lines[0].replace(/^##\s+/, ''))}
                </h3>
              )
            }

            // Blockquote
            if (lines.every((l) => !l.trim() || l.trim().startsWith('> '))) {
              const quoteContent = lines.map((l) => l.replace(/^>\s*/, '')).join('\n')
              return (
                <blockquote key={`quote-${idx}-${pIdx}`} className="chat-blockquote">
                  {formatInline(quoteContent)}
                </blockquote>
              )
            }

            // Standard Paragraph
            return (
              <p key={`p-${idx}-${pIdx}`} className="chat-paragraph">
                {lines.map((line, lIdx) => (
                  <React.Fragment key={lIdx}>
                    {formatInline(line)}
                    {lIdx < lines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            )
          })
        })}
      </div>
    )
  }
)

FormattedMessage.displayName = 'FormattedMessage'

/**
 * Parses raw text into discrete code blocks and text segments, safely handling unclosed fences during streaming.
 */
function parseMessageBlocks(rawText: string): ParsedBlock[] {
  const text = rawText.replace(/\r\n/g, '\n')
  const blocks: ParsedBlock[] = []

  let currentIndex = 0
  while (currentIndex < text.length) {
    const codeStart = text.indexOf('```', currentIndex)
    if (codeStart === -1) {
      blocks.push({ type: 'text', content: text.slice(currentIndex) })
      break
    }

    if (codeStart > currentIndex) {
      blocks.push({ type: 'text', content: text.slice(currentIndex, codeStart) })
    }

    const newlineAfterFence = text.indexOf('\n', codeStart + 3)
    const codeEnd = text.indexOf('```', codeStart + 3)

    if (codeEnd !== -1) {
      // Completed code block
      const langHeader =
        newlineAfterFence !== -1 && newlineAfterFence < codeEnd
          ? text.slice(codeStart + 3, newlineAfterFence).trim()
          : ''
      const codeBody =
        newlineAfterFence !== -1 && newlineAfterFence < codeEnd
          ? text.slice(newlineAfterFence + 1, codeEnd)
          : text.slice(codeStart + 3, codeEnd)
      blocks.push({ type: 'code', language: langHeader, content: codeBody })
      currentIndex = codeEnd + 3
    } else {
      // Unclosed code block (currently being streamed)
      const langHeader =
        newlineAfterFence !== -1
          ? text.slice(codeStart + 3, newlineAfterFence).trim()
          : ''
      const codeBody =
        newlineAfterFence !== -1 ? text.slice(newlineAfterFence + 1) : ''
      blocks.push({ type: 'code', language: langHeader, content: codeBody })
      break
    }
  }

  return blocks
}

/**
 * Fast inline Markdown formatter: bold (**), italics (*), and inline code (`).
 */
function formatInline(text: string): React.ReactNode {
  if (!text) return null

  const codeParts = text.split(/(`[^`]+`)/g)

  return codeParts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={`code-${i}`} className="chat-inline-code">
          {part.slice(1, -1)}
        </code>
      )
    }

    const boldParts = part.split(/(\*\*[^*]+\*\*)/g)
    return (
      <React.Fragment key={`text-${i}`}>
        {boldParts.map((bPart, bIdx) => {
          if (bPart.startsWith('**') && bPart.endsWith('**') && bPart.length > 4) {
            return <strong key={`b-${i}-${bIdx}`}>{bPart.slice(2, -2)}</strong>
          }

          const italicParts = bPart.split(/(\*[^*]+\*)/g)
          return italicParts.map((iPart, itIdx) => {
            if (iPart.startsWith('*') && iPart.endsWith('*') && iPart.length > 2) {
              return <em key={`em-${i}-${bIdx}-${itIdx}`}>{iPart.slice(1, -1)}</em>
            }
            return <React.Fragment key={`txt-${i}-${bIdx}-${itIdx}`}>{iPart}</React.Fragment>
          })
        })}
      </React.Fragment>
    )
  })
}
