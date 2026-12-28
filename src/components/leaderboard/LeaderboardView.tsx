'use client'

// ============================================================
// MITRA AI — Clean Blue Leaderboard View
// No icons • No glassmorphism • No purple • Live Streak Sync
// ============================================================

import React, { useState, useEffect } from 'react'
import type { LeaderboardData, LeaderboardUserEntry } from '@/lib/wellness/leaderboard'

interface LeaderboardViewProps {
  initialData?: LeaderboardData | null
  currentUserId?: string
}

export default function LeaderboardView({ initialData, currentUserId }: LeaderboardViewProps) {
  const [data, setData] = useState<LeaderboardData | null | undefined>(initialData)
  const [loading, setLoading] = useState(initialData === undefined)

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const res = await fetch('/api/wellness/leaderboard')
        const json = await res.json()
        if (json.success && json.data) {
          setData(json.data)
        }
      } catch {
        // Keep initial data
      } finally {
        setLoading(false)
      }
    }

    if (initialData === undefined) {
      fetchLeaderboard()
    }
  }, [initialData])

  const leaderboard = data?.leaderboard || []
  const top3 = data?.top3 || []
  const rest = data?.rest || []
  const currentUserEntry =
    data?.currentUserEntry || leaderboard.find((u) => u.userId === currentUserId) || null

  const rank1 = top3[0] || null
  const rank2 = top3[1] || null
  const rank3 = top3[2] || null

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '100dvh',
        background: '#F8FAFC',
        color: '#0F172A',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif',
        overflowY: 'auto',
        overflowX: 'hidden',
        WebkitOverflowScrolling: 'touch',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          padding: '28px 20px 100px',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          gap: '20px',
        }}
      >
        {/* Header */}
        <header
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            borderBottom: '1px solid #E2E8F0',
            paddingBottom: '16px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#2563EB',
                marginBottom: '4px',
              }}
            >
              Community Streaks
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(22px, 3.5vw, 28px)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#0F172A',
              }}
            >
              Leaderboard
            </h1>
          </div>

          <div
            style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              color: '#1D4ED8',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            {leaderboard.length} {leaderboard.length === 1 ? 'Member' : 'Members'} Ranked
          </div>
        </header>

        {loading ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '48px 24px',
              textAlign: 'center',
              color: '#64748B',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            Loading streak rankings…
          </div>
        ) : leaderboard.length === 0 ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '48px 24px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
              No Active Streaks Yet
            </div>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
              Complete your daily check-in to appear on the leaderboard.
            </p>
          </div>
        ) : (
          <>
            {/* Top 3 Podium Grid */}
            {top3.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <TopRankCard entry={rank1} rankLabel="1st Place" isFirst />
                <TopRankCard entry={rank2} rankLabel="2nd Place" />
                <TopRankCard entry={rank3} rankLabel="3rd Place" />
              </div>
            )}

            {/* Remaining Ranked Members */}
            {rest.length > 0 && (
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    padding: '12px 18px',
                    borderBottom: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    display: 'grid',
                    gridTemplateColumns: '56px 1fr auto',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    color: '#64748B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  <span>Rank</span>
                  <span>Member</span>
                  <span>Streak</span>
                </div>

                {rest.map((entry, idx) => (
                  <LeaderboardRow
                    key={entry.userId}
                    entry={entry}
                    isLast={idx === rest.length - 1}
                  />
                ))}
              </div>
            )}

            {/* Current User Sticky Summary */}
            {currentUserEntry && (
              <div
                style={{
                  position: 'sticky',
                  bottom: '16px',
                  background: '#EFF6FF',
                  border: '1.5px solid #2563EB',
                  borderRadius: '14px',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <span
                    style={{
                      background: '#2563EB',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '13px',
                      borderRadius: '8px',
                      padding: '6px 10px',
                      flexShrink: 0,
                    }}
                  >
                    #{currentUserEntry.rank}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '14.5px',
                        fontWeight: 700,
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {currentUserEntry.displayName} (You)
                    </div>
                    <div
                      style={{
                        fontSize: '12.5px',
                        color: '#475569',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {currentUserEntry.journeyTitle} · Day {currentUserEntry.journeyDay}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #BFDBFE',
                    color: '#1D4ED8',
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {currentUserEntry.currentStreak} day streak
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function TopRankCard({
  entry,
  rankLabel,
  isFirst = false,
}: {
  entry: LeaderboardUserEntry | null
  rankLabel: string
  isFirst?: boolean
}) {
  if (!entry) return null

  return (
    <div
      style={{
        background: isFirst ? '#EFF6FF' : '#FFFFFF',
        border: isFirst ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
        borderRadius: '14px',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontSize: '11.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: isFirst ? '#1D4ED8' : '#64748B',
          }}
        >
          {rankLabel}
        </span>
        <span
          style={{
            background: isFirst ? '#2563EB' : '#F1F5F9',
            color: isFirst ? '#FFFFFF' : '#0F172A',
            fontSize: '12px',
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: '6px',
          }}
        >
          {entry.currentStreak}d
        </span>
      </div>

      <div>
        <div
          style={{
            fontSize: '16px',
            fontWeight: 700,
            color: '#0F172A',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {entry.displayName}
          {entry.isCurrentUser ? ' (You)' : ''}
        </div>
        <div
          style={{
            fontSize: '12.5px',
            color: '#64748B',
            marginTop: '2px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {entry.journeyTitle} · Day {entry.journeyDay}
        </div>
      </div>
    </div>
  )
}

function LeaderboardRow({
  entry,
  isLast,
}: {
  entry: LeaderboardUserEntry
  isLast: boolean
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '56px 1fr auto',
        alignItems: 'center',
        padding: '13px 18px',
        borderBottom: isLast ? 'none' : '1px solid #F1F5F9',
        background: entry.isCurrentUser ? '#EFF6FF' : '#FFFFFF',
      }}
    >
      <span
        style={{
          fontSize: '13.5px',
          fontWeight: 700,
          color: entry.isCurrentUser ? '#2563EB' : '#475569',
        }}
      >
        #{entry.rank}
      </span>

      <div style={{ minWidth: 0, paddingRight: '12px' }}>
        <div
          style={{
            fontSize: '14px',
            fontWeight: 600,
            color: '#0F172A',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {entry.displayName}
          {entry.isCurrentUser ? ' (You)' : ''}
        </div>
        <div
          style={{
            fontSize: '12px',
            color: '#64748B',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {entry.journeyTitle} · Day {entry.journeyDay}
        </div>
      </div>

      <span
        style={{
          fontSize: '13px',
          fontWeight: 700,
          color: '#1D4ED8',
          background: '#EFF6FF',
          border: '1px solid #DBEAFE',
          borderRadius: '6px',
          padding: '4px 10px',
        }}
      >
        {entry.currentStreak}d
      </span>
    </div>
  )
}
