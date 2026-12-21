"use server";

import { redirect } from "next/navigation";

import { createReviewIdempotencyKey, getStudyContextForCurrentUser } from "@/composition/study";
import { routing } from "@/i18n/routing";
import {
  revealStudySessionCard,
  type StudyCardContent,
} from "@/modules/study/application/study-card";
import { StudyError } from "@/modules/study/application/study-error";
import {
  getRatingIntervalPreview,
  type RatingIntervalPreview,
} from "@/modules/study/application/rating-interval-preview";
import { V1_SCHEDULER_CONFIG } from "@/modules/study/domain/scheduler-config";

import { readRevision, readShownAt } from "./review-fields";

export interface RevealFormState {
  content?: StudyCardContent;
  preview?: RatingIntervalPreview;
  reviewKey?: string;
  previewUnavailable?: boolean;
  error?: "not-found" | "invalid-timezone" | "card-changed" | "generic";
}

export async function revealStudyCardAction(
  _previous: RevealFormState,
  data: FormData,
): Promise<RevealFormState> {
  const rawLocale = data.get("locale");
  const locale =
    typeof rawLocale === "string" &&
    routing.locales.includes(rawLocale as (typeof routing.locales)[number])
      ? rawLocale
      : routing.defaultLocale;
  const context = await getStudyContextForCurrentUser();
  if (!context) redirect(`/${locale}/login`);
  try {
    const now = context.clock.now();
    const shownAt = readShownAt(data);
    const revision = readRevision(data);
    const presented =
      shownAt !== undefined && revision !== undefined ? { shownAt, revision } : undefined;
    const result = await revealStudySessionCard(
      context.sessions,
      context.dailyQueue,
      context.cards,
      {
        ownerId: context.ownerId,
        sessionId: data.get("sessionId"),
        practiceItemId: data.get("practiceItemId"),
        ...(presented ? { presented } : {}),
        now,
        timeZone: context.timeZone,
      },
    );
    if (!result.ok) return { error: result.reason };
    const preview = await getRatingIntervalPreview(context.learningStates, context.scheduler, {
      ownerId: context.ownerId,
      practiceItemId: result.practiceItemId,
      now,
      config: V1_SCHEDULER_CONFIG,
    });
    if (preview.ok && presented && preview.preview.revision !== presented.revision)
      return { error: "card-changed" };
    return preview.ok
      ? {
          content: result.content,
          preview: preview.preview,
          reviewKey: createReviewIdempotencyKey(),
        }
      : { content: result.content, previewUnavailable: true };
  } catch (error) {
    if (!(error instanceof StudyError)) throw error;
    console.error("Study card reveal failed", error.kind);
    return { error: "generic" };
  }
}
