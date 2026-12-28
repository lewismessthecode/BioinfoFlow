"use client"

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react"

import type { SceneBeat } from "./scene-data"

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
const VISIBLE_THRESHOLD = 0.2

export function getInitialBeatIndex(
  beats: readonly SceneBeat[],
  prefersReducedMotion: boolean
) {
  return prefersReducedMotion ? beats.length - 1 : 0
}

export function getNextBeatIndex(beats: readonly SceneBeat[], beatIndex: number) {
  return Math.min(beatIndex + 1, beats.length - 1)
}

export function getApprovedBeatIndex(beats: readonly SceneBeat[]) {
  return beats.findIndex((beat) => beat.phase === "running")
}

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia?.(REDUCED_MOTION_QUERY)
  query?.addEventListener("change", onChange)
  return () => query?.removeEventListener("change", onChange)
}

function readReducedMotion() {
  return window.matchMedia?.(REDUCED_MOTION_QUERY).matches ?? false
}

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}

function readDocumentVisible() {
  return document.visibilityState === "visible"
}

function useInViewport(containerRef: RefObject<HTMLElement | null>) {
  const [isInViewport, setIsInViewport] = useState(
    () => typeof IntersectionObserver === "undefined"
  )

  useEffect(() => {
    const element = containerRef.current
    if (!element || typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      ([entry]) => setIsInViewport(entry.isIntersecting),
      { threshold: VISIBLE_THRESHOLD }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [containerRef])

  return isInViewport
}

export function useSceneClock(
  beats: readonly SceneBeat[],
  containerRef: RefObject<HTMLElement | null>
) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    readReducedMotion,
    () => false
  )
  const isDocumentVisible = useSyncExternalStore(
    subscribeToVisibility,
    readDocumentVisible,
    () => true
  )
  const isInViewport = useInViewport(containerRef)

  const [playedIndex, setPlayedIndex] = useState<number | null>(null)
  const beatIndex = playedIndex ?? getInitialBeatIndex(beats, prefersReducedMotion)
  const beat = beats[beatIndex]
  const isPlaying = !prefersReducedMotion || playedIndex !== null
  const shouldAdvance =
    isPlaying && isInViewport && isDocumentVisible && beat.durationMs > 0

  useEffect(() => {
    if (!shouldAdvance) return
    const timer = window.setTimeout(
      () => setPlayedIndex(getNextBeatIndex(beats, beatIndex)),
      beat.durationMs
    )
    return () => window.clearTimeout(timer)
  }, [shouldAdvance, beats, beatIndex, beat.durationMs])

  const approve = () => {
    if (beat.approvalState !== "pending") return
    setPlayedIndex(getApprovedBeatIndex(beats))
  }

  const replay = () => setPlayedIndex(0)

  return {
    beat,
    beatIndex,
    isComplete: beat.durationMs === 0,
    isAwaitingApproval: beat.approvalState === "pending",
    approve,
    replay,
  }
}
