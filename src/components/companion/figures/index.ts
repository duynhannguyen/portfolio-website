import type { CompanionId } from "../../../constants/constants";
import { CAT_FIGURE } from "./cat";
import { DOG_FIGURE } from "./dog";
import type { CompanionFigure } from "./figure";
import { HERMIT_CRAB_FIGURE } from "./hermitCrab";
import { OCTOPUS_FIGURE } from "./octopus";
import { PENGUIN_FIGURE } from "./penguin";

export const COMPANION_FIGURES: Record<CompanionId, CompanionFigure> = {
  "hermit-crab": HERMIT_CRAB_FIGURE,
  cat: CAT_FIGURE,
  dog: DOG_FIGURE,
  octopus: OCTOPUS_FIGURE,
  penguin: PENGUIN_FIGURE,
};
