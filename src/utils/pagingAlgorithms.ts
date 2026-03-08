import type { PagingAlgorithm, PagingResult, PagingStep } from "../types/paging";

export const runPaging = (
  referenceString: number[],
  frameCount: number,
  algorithm: PagingAlgorithm
): PagingResult => {
  if (algorithm === "FIFO") return fifo(referenceString, frameCount);
  if (algorithm === "LRU") return lru(referenceString, frameCount);
  return optimal(referenceString, frameCount);
};





/* ================= FIFO ================= */

const fifo = (refs: number[], framesCount: number): PagingResult => {
  const frames: (number | null)[] = Array(framesCount).fill(null);
  let pointer = 0;

  const steps: PagingStep[] = [];
  let faults = 0;
  let hits = 0;

  refs.forEach((ref, i) => {
    let fault = false;

    if (!frames.includes(ref)) {
      frames[pointer] = ref;
      pointer = (pointer + 1) % framesCount;
      faults++;
      fault = true;
    } else {
      hits++;
    }

    steps.push({
      step: i + 1,
      reference: ref,
      frames: [...frames],
      fault,
    });
  });

  return { steps, pageFaults: faults, pageHits: hits };
};





/* ================= LRU ================= */

const lru = (refs: number[], framesCount: number): PagingResult => {
  const frames: (number | null)[] = Array(framesCount).fill(null);
  const recent: Map<number, number> = new Map();

  const steps: PagingStep[] = [];
  let faults = 0;
  let hits = 0;

  refs.forEach((ref, i) => {
    let fault = false;

    if (frames.includes(ref)) {
      hits++;
    } else {
      faults++;
      fault = true;

      if (frames.includes(null)) {
        const index = frames.indexOf(null);
        frames[index] = ref;
      } else {
        let lruIndex = 0;
        let min = Infinity;

        frames.forEach((page, idx) => {
          const lastUsed = recent.get(page!) ?? -1;
          if (lastUsed < min) {
            min = lastUsed;
            lruIndex = idx;
          }
        });

        frames[lruIndex] = ref;
      }
    }

    recent.set(ref, i);

    steps.push({
      step: i + 1,
      reference: ref,
      frames: [...frames],
      fault,
    });
  });

  return { steps, pageFaults: faults, pageHits: hits };
};





/* ================= OPTIMAL ================= */

const optimal = (refs: number[], framesCount: number): PagingResult => {
  const frames: (number | null)[] = Array(framesCount).fill(null);

  const steps: PagingStep[] = [];
  let faults = 0;
  let hits = 0;

  refs.forEach((ref, i) => {
    let fault = false;

    if (frames.includes(ref)) {
      hits++;
    } else {
      faults++;
      fault = true;

      if (frames.includes(null)) {
        const index = frames.indexOf(null);
        frames[index] = ref;
      } else {
        let farthest = -1;
        let replaceIndex = 0;

        frames.forEach((page, idx) => {
          const futureIndex = refs.slice(i + 1).indexOf(page!);

          if (futureIndex === -1) {
            replaceIndex = idx;
            farthest = Infinity;
          } else if (futureIndex > farthest) {
            farthest = futureIndex;
            replaceIndex = idx;
          }
        });

        frames[replaceIndex] = ref;
      }
    }

    steps.push({
      step: i + 1,
      reference: ref,
      frames: [...frames],
      fault,
    });
  });

  return { steps, pageFaults: faults, pageHits: hits };
};